import { Component, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { KomikRingkas } from '../inti/model/komik.model';

/**
 * Kartu panel komik tunggal bergaya bingkai manga cetak.
 * Menjaga rasio gambar 3:4 agar tata letak tidak bergeser saat sampul dimuat.
 */
@Component({
  selector: 'app-kartu-komik',
  standalone: true,
  imports: [RouterLink],
  template: `
    <article class="panel-komik">
      <a
        [routerLink]="['/komik', komik().slug]"
        class="tautan-panel"
        [attr.aria-label]="'Buka detail komik ' + komik().judul"
      >
        <div class="bingkai-sampul">
          @if (!gambarGagal() && komik().sampul) {
            <img
              [src]="komik().sampul"
              [alt]="'Sampul ' + komik().judul"
              width="300"
              height="400"
              loading="lazy"
              referrerpolicy="no-referrer"
              (error)="gambarGagal.set(true)"
              class="gambar-sampul"
            />
          } @else {
            <div class="pengganti-sampul" aria-hidden="true">
              <span class="kanji-pengganti">漫</span>
              <span class="teks-pengganti">Sampul tidak tersedia</span>
            </div>
          }

          @if (komik().tipe || komik().genreUtama) {
            <span class="label-jenis">{{ komik().tipe || komik().genreUtama }}</span>
          }
        </div>

        <div class="badan-panel">
          <h3 class="judul-komik">{{ komik().judul }}</h3>
          <div class="baris-meta">
            <span class="info-bab angka-sejajar">{{ komik().chapterTerbaru }}</span>
            @if (komik().waktuPembaruan) {
              <span class="waktu-rilis">{{ komik().waktuPembaruan }}</span>
            }
          </div>
        </div>
      </a>
    </article>
  `,
  styles: [
    `
      .panel-komik {
        height: 100%;
        background: var(--latar-kartu);
        border: 1.5px solid var(--garis-tinta);
        border-radius: 4px;
        transition: transform 0.14s ease, box-shadow 0.14s ease;
      }

      .panel-komik:hover,
      .panel-komik:focus-within {
        transform: translate(-2px, -2px);
        box-shadow: 4px 4px 0 var(--bayangan-cetak);
      }

      .tautan-panel {
        display: flex;
        flex-direction: column;
        height: 100%;
        color: inherit;
        text-decoration: none;
      }

      .tautan-panel:focus-visible {
        outline-offset: -3px;
      }

      .bingkai-sampul {
        position: relative;
        aspect-ratio: 3 / 4;
        background: var(--latar-sekunder);
        border-bottom: 1.5px solid var(--garis-tinta);
        overflow: hidden;
      }

      .gambar-sampul {
        width: 100%;
        height: 100%;
        object-fit: cover;
        transition: transform 0.22s ease;
      }

      .panel-komik:hover .gambar-sampul {
        transform: scale(1.03);
      }

      .pengganti-sampul {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 0.35rem;
        width: 100%;
        height: 100%;
        padding: 1rem;
        text-align: center;
        color: var(--tinta-sekunder);
      }

      .kanji-pengganti {
        font-family: 'Noto Serif JP', serif;
        font-size: 2.25rem;
        font-weight: 700;
        color: var(--tinta-utama);
      }

      .teks-pengganti {
        font-size: 0.78rem;
        font-weight: 600;
      }

      .label-jenis {
        position: absolute;
        top: 0.5rem;
        left: 0.5rem;
        padding: 0.2rem 0.5rem;
        background: var(--latar-utama);
        color: var(--tinta-utama);
        border: 1.5px solid var(--garis-tinta);
        border-radius: 2px;
        font-size: 0.72rem;
        font-weight: 800;
        letter-spacing: 0.02em;
      }

      .badan-panel {
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        gap: 0.5rem;
        flex: 1;
        padding: 0.75rem;
      }

      .judul-komik {
        margin: 0;
        font-size: 0.94rem;
        font-weight: 700;
        line-height: 1.35;
        color: var(--tinta-utama);
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }

      .baris-meta {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 0.35rem;
        font-size: 0.8rem;
      }

      .info-bab {
        font-weight: 700;
        color: var(--aksen-tautan);
      }

      .waktu-rilis {
        color: var(--tinta-sekunder);
      }
    `,
  ],
})
export class KartuKomikComponent {
  readonly komik = input.required<KomikRingkas>();
  readonly gambarGagal = signal(false);
}
