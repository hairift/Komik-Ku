import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { LayananKomikApi } from '../inti/layanan/komik-api.service';
import { LayananPustakaLokal } from '../inti/layanan/pustaka-lokal.service';
import { BabKomik, DetailKomik, StatusData } from '../inti/model/komik.model';
import { StatusTampilanComponent } from '../komponen/status-tampilan.component';

/**
 * Halaman detail seri komik berisi metadata lengkap, sinopsis, manajemen markah lokal,
 * dan daftar chapter dengan pencarian serta pengurutan untuk seri panjang (600-1200+ bab).
 */
@Component({
  selector: 'app-halaman-detail-komik',
  standalone: true,
  imports: [RouterLink, FormsModule, StatusTampilanComponent],
  template: `
    <div class="wadah halaman-detail">
      <nav class="jejak-roti" aria-label="Navigasi lokasi">
        <a routerLink="/" class="tautan-jejak">Beranda</a>
        <span aria-hidden="true">/</span>
        <a routerLink="/jelajah" class="tautan-jejak">Jelajah</a>
        @if (komik(); as detail) {
          <span aria-hidden="true">/</span>
          <span class="teks-jejak-aktif">{{ detail.judul }}</span>
        }
      </nav>

      @if (statusData() === 'siap' && komik(); as detail) {
        <section class="kepala-detail">
          <div class="bungkus-sampul-detail">
            @if (!gambarGagal() && detail.sampul) {
              <img
                [src]="detail.sampul"
                [alt]="'Sampul resmi ' + detail.judul"
                width="340"
                height="460"
                fetchpriority="high"
                referrerpolicy="no-referrer"
                (error)="gambarGagal.set(true)"
                class="sampul-detail"
              />
            } @else {
              <div class="pengganti-sampul-detail">Sampul tidak tersedia</div>
            }
          </div>

          <div class="kolom-info-detail">
            <div class="baris-label-meta">
              <span class="lencana-tipe">{{ detail.tipe }}</span>
              <span class="lencana-status">{{ detail.status }}</span>
            </div>

            <h1 class="judul-detail">{{ detail.judul }}</h1>
            @if (detail.judulIndonesia && detail.judulIndonesia !== detail.judul) {
              <p class="subjudul-indonesia">{{ detail.judulIndonesia }}</p>
            }

            <dl class="kisi-metadata">
              <div class="item-meta">
                <dt>Penulis</dt>
                <dd>{{ detail.penulis }}</dd>
              </div>
              <div class="item-meta">
                <dt>Arah Baca</dt>
                <dd>{{ detail.arahBaca }}</dd>
              </div>
              <div class="item-meta">
                <dt>Tema</dt>
                <dd>{{ detail.konsep }}</dd>
              </div>
              <div class="item-meta">
                <dt>Usia</dt>
                <dd>{{ detail.batasUsia }}</dd>
              </div>
            </dl>

            <div class="daftar-genre-detail" aria-label="Genre komik">
              @for (genre of detail.daftarGenre; track genre.slug) {
                <a
                  routerLink="/jelajah"
                  [queryParams]="{ genre: genre.slug }"
                  class="chip-genre"
                >
                  {{ genre.nama }}
                </a>
              }
            </div>

            <div class="baris-aksi-detail">
              @if (riwayatSeri(); as riwayat) {
                <a
                  [routerLink]="['/baca', riwayat.slugChapter]"
                  [state]="{ judulKomik: detail.judul, sampulKomik: detail.sampul, slugKomik: detail.slug }"
                  class="tombol-utama"
                >
                  Lanjut Baca: {{ riwayat.judulChapter }}
                </a>
              } @else {
                @if (chapterPertama(); as pertama) {
                  <a
                    [routerLink]="['/baca', pertama.slugChapter]"
                    [state]="{ judulKomik: detail.judul, sampulKomik: detail.sampul, slugKomik: detail.slug }"
                    class="tombol-utama"
                  >
                    Mulai Baca ({{ pertama.judulChapter }})
                  </a>
                }
              }

              @if (chapterTerbaru(); as terbaru) {
                <a
                  [routerLink]="['/baca', terbaru.slugChapter]"
                  [state]="{ judulKomik: detail.judul, sampulKomik: detail.sampul, slugKomik: detail.slug }"
                  class="tombol-sekunder"
                >
                  Baca Terbaru ({{ terbaru.judulChapter }})
                </a>
              }

              <button
                type="button"
                class="tombol-sekunder"
                [attr.aria-pressed]="sudahDitandai()"
                (click)="ubahStatusMarkah(detail)"
              >
                {{ sudahDitandai() ? 'Tersimpan di Koleksi' : 'Simpan ke Koleksi' }}
              </button>
            </div>

            <div class="blok-sinopsis">
              <h2 class="judul-subbagian">Sinopsis</h2>
              <p class="teks-sinopsis">{{ detail.sinopsis }}</p>
            </div>
          </div>
        </section>

        <section class="bagian-daftar-chapter" aria-labelledby="judul-daftar-chapter">
          <div class="kepala-daftar-chapter">
            <div>
              <h2 id="judul-daftar-chapter" class="judul-subbagian">
                Daftar Chapter
                <span class="jumlah-bab angka-sejajar">
                  ({{ detail.daftarChapter.length }} bab)
                </span>
              </h2>
            </div>

            <div class="kontrol-chapter">
              <label for="filter-bab" class="hanya-pembaca-layar">
                Filter nomor atau nama chapter
              </label>
              <input
                id="filter-bab"
                type="search"
                [ngModel]="filterChapter()"
                (ngModelChange)="filterChapter.set($event)"
                placeholder="Cari bab (misal: 100 atau 1)..."
                class="input-filter-bab"
              />
              <button
                type="button"
                class="tombol-sekunder"
                (click)="urutTerbalik.set(!urutTerbalik())"
              >
                {{ urutTerbalik() ? 'Urutan: Bab Awal ke Akhir' : 'Urutan: Bab Terbaru ke Awal' }}
              </button>
            </div>
          </div>

          @if (daftarChapterTersaring().length > 0) {
            <ul class="kisi-chapter">
              @for (bab of daftarChapterTersaring(); track bab.slugChapter) {
                <li>
                  <a
                    [routerLink]="['/baca', bab.slugChapter]"
                    [state]="{ judulKomik: detail.judul, sampulKomik: detail.sampul, slugKomik: detail.slug }"
                    class="item-chapter"
                    [class.sedang-dibaca]="riwayatSeri()?.slugChapter === bab.slugChapter"
                  >
                    <span class="nama-bab angka-sejajar">{{ bab.judulChapter }}</span>
                    <span class="meta-bab">
                      @if (riwayatSeri()?.slugChapter === bab.slugChapter) {
                        <span class="penanda-terakhir">Terakhir dibaca</span>
                      }
                      @if (bab.tanggalRilis) {
                        <span class="tanggal-bab angka-sejajar">{{ bab.tanggalRilis }}</span>
                      }
                    </span>
                  </a>
                </li>
              }
            </ul>
          } @else {
            <div class="bab-kosong">
              Tidak ada chapter yang cocok dengan filter "{{ filterChapter() }}".
            </div>
          }
        </section>
      } @else {
        <app-status-tampilan
          [status]="statusData()"
          pesanMemuat="Memuat detail dan daftar chapter komik..."
          judulKosong="Komik Tidak Ditemukan"
          pesanKosong="Data komik untuk tautan ini tidak tersedia."
          (cobaUlang)="muatDetail()"
        />
      }
    </div>
  `,
  styles: [
    `
      .halaman-detail {
        padding-top: 1.5rem;
      }

      .jejak-roti {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.45rem;
        margin-bottom: 1.25rem;
        font-size: 0.88rem;
        color: var(--tinta-sekunder);
      }

      .tautan-jejak {
        color: var(--aksen-tautan);
        font-weight: 700;
        text-decoration: none;
      }

      .tautan-jejak:hover {
        text-decoration: underline;
      }

      .teks-jejak-aktif {
        color: var(--tinta-utama);
        font-weight: 700;
      }

      .kepala-detail {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 1.75rem;
        padding-bottom: 2.25rem;
        border-bottom: 2px solid var(--garis-tinta);
      }

      .kolom-info-detail {
        min-width: 0;
      }

      @media (min-width: 820px) {
        .kepala-detail {
          grid-template-columns: 280px minmax(0, 1fr);
          align-items: start;
          gap: 2.25rem;
        }
      }

      .bungkus-sampul-detail {
        max-width: 280px;
        aspect-ratio: 3 / 4;
        background: var(--latar-sekunder);
        border: 2px solid var(--garis-tinta);
        border-radius: 4px;
        box-shadow: 5px 5px 0 var(--bayangan-cetak);
        overflow: hidden;
      }

      .sampul-detail {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      .pengganti-sampul-detail {
        display: grid;
        place-items: center;
        height: 100%;
        padding: 1rem;
        text-align: center;
        font-weight: 700;
        color: var(--tinta-sekunder);
      }

      .baris-label-meta {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
        margin-bottom: 0.75rem;
      }

      .lencana-tipe,
      .lencana-status {
        padding: 0.25rem 0.65rem;
        border: 1.5px solid var(--garis-tinta);
        border-radius: 3px;
        font-size: 0.78rem;
        font-weight: 800;
      }

      .lencana-tipe {
        background: var(--tinta-utama);
        color: var(--latar-utama);
      }

      .lencana-status {
        background: var(--latar-sekunder);
        color: var(--tinta-utama);
      }

      .judul-detail {
        margin-bottom: 0.25rem;
        font-size: clamp(1.55rem, 3vw, 2.3rem);
        font-weight: 800;
        line-height: 1.18;
      }

      .subjudul-indonesia {
        margin-bottom: 1rem;
        font-size: 1rem;
        font-weight: 600;
        color: var(--tinta-sekunder);
      }

      .kisi-metadata {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 0.75rem 1.25rem;
        margin: 1rem 0 1.25rem;
        padding: 0.9rem 1rem;
        background: var(--latar-sekunder);
        border: 1.5px solid var(--garis-tinta);
        border-radius: 4px;
      }

      @media (min-width: 600px) {
        .kisi-metadata {
          grid-template-columns: repeat(4, minmax(0, 1fr));
        }
      }

      .item-meta dt {
        font-size: 0.76rem;
        font-weight: 700;
        color: var(--tinta-sekunder);
        text-transform: uppercase;
      }

      .item-meta dd {
        margin: 0.15rem 0 0;
        font-size: 0.92rem;
        font-weight: 700;
      }

      .daftar-genre-detail {
        display: flex;
        flex-wrap: wrap;
        gap: 0.45rem;
        margin-bottom: 1.25rem;
      }

      .baris-aksi-detail {
        display: flex;
        flex-wrap: wrap;
        gap: 0.65rem;
        margin-bottom: 1.5rem;
      }

      .judul-subbagian {
        margin-bottom: 0.5rem;
        font-size: 1.2rem;
        font-weight: 800;
      }

      .teks-sinopsis {
        margin: 0;
        max-width: 72ch;
        white-space: pre-line;
        color: var(--tinta-sekunder);
      }

      .bagian-daftar-chapter {
        padding-top: 2rem;
      }

      .kepala-daftar-chapter {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 0.85rem;
        margin-bottom: 1.15rem;
      }

      .jumlah-bab {
        font-weight: 600;
        color: var(--tinta-sekunder);
        font-size: 0.95rem;
      }

      .kontrol-chapter {
        display: flex;
        flex-wrap: wrap;
        gap: 0.55rem;
      }

      .input-filter-bab {
        min-height: 44px;
        min-width: 220px;
        padding: 0.5rem 0.75rem;
        background: var(--latar-masukan);
        color: var(--tinta-utama);
        border: 1.5px solid var(--garis-tinta);
        border-radius: 4px;
        font-family: inherit;
        font-size: 0.9rem;
      }

      .kisi-chapter {
        list-style: none;
        padding: 0;
        margin: 0;
        display: grid;
        grid-template-columns: 1fr;
        gap: 0.55rem;
      }

      @media (min-width: 640px) {
        .kisi-chapter {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }

      @media (min-width: 1024px) {
        .kisi-chapter {
          grid-template-columns: repeat(3, minmax(0, 1fr));
        }
      }

      .item-chapter {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.75rem;
        min-height: 48px;
        padding: 0.65rem 0.9rem;
        background: var(--latar-kartu);
        color: var(--tinta-utama);
        border: 1.5px solid var(--garis-tinta);
        border-radius: 4px;
        text-decoration: none;
      }

      .item-chapter:hover {
        background: var(--latar-sekunder);
      }

      .item-chapter.sedang-dibaca {
        background: var(--aksen-halus);
        border-color: var(--aksen);
      }

      .nama-bab {
        font-weight: 700;
        font-size: 0.92rem;
      }

      .meta-bab {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        font-size: 0.8rem;
        color: var(--tinta-sekunder);
      }

      .penanda-terakhir {
        padding: 0.15rem 0.45rem;
        background: var(--aksen);
        color: var(--teks-atas-aksen);
        border-radius: 3px;
        font-size: 0.72rem;
        font-weight: 800;
      }

      .bab-kosong {
        padding: 1.5rem;
        text-align: center;
        border: 1.5px solid var(--garis-tinta);
        border-radius: 4px;
        background: var(--latar-kartu);
        color: var(--tinta-sekunder);
      }
    `,
  ],
})
export class HalamanDetailKomikComponent implements OnInit, OnDestroy {
  private readonly komikApi = inject(LayananKomikApi);
  private readonly pustakaLokal = inject(LayananPustakaLokal);
  private readonly route = inject(ActivatedRoute);

