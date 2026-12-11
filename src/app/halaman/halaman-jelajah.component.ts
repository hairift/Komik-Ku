import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, Subscription, debounceTime, distinctUntilChanged } from 'rxjs';
import { LayananKomikApi } from '../inti/layanan/komik-api.service';
import { GenreKomik, KomikRingkas, StatusData } from '../inti/model/komik.model';
import { KartuKomikComponent } from '../komponen/kartu-komik.component';
import { StatusTampilanComponent } from '../komponen/status-tampilan.component';

type TabJelajah = 'pustaka' | 'terbaru' | 'populer' | 'trending' | 'rekomendasi';

/**
 * Halaman penjelajahan lengkap untuk mencari judul komik (termasuk Naruto, One Piece, dll.),
 * menelusuri kategori tab, serta menyaring daftar berdasarkan genre dengan paginasi pustaka.
 */
@Component({
  selector: 'app-halaman-jelajah',
  standalone: true,
  imports: [FormsModule, KartuKomikComponent, StatusTampilanComponent],
  template: `
    <div class="wadah halaman-jelajah">
      <section class="kepala-jelajah">
        <div>
          <h1 class="judul-halaman">Jelajah Pustaka Komik</h1>
          <p class="deskripsi-halaman">
            Cari berdasarkan judul, pilih kategori rilis, atau saring ratusan komik menurut genre.
          </p>
        </div>

        <form class="formulir-cari" (ngSubmit)="jalankanPencarianLangsung()" role="search">
          <label for="input-pencarian-jelajah" class="label-pencarian">
            Cari Judul Komik
          </label>
          <div class="baris-input-cari">
            <input
              id="input-pencarian-jelajah"
              name="kataKunci"
              type="search"
              [ngModel]="kataKunci()"
              (ngModelChange)="saatKetikPencarian($event)"
              placeholder="Contoh: Naruto, One Piece, Jujutsu..."
              class="input-cari"
            />
            <button type="submit" class="tombol-utama">Cari</button>
            @if (kataKunci()) {
              <button
                type="button"
                class="tombol-sekunder"
                (click)="bersihkanFilter()"
              >
                Reset
              </button>
            }
          </div>
        </form>
      </section>

      <section class="bilah-filter" aria-label="Filter kategori dan genre">
        <div class="daftar-tab" role="tablist" aria-label="Kategori daftar komik">
          @for (tab of daftarTab; track tab.kode) {
            <button
              type="button"
              role="tab"
              [attr.aria-selected]="tabAktif() === tab.kode && !genreAktif() && !kueriAktif()"
              class="tombol-tab"
              [class.aktif]="tabAktif() === tab.kode && !genreAktif() && !kueriAktif()"
              (click)="pilihTab(tab.kode)"
            >
              {{ tab.label }}
            </button>
          }
        </div>

        <div class="pemilih-genre">
          <label for="pilih-genre" class="label-genre">Filter Genre:</label>
          <select
            id="pilih-genre"
            [ngModel]="genreAktif()"
            (ngModelChange)="pilihGenre($event)"
            class="select-genre"
          >
            <option value="">Semua Genre</option>
            @for (genre of daftarGenre(); track genre.slug) {
              <option [value]="genre.slug">{{ genre.nama }}</option>
            }
          </select>
        </div>
      </section>

      @if (ringkasanAktif()) {
        <div class="info-filter-aktif">
          <span>{{ ringkasanAktif() }}</span>
          @if (kueriAktif() || genreAktif()) {
            <button type="button" class="tautan-reset" (click)="bersihkanFilter()">
              Kembali ke Pustaka Utama
            </button>
          }
        </div>
      }

      @if (statusData() === 'siap') {
        <div class="kisi-komik">
          @for (komik of daftarKomik(); track komik.slug) {
            <app-kartu-komik [komik]="komik" />
          }
        </div>

        @if (tabAktif() === 'pustaka' && !genreAktif() && !kueriAktif()) {
          <nav class="paginasi" aria-label="Navigasi halaman pustaka">
            <button
              type="button"
              class="tombol-sekunder"
              [disabled]="halamanAktif() <= 1"
              (click)="gantiHalaman(halamanAktif() - 1)"
            >
              Halaman Sebelumnya
            </button>
            <span class="penanda-halaman angka-sejajar">
              Halaman {{ halamanAktif() }}
            </span>
            <button
              type="button"
              class="tombol-utama"
              (click)="gantiHalaman(halamanAktif() + 1)"
            >
              Halaman Berikutnya
            </button>
          </nav>
        }
      } @else {
        <app-status-tampilan
          [status]="statusData()"
          pesanMemuat="Mengambil daftar komik dari katalog..."
          judulKosong="Tidak Ada Komik yang Cocok"
          [pesanKosong]="
            kueriAktif()
              ? 'Pencarian untuk kata kunci tersebut tidak menemukan hasil. Coba kata kunci lain.'
              : 'Daftar untuk kategori atau genre ini sedang kosong.'
          "
          labelAksiKosong="Reset Filter ke Pustaka"
          (aksiKosong)="bersihkanFilter()"
          (cobaUlang)="muatUlang()"
        />
      }
    </div>
  `,
  styles: [
    `
      .halaman-jelajah {
        padding-top: 1.75rem;
      }

      .kepala-jelajah {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 1.25rem;
        padding-bottom: 1.5rem;
        border-bottom: 2px solid var(--garis-tinta);
      }

      @media (min-width: 900px) {
        .kepala-jelajah {
          grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr);
          align-items: end;
        }
      }

      .judul-halaman {
        margin-bottom: 0.35rem;
        font-size: clamp(1.5rem, 2.8vw, 2.15rem);
        font-weight: 800;
      }

      .deskripsi-halaman {
        margin-bottom: 0;
        color: var(--tinta-sekunder);
      }

      .label-pencarian {
        display: block;
        margin-bottom: 0.4rem;
        font-size: 0.88rem;
        font-weight: 700;
      }

      .baris-input-cari {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
      }

      .input-cari {
        flex: 1;
        min-width: 210px;
        min-height: 44px;
        padding: 0.5rem 0.85rem;
        background: var(--latar-masukan);
        color: var(--tinta-utama);
        border: 1.5px solid var(--garis-tinta);
        border-radius: 4px;
        font-family: inherit;
        font-size: 0.95rem;
      }

      .bilah-filter {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 1rem;
        padding-block: 1.15rem;
      }

      .daftar-tab {
        display: flex;
        flex-wrap: wrap;
        gap: 0.45rem;
      }

      .tombol-tab {
        min-height: 44px;
        padding: 0.45rem 0.9rem;
        background: var(--latar-kartu);
        color: var(--tinta-utama);
        border: 1.5px solid var(--garis-tinta);
        border-radius: 4px;
        font-family: inherit;
        font-size: 0.88rem;
        font-weight: 700;
      }

      .tombol-tab:hover {
        background: var(--latar-sekunder);
      }

      .tombol-tab.aktif {
        background: var(--aksen);
        color: var(--teks-atas-aksen);
      }

      .pemilih-genre {
        display: flex;
        align-items: center;
        gap: 0.6rem;
      }

      .label-genre {
        font-size: 0.88rem;
        font-weight: 700;
      }

      .select-genre {
        min-height: 44px;
        padding: 0.45rem 0.8rem;
        background: var(--latar-masukan);
        color: var(--tinta-utama);
        border: 1.5px solid var(--garis-tinta);
        border-radius: 4px;
        font-family: inherit;
        font-size: 0.9rem;
        font-weight: 600;
      }

      .info-filter-aktif {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 0.75rem;
        margin-bottom: 1.25rem;
        padding: 0.65rem 0.9rem;
        background: var(--latar-sekunder);
        border: 1.5px solid var(--garis-tinta);
        border-radius: 4px;
        font-size: 0.9rem;
        font-weight: 600;
      }

      .tautan-reset {
        min-height: 36px;
        padding: 0.25rem 0.65rem;
        background: var(--latar-kartu);
        color: var(--aksen-tautan);
        border: 1.5px solid var(--garis-tinta);
        border-radius: 4px;
        font-family: inherit;
        font-weight: 700;
      }

      .paginasi {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: center;
        gap: 1rem;
        margin-top: 2rem;
      }

      .penanda-halaman {
        font-weight: 800;
        font-size: 0.95rem;
      }
    `,
  ],
})
export class HalamanJelajahComponent implements OnInit, OnDestroy {
  private readonly komikApi = inject(LayananKomikApi);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly daftarTab: { kode: TabJelajah; label: string }[] = [
    { kode: 'pustaka', label: 'Pustaka A-Z' },
    { kode: 'terbaru', label: 'Terbaru' },
    { kode: 'populer', label: 'Populer' },
    { kode: 'trending', label: 'Trending' },
    { kode: 'rekomendasi', label: 'Rekomendasi' },
  ];

