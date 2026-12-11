import { Routes } from '@angular/router';

export const ruteAplikasi: Routes = [
  {
    path: '',
    title: 'Komik-Ku | Portal Baca Manga, Manhwa, dan Manhua',
    loadComponent: () =>
      import('./halaman/halaman-beranda.component').then(
        (m) => m.HalamanBerandaComponent,
      ),
  },
  {
    path: 'jelajah',
    title: 'Jelajah Pustaka & Genre | Komik-Ku',
    loadComponent: () =>
      import('./halaman/halaman-jelajah.component').then(
        (m) => m.HalamanJelajahComponent,
      ),
  },
  {
    path: 'komik/:slug',
    title: 'Detail Komik | Komik-Ku',
    loadComponent: () =>
      import('./halaman/halaman-detail-komik.component').then(
        (m) => m.HalamanDetailKomikComponent,
      ),
  },
  {
    path: 'baca/:chapterSlug',
    title: 'Baca Chapter | Komik-Ku',
    loadComponent: () =>
      import('./halaman/halaman-baca-chapter.component').then(
        (m) => m.HalamanBacaChapterComponent,
      ),
  },
  {
    path: 'koleksi',
    title: 'Koleksi & Riwayat Baca | Komik-Ku',
    loadComponent: () =>
      import('./halaman/halaman-koleksi.component').then(
        (m) => m.HalamanKoleksiComponent,
      ),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
