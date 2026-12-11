import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LayananPustakaLokal } from '../inti/layanan/pustaka-lokal.service';

/**
 * Halaman koleksi pribadi pengguna untuk mengelola markah komik tersimpan
 * serta melihat riwayat chapter terakhir yang dibaca di perangkat ini.
 */
@Component({
  selector: 'app-halaman-koleksi',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="wadah halaman-koleksi">
      <header class="kepala-koleksi">
        <h1 class="judul-halaman">Koleksi &amp; Riwayat Baca</h1>
        <p class="deskripsi-halaman">
          Seluruh komik yang Anda tandai dan bab terakhir yang dibaca tersimpan langsung di browser ini.
        </p>
      </header>

      <!-- Bagian 1: Riwayat Baca -->
      <section class="bagian-koleksi" aria-labelledby="judul-riwayat">
        <div class="baris-kepala-bagian">
          <h2 id="judul-riwayat" class="judul-bagian">Riwayat Baca Terakhir</h2>
          @if (pustakaLokal.daftarRiwayat().length > 0) {
            <button
              type="button"
              class="tombol-sekunder"
              (click)="pustakaLokal.bersihkanSemuaRiwayat()"
            >
              Bersihkan Riwayat
            </button>
          }
        </div>

        @if (pustakaLokal.daftarRiwayat().length > 0) {
          <div class="kisi-riwayat">
            @for (item of pustakaLokal.daftarRiwayat(); track item.slugKomik) {
              <article class="kartu-riwayat">
                <a [routerLink]="['/baca', item.slugChapter]" class="tautan-riwayat">
                  @if (item.sampulKomik) {
                    <img
                      [src]="item.sampulKomik"
                      [alt]="'Sampul ' + item.judulKomik"
                      width="72"
                      height="96"
                      loading="lazy"
                      referrerpolicy="no-referrer"
                      class="sampul-riwayat"
                    />
                  }
                  <div class="isi-riwayat">
                    <strong class="judul-riwayat-item">{{ item.judulKomik }}</strong>
                    <span class="bab-riwayat angka-sejajar">{{ item.judulChapter }}</span>
                    <span class="halaman-riwayat angka-sejajar">
                      Halaman {{ item.halamanTerakhir }} / {{ item.totalHalaman }}
                    </span>
                  </div>
                </a>
                <div class="aksi-kartu-riwayat">
                  <a [routerLink]="['/komik', item.slugKomik]" class="tombol-sekunder tombol-kecil">
                    Detail
                  </a>
                  <button
                    type="button"
                    class="tombol-sekunder tombol-kecil"
                    (click)="pustakaLokal.hapusRiwayatKomik(item.slugKomik)"
                    [attr.aria-label]="'Hapus riwayat ' + item.judulKomik"
                  >
                    Hapus
                  </button>
                </div>
              </article>
            }
          </div>
        } @else {
          <div class="kotak-kosong">
            <h3>Belum Ada Riwayat Baca</h3>
            <p>
              Mulai baca satu chapter komik agar progres halaman Anda otomatis tercatat di sini.
            </p>
            <a routerLink="/jelajah" class="tombol-utama">Jelajahi Katalog Komik</a>
          </div>
        }
      </section>

      <!-- Bagian 2: Markah Tersimpan -->
      <section class="bagian-koleksi" aria-labelledby="judul-markah">
        <div class="baris-kepala-bagian">
          <h2 id="judul-markah" class="judul-bagian">Komik Tersimpan (Markah)</h2>
        </div>

        @if (pustakaLokal.daftarMarkah().length > 0) {
          <div class="kisi-markah">
            @for (markah of pustakaLokal.daftarMarkah(); track markah.slug) {
              <article class="kartu-markah">
                <a [routerLink]="['/komik', markah.slug]" class="tautan-markah">
                  <div class="bingkai-markah">
                    <img
                      [src]="markah.sampul"
                      [alt]="'Sampul ' + markah.judul"
                      width="240"
                      height="320"
                      loading="lazy"
                      referrerpolicy="no-referrer"
                      class="gambar-markah"
                    />
                  </div>
                  <div class="badan-markah">
                    <span class="tipe-markah">{{ markah.tipe }}</span>
                    <h3 class="judul-markah-item">{{ markah.judul }}</h3>
                  </div>
                </a>
                <div class="kaki-markah">
                  <button
                    type="button"
                    class="tombol-sekunder tombol-kecil"
                    (click)="pustakaLokal.hapusMarkah(markah.slug)"
                  >
                    Hapus dari Koleksi
                  </button>
                </div>
              </article>
            }
          </div>
        } @else {
          <div class="kotak-kosong">
            <h3>Koleksi Markah Masih Kosong</h3>
            <p>
              Buka halaman detail komik favorit Anda lalu tekan tombol "Simpan ke Koleksi".
            </p>
            <a routerLink="/jelajah" class="tombol-sekunder">Cari Komik Favorit</a>
          </div>
        }
      </section>
    </div>
  `,
  styles: [
    `
      .halaman-koleksi {
        padding-top: 1.75rem;
      }

      .kepala-koleksi {
        padding-bottom: 1.35rem;
        border-bottom: 2px solid var(--garis-tinta);
      }

      .judul-halaman {
        margin-bottom: 0.35rem;
        font-size: clamp(1.5rem, 2.8vw, 2.15rem);
        font-weight: 800;
      }

      .deskripsi-halaman {
        margin: 0;
        color: var(--tinta-sekunder);
      }

      .bagian-koleksi {
        padding-top: 2rem;
      }

      .baris-kepala-bagian {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 0.75rem;
        margin-bottom: 1rem;
      }

      .judul-bagian {
        margin: 0;
        font-size: 1.3rem;
        font-weight: 800;
      }

      .kisi-riwayat {
        display: grid;
        grid-template-columns: 1fr;
        gap: 0.85rem;
      }

      @media (min-width: 768px) {
        .kisi-riwayat {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }

      .kartu-riwayat {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 0.85rem;
        padding: 0.75rem;
        background: var(--latar-kartu);
        border: 1.5px solid var(--garis-tinta);
        border-radius: 4px;
      }

      .tautan-riwayat {
        display: flex;
        align-items: center;
        gap: 0.8rem;
        flex: 1;
        min-width: 200px;
        text-decoration: none;
        color: inherit;
      }

      .sampul-riwayat {
        width: 64px;
        height: 86px;
        object-fit: cover;
        border: 1px solid var(--garis-tinta);
        flex-shrink: 0;
      }

      .isi-riwayat {
        display: flex;
        flex-direction: column;
        gap: 0.2rem;
        min-width: 0;
      }

      .judul-riwayat-item {
        font-size: 0.96rem;
      }

      .bab-riwayat {
        font-size: 0.86rem;
        font-weight: 700;
        color: var(--aksen-tautan);
      }

      .halaman-riwayat {
        font-size: 0.8rem;
        color: var(--tinta-sekunder);
      }

      .aksi-kartu-riwayat {
        display: flex;
        gap: 0.45rem;
      }

      .tombol-kecil {
        min-height: 44px;
        padding: 0.35rem 0.75rem;
        font-size: 0.84rem;
      }

      .kisi-markah {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 0.95rem;
      }

      @media (min-width: 640px) {
        .kisi-markah {
          grid-template-columns: repeat(3, minmax(0, 1fr));
        }
      }

      @media (min-width: 1024px) {
        .kisi-markah {
          grid-template-columns: repeat(5, minmax(0, 1fr));
        }
      }

      .kartu-markah {
        display: flex;
        flex-direction: column;
        background: var(--latar-kartu);
        border: 1.5px solid var(--garis-tinta);
        border-radius: 4px;
      }

      .tautan-markah {
        display: flex;
        flex-direction: column;
        flex: 1;
        text-decoration: none;
        color: inherit;
      }

      .bingkai-markah {
        aspect-ratio: 3 / 4;
        border-bottom: 1.5px solid var(--garis-tinta);
        overflow: hidden;
      }

      .gambar-markah {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      .badan-markah {
        padding: 0.65rem;
      }

      .tipe-markah {
        display: inline-block;
        margin-bottom: 0.25rem;
        font-size: 0.74rem;
        font-weight: 800;
        color: var(--aksen-tautan);
      }

      .judul-markah-item {
        margin: 0;
        font-size: 0.92rem;
        font-weight: 700;
      }

      .kaki-markah {
        padding: 0 0.65rem 0.65rem;
      }

      .kaki-markah .tombol-kecil {
        width: 100%;
      }

      .kotak-kosong {
        padding: 1.75rem 1.25rem;
        background: var(--latar-kartu);
        border: 1.5px solid var(--garis-tinta);
        border-radius: 4px;
        text-align: center;
      }

      .kotak-kosong h3 {
        margin-bottom: 0.4rem;
        font-size: 1.08rem;
      }

      .kotak-kosong p {
        margin: 0 auto 1.15rem;
        max-width: 46ch;
        color: var(--tinta-sekunder);
      }
    `,
  ],
})
export class HalamanKoleksiComponent {
  readonly pustakaLokal = inject(LayananPustakaLokal);
}