  readonly daftarKomik = signal<KomikRingkas[]>([]);
  readonly daftarGenre = signal<GenreKomik[]>([]);
  readonly statusData = signal<StatusData>('memuat');

  readonly kataKunci = signal('');
  readonly kueriAktif = signal('');
  readonly genreAktif = signal('');
  readonly tabAktif = signal<TabJelajah>('pustaka');
  readonly halamanAktif = signal(1);

  private readonly aliranKetik = new Subject<string>();
  private langganan = new Subscription();

  ngOnInit(): void {
    this.muatGenre();

    // Debounce 450ms melindungi API dari spam permintaan saat pengguna mengetik cepat.
    this.langganan.add(
      this.aliranKetik
        .pipe(debounceTime(450), distinctUntilChanged())
        .subscribe((teks) => {
          const bersih = teks.trim();
          this.router.navigate([], {
            relativeTo: this.route,
            queryParams: bersih ? { cari: bersih } : { tab: this.tabAktif() },
          });
        }),
    );

    this.langganan.add(
      this.route.queryParamMap.subscribe((params) => {
        const cari = params.get('cari')?.trim() ?? '';
        const genre = params.get('genre')?.trim() ?? '';
        const tabParam = (params.get('tab') as TabJelajah) ?? 'pustaka';
        const halParam = Number(params.get('halaman') ?? '1');

        this.kataKunci.set(cari);
        this.kueriAktif.set(cari);
        this.genreAktif.set(genre);
        this.tabAktif.set(
          this.daftarTab.some((t) => t.kode === tabParam) ? tabParam : 'pustaka',
        );
        this.halamanAktif.set(Number.isFinite(halParam) && halParam >= 1 ? halParam : 1);

        this.muatDaftar();
      }),
    );
  }

