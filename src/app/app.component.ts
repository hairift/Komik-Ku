import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { LayananTema } from './inti/layanan/tema.service';
import { BilahNavigasiComponent } from './komponen/bilah-navigasi.component';
import { CatatanKakiComponent } from './komponen/catatan-kaki.component';

/**
 * Komponen akar aplikasi Komik-Ku yang membungkus navigasi, konten utama, dan catatan kaki.
 */
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, BilahNavigasiComponent, CatatanKakiComponent],
  template: `
    <a href="#konten-utama" class="tautan-lewati">Lewati ke konten utama</a>
    <app-bilah-navigasi />
    <main id="konten-utama" tabindex="-1">
      <router-outlet />
    </main>
    <app-catatan-kaki />
  `,
  styles: [
    `
      :host {
        display: flex;
        flex-direction: column;
        min-height: 100dvh;
      }

      main {
        flex: 1;
      }
    `,
  ],
})
export class AppComponent {
  // Inisialisasi tema sejak aplikasi dimuat agar atribut data-tema langsung aktif.
  readonly layananTema = inject(LayananTema);
}
