import { Component, input, output } from '@angular/core';
import { StatusData } from '../inti/model/komik.model';

/**
 * Menampilkan status memuat (kerangka), kosong (penyebab dan aksi), atau galat (coba ulang)
 * agar setiap tampilan data konsisten dan informatif.
 */
@Component({
  selector: 'app-status-tampilan',
  standalone: true,
  template: `
    @if (status() === 'memuat') {
      <div class="status-memuat" role="status" aria-live="polite">
        <p class="teks-memuat">{{ pesanMemuat() }}</p>
        <div class="kisi-kerangka" aria-hidden="true">
          @for (item of daftarKerangka; track item) {
            <div class="kartu-kerangka">
              <div class="kotak-sampul-kerangka"></div>
              <div class="baris-kerangka baris-panjang"></div>
              <div class="baris-kerangka baris-pendek"></div>
            </div>
          }
        </div>
      </div>
    } @else if (status() === 'kosong') {
      <div class="kotak-pesan" role="status">
        <h3 class="judul-pesan">{{ judulKosong() }}</h3>
        <p class="isi-pesan">{{ pesanKosong() }}</p>
        @if (labelAksiKosong()) {
          <button
            type="button"
            class="tombol-sekunder"
            (click)="aksiKosong.emit()"
          >
            {{ labelAksiKosong() }}
          </button>
        }
      </div>
    } @else if (status() === 'galat') {
      <div class="kotak-pesan kotak-galat" role="alert">
        <h3 class="judul-pesan">Gagal Memuat Data Komik</h3>
        <p class="isi-pesan">{{ pesanGalat() }}</p>
        <button
          type="button"
          class="tombol-utama"
          (click)="cobaUlang.emit()"
        >
          Muat Ulang Data
        </button>
      </div>
    }
  `,
  styles: [
    `
      .teks-memuat {
        margin-bottom: 1rem;
        color: var(--tinta-sekunder);
        font-size: 0.95rem;
        font-weight: 600;
      }

      .kisi-kerangka {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 1rem;
      }

      @media (min-width: 640px) {
        .kisi-kerangka {
          grid-template-columns: repeat(3, minmax(0, 1fr));
        }
      }

      @media (min-width: 1024px) {
        .kisi-kerangka {
          grid-template-columns: repeat(5, minmax(0, 1fr));
        }
      }

      .kartu-kerangka {
        border: 1.5px solid var(--garis-halus);
        border-radius: 4px;
        padding: 0.5rem;
        background: var(--latar-kartu);
      }

      .kotak-sampul-kerangka {
        width: 100%;
        aspect-ratio: 3 / 4;
        background: var(--latar-sekunder);
        border-radius: 2px;
        margin-bottom: 0.625rem;
      }

      .baris-kerangka {
        height: 0.85rem;
        background: var(--latar-sekunder);
        border-radius: 2px;
        margin-bottom: 0.45rem;
      }

      .baris-panjang {
        width: 85%;
      }

      .baris-pendek {
        width: 55%;
        margin-bottom: 0;
      }

      .kotak-pesan {
        padding: 2rem 1.5rem;
        border: 1.5px solid var(--garis-tinta);
        border-radius: 4px;
        background: var(--latar-kartu);
        text-align: center;
      }

      .kotak-galat {
        border-color: var(--status-galat);
      }

      .judul-pesan {
        margin-bottom: 0.5rem;
        font-size: 1.125rem;
        font-weight: 800;
        color: var(--tinta-utama);
      }

      .isi-pesan {
        margin: 0 auto 1.25rem;
        max-width: 48ch;
        color: var(--tinta-sekunder);
        font-size: 0.95rem;
      }
    `,
  ],
})
export class StatusTampilanComponent {
  readonly status = input.required<StatusData>();
  readonly pesanMemuat = input('Mengambil daftar komik dari server...');
  readonly judulKosong = input('Komik Tidak Ditemukan');
  readonly pesanKosong = input('Belum ada judul yang cocok dengan pilihan saat ini.');
  readonly labelAksiKosong = input<string | null>(null);
  readonly pesanGalat = input(
    'Koneksi ke server komik terganggu atau batas permintaan sementara tercapai.',
  );

  readonly cobaUlang = output<void>();
  readonly aksiKosong = output<void>();

  readonly daftarKerangka = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
}
