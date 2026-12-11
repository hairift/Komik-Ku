import { Component, HostListener, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { LayananPustakaLokal } from '../inti/layanan/pustaka-lokal.service';
import { LayananTema } from '../inti/layanan/tema.service';
import { LogoKomikKuComponent } from './logo-komik-ku.component';

/**
 * Bilah navigasi utama Komik-Ku dengan pencarian cepat, pengalih tema Siang/Malam,
 * serta menu laci responsif yang dapat ditutup lewat tombol Escape.
 */
@Component({
  selector: 'app-bilah-navigasi',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, FormsModule, LogoKomikKuComponent],
  template: `
    <header class="kepala-situs">
      <div class="wadah baris-kepala">
        <a routerLink="/" class="merek-situs" aria-label="Beranda Komik-Ku">
          <app-logo-komik-ku [ukuran]="38" />
          <span class="nama-merek">
            <span class="judul-utama-merek">KOMIK-KU</span>
            <span class="subjudul-merek">Pustaka Manga</span>
          </span>
        </a>

        <nav class="nav-desktop" aria-label="Navigasi utama">
          <a
            routerLink="/"
            routerLinkActive="aktif"
            [routerLinkActiveOptions]="{ exact: true }"
            class="tautan-nav"
          >
            Beranda
          </a>
          <a routerLink="/jelajah" routerLinkActive="aktif" class="tautan-nav">
            Jelajah &amp; Genre
          </a>
          <a routerLink="/koleksi" routerLinkActive="aktif" class="tautan-nav">
            Koleksi
            @if (pustakaLokal.jumlahMarkah() > 0) {
              <span class="penghitung-markah angka-sejajar">
                {{ pustakaLokal.jumlahMarkah() }}
              </span>
            }
          </a>
        </nav>

        <form class="formulir-cari-cepat" (ngSubmit)="kirimPencarian()" role="search">
          <label for="input-cari-nav" class="hanya-pembaca-layar">
            Cari judul manga atau komik
          </label>
          <input
            id="input-cari-nav"
            name="kataKunci"
            type="search"
            [(ngModel)]="kataKunciCepat"
            placeholder="Cari Naruto, One Piece..."
            class="kotak-input-cari"
            autocomplete="off"
          />
          <button type="submit" class="tombol-cari">Cari</button>
        </form>

        <div class="kelompok-kontrol">
          <button
            type="button"
            class="tombol-tema"
            (click)="layananTema.ubahTema()"
            [attr.aria-pressed]="layananTema.temaAktif() === 'malam'"
            [attr.aria-label]="
              layananTema.temaAktif() === 'siang'
                ? 'Aktifkan Mode Malam'
                : 'Aktifkan Mode Siang'
            "
          >
            @if (layananTema.temaAktif() === 'siang') {
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
              <span class="label-tema">Malam</span>
            } @else {
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
              </svg>
              <span class="label-tema">Siang</span>
            }
          </button>

          <button
            type="button"
            class="tombol-menu-ponsel"
            (click)="menuTerbuka.set(!menuTerbuka())"
            [attr.aria-expanded]="menuTerbuka()"
            aria-controls="laci-navigasi-ponsel"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
              @if (menuTerbuka()) {
                <path d="M6 6l12 12M18 6L6 18" />
              } @else {
                <path d="M3 6h18M3 12h18M3 18h18" />
              }
            </svg>
            <span>Menu</span>
          </button>
        </div>
      </div>

      @if (menuTerbuka()) {
        <div id="laci-navigasi-ponsel" class="laci-ponsel">
          <div class="wadah isi-laci-ponsel">
            <form class="formulir-cari-ponsel" (ngSubmit)="kirimPencarian()" role="search">
              <label for="input-cari-ponsel" class="hanya-pembaca-layar">
                Cari komik di ponsel
              </label>
              <input
                id="input-cari-ponsel"
                name="kataKunciPonsel"
                type="search"
                [(ngModel)]="kataKunciCepat"
                placeholder="Cari Naruto, One Piece, Bleach..."
                class="kotak-input-cari"
              />
              <button type="submit" class="tombol-utama">Cari</button>
            </form>

            <nav class="daftar-nav-ponsel" aria-label="Navigasi ponsel">
              <a
                routerLink="/"
                routerLinkActive="aktif"
                [routerLinkActiveOptions]="{ exact: true }"
                (click)="menuTerbuka.set(false)"
                class="tautan-nav-ponsel"
              >
                Beranda Editorial
              </a>
              <a
                routerLink="/jelajah"
                routerLinkActive="aktif"
                (click)="menuTerbuka.set(false)"
                class="tautan-nav-ponsel"
              >
                Jelajah Pustaka &amp; Genre
              </a>
              <a
                routerLink="/koleksi"
                routerLinkActive="aktif"
                (click)="menuTerbuka.set(false)"
                class="tautan-nav-ponsel"
              >
                Koleksi &amp; Riwayat ({{ pustakaLokal.jumlahMarkah() }})
              </a>
            </nav>
          </div>
        </div>
      }
    </header>
  `,
  styles: [
    `
      .kepala-situs {
        position: sticky;
        top: 0;
        z-index: 40;
        background-color: var(--latar-utama);
        border-bottom: 2px solid var(--garis-tinta);
      }

      .baris-kepala {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.75rem;
        min-height: 68px;
        padding-block: 0.5rem;
      }

      .merek-situs {
        display: inline-flex;
        align-items: center;
        gap: 0.65rem;
        text-decoration: none;
        color: var(--tinta-utama);
        min-height: 44px;
      }

      .nama-merek {
        display: flex;
        flex-direction: column;
        line-height: 1.1;
      }

      .judul-utama-merek {
        font-size: 1.08rem;
        font-weight: 800;
        letter-spacing: 0.04em;
      }

      .subjudul-merek {
        font-size: 0.72rem;
        font-weight: 600;
        color: var(--tinta-sekunder);
      }

      .nav-desktop {
        display: none;
        align-items: center;
        gap: 0.35rem;
      }

      .tautan-nav {
        display: inline-flex;
        align-items: center;
        gap: 0.4rem;
        min-height: 44px;
        padding: 0.5rem 0.85rem;
        color: var(--tinta-utama);
        text-decoration: none;
        font-size: 0.92rem;
        font-weight: 700;
        border: 1.5px solid transparent;
        border-radius: 4px;
      }

      .tautan-nav:hover {
        background: var(--latar-sekunder);
      }

      .tautan-nav.aktif {
        background: var(--latar-sekunder);
        border-color: var(--garis-tinta);
        color: var(--aksen-tautan);
      }

      .penghitung-markah {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 1.35rem;
        height: 1.35rem;
        padding-inline: 0.3rem;
        background: var(--aksen);
        color: var(--teks-atas-aksen);
        border-radius: 3px;
        font-size: 0.74rem;
        font-weight: 800;
      }

      .formulir-cari-cepat {
        display: none;
        align-items: stretch;
        gap: 0.35rem;
        flex: 1;
        max-width: 340px;
      }

      .kotak-input-cari {
        flex: 1;
        min-width: 0;
        min-height: 44px;
        padding: 0.5rem 0.75rem;
        background: var(--latar-masukan);
        color: var(--tinta-utama);
        border: 1.5px solid var(--garis-tinta);
        border-radius: 4px;
        font-family: inherit;
        font-size: 0.9rem;
      }

      .kotak-input-cari::placeholder {
        color: var(--tinta-sekunder);
      }

      .tombol-cari {
        min-height: 44px;
        padding-inline: 0.95rem;
        background: var(--tinta-utama);
        color: var(--latar-utama);
        border: 1.5px solid var(--garis-tinta);
        border-radius: 4px;
        font-family: inherit;
        font-size: 0.88rem;
        font-weight: 700;
      }

      .tombol-cari:hover {
        background: var(--aksen);
        color: var(--teks-atas-aksen);
      }

      .kelompok-kontrol {
        display: flex;
        align-items: center;
        gap: 0.5rem;
      }

      .tombol-tema,
      .tombol-menu-ponsel {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 0.4rem;
        min-height: 44px;
        min-width: 44px;
        padding: 0.45rem 0.75rem;
        background: var(--latar-kartu);
        color: var(--tinta-utama);
        border: 1.5px solid var(--garis-tinta);
        border-radius: 4px;
        font-family: inherit;
        font-size: 0.88rem;
        font-weight: 700;
      }

      .tombol-tema:hover,
      .tombol-menu-ponsel:hover {
        background: var(--latar-sekunder);
      }

      .label-tema {
        display: none;
      }

      .laci-ponsel {
        border-top: 1.5px solid var(--garis-tinta);
        background: var(--latar-sekunder);
        padding-block: 1rem;
      }

      .isi-laci-ponsel {
        display: flex;
        flex-direction: column;
        gap: 0.85rem;
      }

      .formulir-cari-ponsel {
        display: flex;
        gap: 0.5rem;
      }

      .daftar-nav-ponsel {
        display: flex;
        flex-direction: column;
        gap: 0.4rem;
      }

      .tautan-nav-ponsel {
        display: flex;
        align-items: center;
        min-height: 44px;
        padding: 0.65rem 0.85rem;
        background: var(--latar-kartu);
        color: var(--tinta-utama);
        border: 1.5px solid var(--garis-tinta);
        border-radius: 4px;
        text-decoration: none;
        font-weight: 700;
      }

      .tautan-nav-ponsel.aktif {
        background: var(--aksen);
        color: var(--teks-atas-aksen);
      }

      @media (min-width: 640px) {
        .label-tema {
          display: inline;
        }
      }

      @media (min-width: 960px) {
        .nav-desktop {
          display: flex;
        }
        .formulir-cari-cepat {
          display: flex;
        }
        .tombol-menu-ponsel {
          display: none;
        }
      }
    `,
  ],
})
export class BilahNavigasiComponent {
  readonly layananTema = inject(LayananTema);
  readonly pustakaLokal = inject(LayananPustakaLokal);
  private readonly router = inject(Router);

  readonly menuTerbuka = signal(false);
  kataKunciCepat = '';

  kirimPencarian(): void {
    const kueri = this.kataKunciCepat.trim();
    this.menuTerbuka.set(false);
    if (!kueri) {
      this.router.navigate(['/jelajah']);
      return;
    }
    this.router.navigate(['/jelajah'], { queryParams: { cari: kueri } });
  }

  @HostListener('document:keydown.escape')
  tutupMenuDenganEscape(): void {
    if (this.menuTerbuka()) {
      this.menuTerbuka.set(false);
    }
  }
}
