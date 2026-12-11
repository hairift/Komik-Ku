import { Injectable, effect, signal } from '@angular/core';
import { ModeTema } from '../model/komik.model';

const KUNCI_TEMA_LOKAL = 'komik_ku_tema';

/**
 * Mengelola tema visual Kertas Tankoubon (siang) dan Tinta Malam (malam).
 * Perubahan tema langsung disinkronkan ke atribut HTML dan penyimpanan lokal.
 */
@Injectable({ providedIn: 'root' })
export class LayananTema {
  readonly temaAktif = signal<ModeTema>(this.bacaTemaAwal());

  constructor() {
    effect(() => {
      const tema = this.temaAktif();
      document.documentElement.setAttribute('data-tema', tema);
      try {
        localStorage.setItem(KUNCI_TEMA_LOKAL, tema);
      } catch {
        // Abaikan bila mode privat browser memblokir localStorage.
      }
    });
  }

  ubahTema(): void {
    this.temaAktif.update((sekarang) => (sekarang === 'siang' ? 'malam' : 'siang'));
  }

  aturTema(tema: ModeTema): void {
    this.temaAktif.set(tema);
  }

  private bacaTemaAwal(): ModeTema {
    try {
      const tersimpan = localStorage.getItem(KUNCI_TEMA_LOKAL);
      if (tersimpan === 'siang' || tersimpan === 'malam') {
        return tersimpan;
      }
    } catch {
      // Lanjut ke deteksi preferensi sistem.
    }

    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
      return 'malam';
    }
    return 'siang';
  }
}