  ngOnDestroy(): void {
    this.langganan.unsubscribe();
  }

  ringkasanAktif(): string {
    if (this.kueriAktif()) {
      return `Hasil pencarian untuk "${this.kueriAktif()}" (${this.daftarKomik().length} judul)`;
    }
    if (this.genreAktif()) {
      return `Menampilkan komik genre "${this.genreAktif()}"`;
    }
    if (this.tabAktif() === 'pustaka') {
      return `Menampilkan katalog pustaka halaman ${this.halamanAktif()}`;
    }
    return `Menampilkan daftar ${this.tabAktif()}`;
  }

  saatKetikPencarian(nilai: string): void {
    this.kataKunci.set(nilai);
    this.aliranKetik.next(nilai);
  }

  jalankanPencarianLangsung(): void {
    const bersih = this.kataKunci().trim();
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: bersih ? { cari: bersih } : { tab: 'pustaka' },
    });
  }

  pilihTab(tab: TabJelajah): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: tab === 'pustaka' ? { tab: 'pustaka', halaman: 1 } : { tab },
    });
  }

  pilihGenre(slugGenre: string): void {
    if (!slugGenre) {
      this.bersihkanFilter();
      return;
    }
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { genre: slugGenre },
    });
  }

  gantiHalaman(halamanBaru: number): void {
    if (halamanBaru < 1) {
      return;
    }
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { tab: 'pustaka', halaman: halamanBaru },
    });
  }

  bersihkanFilter(): void {
    this.kataKunci.set('');
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { tab: 'pustaka', halaman: 1 },
    });
  }

  muatUlang(): void {
    this.muatDaftar();
  }

  private async muatGenre(): Promise<void> {
    try {
      const hasil = await this.komikApi.ambilDaftarGenre();
      this.daftarGenre.set(hasil);
    } catch {
      // Daftar genre opsional untuk dropdown; abaikan jika gagal sementara.
    }
  }

  private async muatDaftar(): Promise<void> {
    this.statusData.set('memuat');
    try {
      let hasil: KomikRingkas[] = [];
      if (this.kueriAktif()) {
        hasil = await this.komikApi.cariKomik(this.kueriAktif());
      } else if (this.genreAktif()) {
        hasil = await this.komikApi.ambilKomikPerGenre(this.genreAktif());
      } else {
        switch (this.tabAktif()) {
          case 'terbaru':
            hasil = await this.komikApi.ambilTerbaru();
            break;
          case 'populer':
            hasil = await this.komikApi.ambilPopuler();
            break;
          case 'trending':
            hasil = await this.komikApi.ambilTrending();
            break;
          case 'rekomendasi':
            hasil = await this.komikApi.ambilRekomendasi();
            break;
          default:
            hasil = await this.komikApi.ambilPustaka(this.halamanAktif());
        }
      }

      this.daftarKomik.set(hasil);
      this.statusData.set(hasil.length > 0 ? 'siap' : 'kosong');
    } catch {
      this.statusData.set('galat');
    }
  }
}
