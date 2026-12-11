import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { LayananKomikApi } from '../inti/layanan/komik-api.service';
import { LayananPustakaLokal } from '../inti/layanan/pustaka-lokal.service';
import { GenreKomik, KomikRingkas, StatusData } from '../inti/model/komik.model';
import { KartuKomikComponent } from '../komponen/kartu-komik.component';
import { StatusTampilanComponent } from '../komponen/status-tampilan.component';

interface SeriKlasikTautan {
  judul: string;
  slug: string;
}

/**
 * Halaman beranda editorial Komik-Ku dengan variasi komposisi:
 * sorotan asimetris, lanjut baca lokal, kisi rilis terbaru, serta daftar peringkat bernomor.
 */
@Component({
  selector: 'app-halaman-beranda',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink,
    KartuKomikComponent,
    StatusTampilanComponent,
  ],
  template: `
    <div class="wadah halaman-beranda">
      <!-- Bagian 1: Sorotan Editorial Asimetris -->
      <section class="sorotan-utama" aria-labelledby="judul-utama-beranda">
        <div class="kolom-teks-sorotan">
          <h1 id="judul-utama-beranda" class="judul-editorial">
            Baca Manga, Manhwa, dan Manhua dalam Satu Meja Baca yang Tenang.
          </h1>
          <p class="deskripsi-editorial">
            Telusuri ribuan judul komik berbahasa Indonesia mulai dari seri klasik hingga rilisan
            terbaru. Dirancang dengan tata letak kertas tankoubon yang nyaman untuk baca maraton.
          </p>

          <form class="pencarian-sorotan" (ngSubmit)="cariDariBeranda()" role="search">
            <label for="cari-beranda" class="hanya-pembaca-layar">
              Cari komik favorit Anda
            </label>
            <input
              id="cari-beranda"
              name="kataKunci"
              type="search"
              [(ngModel)]="kataKunci"
              placeholder="Ketik judul komik, misalnya Naruto atau One Piece..."
              class="input-pencarian-utama"
            />
            <button type="submit" class="tombol-utama">Cari Komik</button>
          </form>

          <div class="akses-klasik" aria-label="Pintasan seri populer">
            <span class="label-klasik">Judul populer:</span>
            @for (seri of seriKlasik; track seri.slug) {
              <a [routerLink]="['/komik', seri.slug]" class="tautan-klasik">
                {{ seri.judul }}
              </a>
            }
          </div>
        </div>

        <div class="kolom-panel-sorotan">
          @if (komikUnggulan(); as unggulan) {
            <article class="kartu-unggulan">
              <div class="label-sorotan">Sedang Naik Daun</div>
              <a [routerLink]="['/komik', unggulan.slug]" class="isi-unggulan">
                <div class="sampul-unggulan-bungkus">
                  <img
                    [src]="unggulan.sampul"
                    [alt]="'Sampul unggulan ' + unggulan.judul"
                    width="320"
                    height="426"
                    fetchpriority="high"
                    referrerpolicy="no-referrer"
                    class="sampul-unggulan"
                  />
                </div>
                <div class="detail-unggulan">
                  <h2 class="judul-unggulan">{{ unggulan.judul }}</h2>
                  <p class="bab-unggulan angka-sejajar">{{ unggulan.chapterTerbaru }}</p>
                  <span class="aksi-baca-unggulan">Buka Halaman Komik</span>
                </div>
              </a>
            </article>
          } @else {
            <div class="kartu-unggulan kartu-unggulan-muat" aria-hidden="true">
              <div class="label-sorotan">Memuat Sorotan</div>
              <div class="isi-unggulan">
                <div class="sampul-unggulan-bungkus kerangka-kotak"></div>
                <div class="detail-unggulan">
                  <div class="baris-muat"></div>
                  <div class="baris-muat pendek"></div>
                </div>
              </div>
            </div>
          }
        </div>
      </section>

      <!-- Bagian 2: Lanjut Baca (tampil hanya bila ada riwayat lokal) -->
      @if (pustakaLokal.daftarRiwayat().length > 0) {
        <section class="bagian-lanjut-baca" aria-labelledby="judul-lanjut-baca">
          <div class="kepala-bagian">
            <h2 id="judul-lanjut-baca" class="judul-bagian">Lanjutkan Bacaan Anda</h2>
            <a routerLink="/koleksi" class="tautan-lihat-semua">Lihat semua riwayat</a>
          </div>

          <div class="jalur-lanjut-baca">
            @for (riwayat of pustakaLokal.daftarRiwayat().slice(0, 4); track riwayat.slugKomik) {
              <a [routerLink]="['/baca', riwayat.slugChapter]" class="kartu-lanjut">
                <img
                  [src]="riwayat.sampulKomik"
                  [alt]="'Sampul ' + riwayat.judulKomik"
                  width="64"
                  height="88"
                  loading="lazy"
                  referrerpolicy="no-referrer"
                  class="gambar-lanjut"
                />
                <div class="teks-lanjut">
                  <strong class="judul-lanjut">{{ riwayat.judulKomik }}</strong>
                  <span class="bab-lanjut angka-sejajar">{{ riwayat.judulChapter }}</span>
                  <span class="progres-lanjut angka-sejajar">
                    Halaman {{ riwayat.halamanTerakhir }} dari {{ riwayat.totalHalaman }}
                  </span>
                </div>
              </a>
            }
          </div>
        </section>
      }

      <!-- Bagian 3: Pembaruan Chapter Terbaru -->
      <section class="bagian-terbaru" aria-labelledby="judul-terbaru">
        <div class="kepala-bagian">
          <div>
            <h2 id="judul-terbaru" class="judul-bagian">Pembaruan Terbaru</h2>
            <p class="subjudul-bagian">Bab yang baru saja terbit dari berbagai seri aktif.</p>
          </div>
          <a
            routerLink="/jelajah"
            [queryParams]="{ tab: 'terbaru' }"
            class="tombol-sekunder"
          >
            Lihat Pustaka Lengkap
          </a>
        </div>

        @if (statusTerbaru() === 'siap') {
          <div class="kisi-komik">
            @for (komik of daftarTerbaru().slice(0, 10); track komik.slug) {
              <app-kartu-komik [komik]="komik" />
            }
          </div>
        } @else {
          <app-status-tampilan
            [status]="statusTerbaru()"
            pesanMemuat="Memuat pembaruan chapter terbaru..."
            judulKosong="Belum Ada Pembaruan Terbaru"
            pesanKosong="Daftar rilis terbaru sedang kosong. Silakan buka halaman jelajah pustaka."
            labelAksiKosong="Buka Jelajah Pustaka"
            (aksiKosong)="bukaJelajah()"
            (cobaUlang)="muatDataBeranda()"
          />
        }
      </section>

      <!-- Bagian 4: Papan Peringkat Populer (Daftar Bernomor) & Indeks Genre -->
      <section class="bagian-peringkat-genre" aria-labelledby="judul-populer">
        <div class="kolom-peringkat">
          <div class="kepala-bagian">
            <div>
              <h2 id="judul-populer" class="judul-bagian">Peringkat Komik Populer</h2>
              <p class="subjudul-bagian">Daftar seri dengan pembaca tertinggi saat ini.</p>
            </div>
            <a
              routerLink="/jelajah"
              [queryParams]="{ tab: 'populer' }"
              class="tautan-lihat-semua"
            >
              Selengkapnya
            </a>
          </div>

          @if (statusPopuler() === 'siap') {
            <ol class="daftar-peringkat">
              @for (komik of daftarPopuler().slice(0, 10); track komik.slug; let indeks = $index) {
                <li class="baris-peringkat">
                  <a [routerLink]="['/komik', komik.slug]" class="tautan-peringkat">
                    <span class="nomor-peringkat angka-sejajar">
                      {{ indeks + 1 < 10 ? '0' + (indeks + 1) : indeks + 1 }}
                    </span>
                    <img
                      [src]="komik.sampul"
                      [alt]="'Sampul ' + komik.judul"
                      width="56"
                      height="74"
                      loading="lazy"
                      referrerpolicy="no-referrer"
                      class="thumb-peringkat"
                    />
                    <div class="info-peringkat">
                      <span class="judul-peringkat">{{ komik.judul }}</span>
                      <span class="bab-peringkat angka-sejajar">{{ komik.chapterTerbaru }}</span>
                    </div>
                  </a>
                </li>
              }
            </ol>
          } @else {
            <app-status-tampilan
              [status]="statusPopuler()"
              pesanMemuat="Menyusun daftar komik populer..."
              (cobaUlang)="muatDataBeranda()"
            />
          }
        </div>

        <aside class="kolom-genre" aria-labelledby="judul-indeks-genre">
          <h2 id="judul-indeks-genre" class="judul-bagian">Jelajahi Menurut Genre</h2>
          <p class="subjudul-bagian">Pilih kategori cerita sesuai selera bacaan Anda.</p>

          @if (statusGenre() === 'siap') {
            <div class="daftar-chip-genre">
              @for (genre of daftarGenre().slice(0, 24); track genre.slug) {
                <a
                  routerLink="/jelajah"
                  [queryParams]="{ genre: genre.slug }"
                  class="chip-genre"
                >
                  {{ genre.nama }}
                </a>
              }
            </div>
            <div class="aksi-semua-genre">
              <a routerLink="/jelajah" class="tombol-sekunder">
                Semua Genre &amp; Pustaka A-Z
              </a>
            </div>
          } @else {
            <app-status-tampilan
              [status]="statusGenre()"
              pesanMemuat="Memuat daftar genre..."
              (cobaUlang)="muatDataBeranda()"
            />
          }
        </aside>
      </section>
    </div>
  `,
  styles: [
    `
      .halaman-beranda {
        padding-top: 1.75rem;
      }

      .sorotan-utama {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 1.75rem;
        padding-bottom: 2.5rem;
        border-bottom: 2px solid var(--garis-tinta);
      }

      .kolom-teks-sorotan,
      .kolom-panel-sorotan,
      .kolom-peringkat,
      .kolom-genre {
        min-width: 0;
      }

      @media (min-width: 960px) {
        .sorotan-utama {
          grid-template-columns: minmax(0, 1.35fr) minmax(0, 0.95fr);
          align-items: center;
          gap: 2.5rem;
        }
      }

      .judul-editorial {
        margin-bottom: 0.9rem;
        font-size: clamp(1.75rem, 3.2vw, 2.65rem);
        font-weight: 800;
        line-height: 1.18;
        letter-spacing: -0.02em;
        color: var(--tinta-utama);
      }

      .deskripsi-editorial {
        margin-bottom: 1.35rem;
        max-width: 58ch;
        font-size: 1.02rem;
        color: var(--tinta-sekunder);
      }

      .pencarian-sorotan {
        display: flex;
        flex-direction: column;
        gap: 0.6rem;
        margin-bottom: 1.15rem;
      }

      @media (min-width: 560px) {
        .pencarian-sorotan {
          flex-direction: row;
        }
      }

      .input-pencarian-utama {
        flex: 1;
        min-height: 46px;
        padding: 0.65rem 0.9rem;
        background: var(--latar-masukan);
        color: var(--tinta-utama);
        border: 2px solid var(--garis-tinta);
        border-radius: 4px;
        font-family: inherit;
        font-size: 0.98rem;
      }

      .input-pencarian-utama::placeholder {
        color: var(--tinta-sekunder);
      }

      .akses-klasik {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.5rem;
      }

      .label-klasik {
        font-size: 0.88rem;
        font-weight: 700;
        color: var(--tinta-sekunder);
      }

      .tautan-klasik {
        display: inline-flex;
        align-items: center;
        min-height: 36px;
        padding: 0.25rem 0.7rem;
        background: var(--latar-sekunder);
        color: var(--tinta-utama);
        border: 1.5px solid var(--garis-tinta);
        border-radius: 4px;
        font-size: 0.85rem;
        font-weight: 700;
        text-decoration: none;
      }

      .tautan-klasik:hover {
        background: var(--aksen);
        color: var(--teks-atas-aksen);
      }

      .kartu-unggulan {
        background: var(--latar-kartu);
        border: 2px solid var(--garis-tinta);
        border-radius: 4px;
        box-shadow: 5px 5px 0 var(--bayangan-cetak);
        overflow: hidden;
      }

      .label-sorotan {
        padding: 0.45rem 0.9rem;
        background: var(--tinta-utama);
        color: var(--latar-utama);
        font-size: 0.78rem;
        font-weight: 800;
        letter-spacing: 0.05em;
        text-transform: uppercase;
      }

      .isi-unggulan {
        display: grid;
        grid-template-columns: 120px 1fr;
        gap: 1rem;
        padding: 1rem;
        color: inherit;
        text-decoration: none;
        align-items: center;
      }

      @media (min-width: 480px) {
        .isi-unggulan {
          grid-template-columns: 145px 1fr;
        }
      }

      .sampul-unggulan-bungkus {
        aspect-ratio: 3 / 4;
        border: 1.5px solid var(--garis-tinta);
        background: var(--latar-sekunder);
        overflow: hidden;
      }

      .sampul-unggulan {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      .detail-unggulan {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
      }

      .judul-unggulan {
        margin: 0;
        font-size: 1.18rem;
        font-weight: 800;
        line-height: 1.25;
      }

      .bab-unggulan {
        margin: 0;
        font-size: 0.92rem;
        font-weight: 700;
        color: var(--aksen-tautan);
      }

      .aksi-baca-unggulan {
        display: inline-flex;
        align-items: center;
        align-self: flex-start;
        margin-top: 0.25rem;
        padding: 0.45rem 0.85rem;
        background: var(--aksen);
        color: var(--teks-atas-aksen);
        border: 1.5px solid var(--garis-tinta);
        border-radius: 4px;
        font-size: 0.85rem;
        font-weight: 700;
      }

      .kerangka-kotak {
        background: var(--latar-sekunder);
      }

      .baris-muat {
        height: 1.1rem;
        width: 85%;
        background: var(--latar-sekunder);
      }

      .baris-muat.pendek {
        width: 55%;
      }

      .bagian-lanjut-baca,
      .bagian-terbaru,
      .bagian-peringkat-genre {
        padding-top: 2.25rem;
      }

      .tautan-lihat-semua {
        display: inline-flex;
        align-items: center;
        min-height: 44px;
        color: var(--aksen-tautan);
        font-weight: 700;
        text-decoration: none;
      }

      .tautan-lihat-semua:hover {
        text-decoration: underline;
      }

      .jalur-lanjut-baca {
        display: grid;
        grid-template-columns: 1fr;
        gap: 0.85rem;
      }

      @media (min-width: 640px) {
        .jalur-lanjut-baca {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }

      @media (min-width: 1024px) {
        .jalur-lanjut-baca {
          grid-template-columns: repeat(4, minmax(0, 1fr));
        }
      }

      .kartu-lanjut {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        padding: 0.65rem;
        background: var(--latar-kartu);
        border: 1.5px solid var(--garis-tinta);
        border-radius: 4px;
        text-decoration: none;
        color: inherit;
      }

      .kartu-lanjut:hover {
        background: var(--latar-sekunder);
      }

      .gambar-lanjut {
        width: 56px;
        height: 76px;
        object-fit: cover;
        border: 1px solid var(--garis-tinta);
        flex-shrink: 0;
      }

      .teks-lanjut {
        display: flex;
        flex-direction: column;
        gap: 0.15rem;
        min-width: 0;
      }

      .judul-lanjut {
        font-size: 0.9rem;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .bab-lanjut {
        font-size: 0.82rem;
        font-weight: 700;
        color: var(--aksen-tautan);
      }

      .progres-lanjut {
        font-size: 0.78rem;
        color: var(--tinta-sekunder);
      }

      .bagian-peringkat-genre {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 2.25rem;
      }

      @media (min-width: 960px) {
        .bagian-peringkat-genre {
          grid-template-columns: minmax(0, 1.25fr) minmax(0, 0.95fr);
          align-items: start;
        }
      }

      .daftar-peringkat {
        list-style: none;
        padding: 0;
        margin: 0;
        border: 1.5px solid var(--garis-tinta);
        border-radius: 4px;
        background: var(--latar-kartu);
      }

      .baris-peringkat + .baris-peringkat {
        border-top: 1px solid var(--garis-halus);
      }

      .tautan-peringkat {
        display: flex;
        align-items: center;
        gap: 0.85rem;
        padding: 0.65rem 0.85rem;
        min-height: 64px;
        text-decoration: none;
        color: inherit;
      }

      .tautan-peringkat:hover {
        background: var(--latar-sekunder);
      }

      .nomor-peringkat {
        min-width: 2rem;
        font-size: 1.1rem;
        font-weight: 800;
        color: var(--aksen-tautan);
      }

      .thumb-peringkat {
        width: 46px;
        height: 60px;
        object-fit: cover;
        border: 1px solid var(--garis-tinta);
        flex-shrink: 0;
      }

      .info-peringkat {
        display: flex;
        flex-direction: column;
        min-width: 0;
      }

      .judul-peringkat {
        font-size: 0.94rem;
        font-weight: 700;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .bab-peringkat {
        font-size: 0.82rem;
        color: var(--tinta-sekunder);
      }

      .kolom-genre {
        padding: 1.25rem;
        background: var(--latar-sekunder);
        border: 1.5px solid var(--garis-tinta);
        border-radius: 4px;
      }

      .daftar-chip-genre {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
        margin-top: 1rem;
      }

      .aksi-semua-genre {
        margin-top: 1.25rem;
      }
    `,
  ],
})
export class HalamanBerandaComponent implements OnInit {
  private readonly komikApi = inject(LayananKomikApi);
  private readonly router = inject(Router);
  readonly pustakaLokal = inject(LayananPustakaLokal);