  readonly komik = signal<DetailKomik | null>(null);
  readonly statusData = signal<StatusData>('memuat');
  readonly gambarGagal = signal(false);
  readonly filterChapter = signal('');
  readonly urutTerbalik = signal(false);

  private slugSaatIni = '';
  private langganan = new Subscription();

  readonly sudahDitandai = computed(() => {
    const detail = this.komik();
    return detail ? this.pustakaLokal.apakahTandaiMarkah(detail.slug) : false;
  });

  readonly riwayatSeri = computed(() => {
    const detail = this.komik();
    return detail ? this.pustakaLokal.ambilRiwayatKomik(detail.slug) : undefined;
  });

  readonly chapterTerbaru = computed<BabKomik | undefined>(() => {
    const daftar = this.komik()?.daftarChapter ?? [];
    return daftar[0];
  });

  readonly chapterPertama = computed<BabKomik | undefined>(() => {
    const daftar = this.komik()?.daftarChapter ?? [];
    return daftar.length > 0 ? daftar[daftar.length - 1] : undefined;
  });

  readonly daftarChapterTersaring = computed(() => {
    const daftar = this.komik()?.daftarChapter ?? [];
    const kueri = this.filterChapter().trim().toLowerCase();
    const terfilter = kueri
      ? daftar.filter(
          (b) =>
            b.judulChapter.toLowerCase().includes(kueri) ||
            b.slugChapter.toLowerCase().includes(kueri),
        )
      : daftar;

    return this.urutTerbalik() ? [...terfilter].reverse() : terfilter;
  });

  ngOnInit(): void {
    this.langganan.add(
      this.route.paramMap.subscribe((params) => {
        this.slugSaatIni = params.get('slug') ?? '';
        this.gambarGagal.set(false);
        this.filterChapter.set('');
        this.muatDetail();
      }),
    );
  }

  ngOnDestroy(): void {
    this.langganan.unsubscribe();
  }

  async muatDetail(): Promise<void> {
    if (!this.slugSaatIni) {
      this.statusData.set('kosong');
      return;
    }

    this.statusData.set('memuat');
    try {
      const hasil = await this.komikApi.ambilDetailKomik(this.slugSaatIni);
      this.komik.set(hasil);
      this.statusData.set(hasil.judul ? 'siap' : 'kosong');
    } catch {
      this.statusData.set('galat');
    }
  }

  ubahStatusMarkah(detail: DetailKomik): void {
    this.pustakaLokal.ubahMarkah({
      slug: detail.slug,
      judul: detail.judul,
      sampul: detail.sampul,
      tipe: detail.tipe,
    });
  }
}
