import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LayananPembatasLaju } from '../inti/layanan/pembatas-laju.service';
import { LogoKomikKuComponent } from './logo-komik-ku.component';

/**
 * Catatan kaki editorial dengan atribusi resmi sumber API Sanka Vollerei
 * serta indikator pemakaian kuota permintaan per menit secara nyata.
 */
@Component({
  selector: 'app-catatan-kaki',
  standalone: true,
  imports: [RouterLink, LogoKomikKuComponent],
  template: `
    <footer class="kaki-situs">
      <div class="wadah kisi-kaki">
        <div class="info-proyek">
          <div class="baris-identitas">
            <app-logo-komik-ku [ukuran]="34" />
            <div>
              <strong class="judul-kaki">Komik-Ku</strong>
              <p class="subjudul-kaki">Portal baca komik manga berbahasa Indonesia.</p>
            </div>
          </div>
          <p class="catatan-api">
            Katalog komik dan gambar chapter disajikan melalui
            <a
              href="https://www.sankavollerei.web.id/comic"
              target="_blank"
              rel="noopener noreferrer"
              class="tautan-luar"
            >
              REST API Komik Sanka Vollerei
            </a>
            dengan pembatas laju otomatis agar tetap patuh di bawah kuota 45 permintaan/menit.
          </p>
          <p class="indikator-kuota angka-sejajar">
            Pemakaian API menit ini:
            <strong>{{ pembatasLaju.permintaanMenitIni() }}</strong> /
            {{ pembatasLaju.batasPermintaanPerMenit }} permintaan aman (cache aktif)
          </p>
        </div>

        <div class="tautan-kaki">
          <h2 class="judul-kolom">Navigasi</h2>
          <ul class="daftar-tautan">
            <li><a routerLink="/" class="tautan-nav-kaki">Beranda Editorial</a></li>
            <li><a routerLink="/jelajah" class="tautan-nav-kaki">Jelajah &amp; Pencarian</a></li>
            <li><a routerLink="/koleksi" class="tautan-nav-kaki">Markah &amp; Riwayat Baca</a></li>
            <li><a routerLink="/komik/naruto" class="tautan-nav-kaki">Baca Naruto</a></li>
            <li><a routerLink="/komik/komik-one-piece-indo" class="tautan-nav-kaki">Baca One Piece</a></li>
          </ul>
        </div>
      </div>
    </footer>
  `,
  styles: [
    `
      .kaki-situs {
        margin-top: 3.5rem;
        padding-block: 2.25rem;
        background: var(--latar-sekunder);
        border-top: 2px solid var(--garis-tinta);
      }

      .kisi-kaki {
        display: grid;
        gap: 2rem;
      }

      @media (min-width: 768px) {
        .kisi-kaki {
          grid-template-columns: 1.6fr 1fr;
          align-items: start;
        }
      }

      .baris-identitas {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        margin-bottom: 0.85rem;
      }

      .judul-kaki {
        display: block;
        font-size: 1.05rem;
        font-weight: 800;
      }

      .subjudul-kaki {
        margin: 0;
        font-size: 0.9rem;
        color: var(--tinta-sekunder);
      }

      .catatan-api {
        margin-bottom: 0.6rem;
        max-width: 58ch;
        font-size: 0.9rem;
        color: var(--tinta-sekunder);
      }

      .tautan-luar {
        color: var(--aksen-tautan);
        font-weight: 700;
      }

      .indikator-kuota {
        margin: 0;
        font-size: 0.85rem;
        color: var(--tinta-utama);
      }

      .judul-kolom {
        margin-bottom: 0.65rem;
        font-size: 0.95rem;
        font-weight: 800;
      }

      .daftar-tautan {
        list-style: none;
        padding: 0;
        margin: 0;
        display: grid;
        gap: 0.35rem;
      }

      .tautan-nav-kaki {
        display: inline-flex;
        align-items: center;
        min-height: 36px;
        color: var(--tinta-utama);
        text-decoration: none;
        font-size: 0.92rem;
        font-weight: 600;
      }

      .tautan-nav-kaki:hover {
        color: var(--aksen-tautan);
        text-decoration: underline;
      }
    `,
  ],
})
export class CatatanKakiComponent {
  readonly pembatasLaju = inject(LayananPembatasLaju);
}