  readonly daftarTerbaru = signal<KomikRingkas[]>([]);
  readonly daftarPopuler = signal<KomikRingkas[]>([]);
  readonly daftarGenre = signal<GenreKomik[]>([]);
  readonly komikUnggulan = signal<KomikRingkas | null>(null);

  readonly statusTerbaru = signal<StatusData>('memuat');
  readonly statusPopuler = signal<StatusData>('memuat');
  readonly statusGenre = signal<StatusData>('memuat');

  readonly seriKlasik: SeriKlasikTautan[] = [
    { judul: 'Naruto', slug: 'naruto' },
    { judul: 'One Piece', slug: 'komik-one-piece-indo' },
    { judul: 'Bleach', slug: 'bleach' },
    { judul: 'Black Clover', slug: 'black-clover-indonesia' },
  ];

  kataKunci = '';

  ngOnInit(): void {
    this.muatDataBeranda();
  }

  async muatDataBeranda(): Promise<void> {
    this.statusTerbaru.set('memuat');
    this.statusPopuler.set('memuat');
    this.statusGenre.set('memuat');

    const [hasilTerbaru, hasilPopuler, hasilTrending, hasilGenre] =
      await Promise.allSettled([
        this.komikApi.ambilTerbaru(),
        this.komikApi.ambilPopuler(),
        this.komikApi.ambilTrending(),
        this.komikApi.ambilDaftarGenre(),
      ]);

    if (hasilTerbaru.status === 'fulfilled') {
      this.daftarTerbaru.set(hasilTerbaru.value);
      this.statusTerbaru.set(hasilTerbaru.value.length > 0 ? 'siap' : 'kosong');
    } else {
      this.statusTerbaru.set('galat');
    }

    if (hasilPopuler.status === 'fulfilled') {
      this.daftarPopuler.set(hasilPopuler.value);
      this.statusPopuler.set(hasilPopuler.value.length > 0 ? 'siap' : 'kosong');
    } else {
      this.statusPopuler.set('galat');
    }

    if (hasilTrending.status === 'fulfilled' && hasilTrending.value.length > 0) {
      this.komikUnggulan.set(hasilTrending.value[0]);
    } else if (hasilPopuler.status === 'fulfilled' && hasilPopuler.value.length > 0) {
      this.komikUnggulan.set(hasilPopuler.value[0]);
    }

    if (hasilGenre.status === 'fulfilled') {
      this.daftarGenre.set(hasilGenre.value);
      this.statusGenre.set(hasilGenre.value.length > 0 ? 'siap' : 'kosong');
    } else {
      this.statusGenre.set('galat');
    }
  }

  cariDariBeranda(): void {
    const kueri = this.kataKunci.trim();
    if (!kueri) {
      this.router.navigate(['/jelajah']);
      return;
    }
    this.router.navigate(['/jelajah'], { queryParams: { cari: kueri } });
  }

  bukaJelajah(): void {
    this.router.navigate(['/jelajah']);
  }
}
