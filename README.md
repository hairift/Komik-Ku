<p align="center">
  <img src="docs/logo-komik-ku.svg" alt="Logo Komik-Ku" width="140" />
</p>

<h1 align="center">Komik-Ku</h1>

<p align="center">
  Portal web baca komik manga, manhwa, dan manhua berbahasa Indonesia dengan tampilan editorial kertas <em>tankoubon</em> Jepang yang tenang, responsif, dan bebas distraksi.
</p>

---

## Tentang Proyek

**Komik-Ku** dibangun menggunakan **Angular 19** dengan arsitektur *standalone components* dan *Angular Signals*, serta mengambil katalog ribuan komik (seperti *Naruto*, *One Piece*, *Bleach*, *Black Clover*, dan pembaruan rilis harian) dari [REST API Komik Sanka Vollerei](https://www.sankavollerei.web.id/comic).

Seluruh nama berkas, kelas layanan, model data, komponen, variabel, hingga komentar kode di dalam repositori ini ditulis dalam **Bahasa Indonesia** mengikuti kaidah *clean code*. Desain antarmuka dirancang menyerupai halaman cetak manga Jepang dengan palet kertas *washi* (`#F7F3EA`), tinta *sumi* (`#171514`), serta satu aksen merah stempel *hanko* (`#C2272D`), dilengkapi mode Siang dan Malam yang memenuhi standar kontras aksesibilitas WCAG AA.

---

## Tangkapan Layar Tampilan Website

### 1. Beranda Editorial (Mode Siang & Mode Malam)

| Mode Siang (Kertas Tankoubon) | Mode Malam (Tinta Malam) |
| :---: | :---: |
| ![Tampilan Beranda Mode Siang](docs/screenshots/beranda-siang.png) | ![Tampilan Beranda Mode Malam](docs/screenshots/beranda-malam.png) |

### 2. Halaman Detail Komik & Pembaca Manga

| Detail Komik & Daftar Bab (*Naruto*, 681 Bab) | Pembaca Manga (Mode Halaman Tunggal & Gulir) |
| :---: | :---: |
| ![Halaman Detail Komik](docs/screenshots/detail-komik.png) | ![Halaman Pembaca Manga](docs/screenshots/pembaca-manga.png) |

### 3. Tampilan Responsif Ponsel

<p align="center">
  <img src="docs/screenshots/tampilan-ponsel.png" alt="Tampilan Responsif Ponsel Komik-Ku" width="320" />
</p>

---

## Stack Teknologi

| Lapisan | Teknologi | Alasan Pemilihan |
| :--- | :--- | :--- |
| **Framework Frontend** | Angular 19 (*Standalone Components* + *Signals*) | Pemisahan layanan yang terstruktur, *lazy loading* rute per halaman, dan reaktivitas ringan berbasis Signals. |
| **Bahasa Pemrograman** | TypeScript 5.7 | Pengetikan statis yang ketat untuk menormalisasi variasi format respons JSON dari berbagai endpoint API. |
| **Gaya & Desain UI** | SCSS Kustom + Token Desain CSS (`data-tema`) | Kendali penuh atas rasio aspek gambar, bingkai panel tinta, tata letak responsif 3 breakpoint, dan pengalihan tema Siang/Malam. |
| **Komunikasi HTTP** | Angular `HttpClient` + RxJS (`debounceTime`) | Penanganan permintaan jaringan terpusat dengan *debounce* 450 ms pada kolom pencarian. |
| **Sumber Data Komik** | [Sanka Vollerei Comic REST API](https://www.sankavollerei.web.id/comic) | Menyediakan katalog lengkap komik berbahasa Indonesia, detail metadata, daftar bab, hingga gambar halaman chapter secara gratis. |
| **Pengujian Unit** | Jasmine & Karma (`ChromeHeadless`) | Memverifikasi pembatas laju permintaan, normalisasi slug, cache memori, dan penyimpanan markah/riwayat lokal. |

---

## Fitur Utama

1. **Katalog Lengkap & Pencarian Cerdas**
   Menampilkan rilis terbaru, daftar peringkat populer, komik *trending*, rekomendasi, pustaka berhalaman (`Pustaka A-Z`), penyaringan berdasarkan genre, dan pencarian judul (mengurutkan kecocokan persis seperti *Naruto* dan *One Piece* di urutan teratas).
2. **Halaman Detail Komik & Manajemen Ratusan Bab**
   Menyajikan sampul, penulis, status, arah baca, batas usia, sinopsis, genre terkait, tombol lanjut baca otomatis, serta filter pencarian nomor bab dan pengurutan untuk seri panjang (hingga 1.200+ bab pada *One Piece*).
3. **Pembaca Manga Dua Mode**
   - **Mode Gulir Vertikal**: nyaman untuk membaca berkesinambungan dari atas ke bawah.
   - **Mode Halaman Tunggal**: membaca halaman demi halaman dilengkapi tombol navigasi dan pintasan keyboard (`ArrowLeft`, `ArrowRight`, `M` untuk ganti mode, `Escape` untuk menutup dialog daftar bab).
   - **Pengaturan Lebar Kanvas**: pilihan Ramping (`680px`), Standar (`880px`), dan Penuh (`100%`), serta tombol muat ulang per halaman apabila gambar CDN lambat.
4. **Koleksi & Riwayat Baca Lokal**
   Markah komik favorit, progres bab, dan nomor halaman terakhir tersimpan otomatis di `localStorage` tanpa perlu pendaftaran akun.
5. **Kepatuhan Penuh pada Batas Laju API (Rate Limit)**
   API Sanka Vollerei menerapkan batas **45 permintaan/menit**. Untuk mencegah pelanggaran kuota, `LayananPembatasLaju` dan `LayananKomikApi` menerapkan:
   - Antrean *sliding-window* maksimal **32 permintaan/menit** di sisi klien.
   - Deduplikasi permintaan paralel (*in-flight*) agar klik ganda tidak mengirim request ganda.
   - Cache berlapis di memori dan `sessionStorage` dengan masa simpan 3 sampai 60 menit tergantung jenis data.
   - Indikator pemakaian kuota API menit berjalan pada catatan kaki aplikasi.

---

## Struktur Proyek

```text
Komik-Ku/
├── docs/
│   ├── logo-komik-ku.svg            # Aset logo vektor utama
│   ├── RENCANA_DAN_PROMPT.md        # Rencana arsitektur dan prompt penguat
│   └── screenshots/                 # Tangkapan layar aplikasi nyata
├── public/
│   └── logo-komik-ku.svg            # Ikon favicon dan aset publik aplikasi
├── src/
│   ├── index.html                   # Dokumen utama HTML berbahasa Indonesia
│   ├── styles.scss                  # Token tema Siang/Malam dan utilitas global
│   └── app/
│       ├── app.component.ts         # Rangka utama aplikasi
│       ├── app.config.ts            # Konfigurasi router dan HttpClient
│       ├── app.routes.ts            # Definisi rute lazy-loaded
│       ├── inti/
│       │   ├── model/komik.model.ts
│       │   └── layanan/
│       │       ├── pembatas-laju.service.ts
│       │       ├── komik-api.service.ts
│       │       ├── pustaka-lokal.service.ts
│       │       └── tema.service.ts
│       ├── komponen/
│       │   ├── bilah-navigasi.component.ts
│       │   ├── catatan-kaki.component.ts
│       │   ├── kartu-komik.component.ts
│       │   ├── logo-komik-ku.component.ts
│       │   └── status-tampilan.component.ts
│       └── halaman/
│           ├── halaman-beranda.component.ts
│           ├── halaman-jelajah.component.ts
│           ├── halaman-detail-komik.component.ts
│           ├── halaman-baca-chapter.component.ts
│           └── halaman-koleksi.component.ts
├── angular.json
├── karma.conf.js
└── package.json
```

---

## Instalasi dan Menjalankan Secara Lokal

Pastikan **Node.js 20+** dan **npm** telah terpasang pada perangkat Anda.

```bash
# 1. Gandakan repositori ini
git clone https://github.com/hairift/Komik-Ku.git
cd Komik-Ku

# 2. Pasang seluruh dependensi proyek
npm install

# 3. Jalankan server pengembangan lokal
npm start
```

Buka peramban dan akses `http://localhost:4200/`.

### Perintah Tambahan

```bash
# Membangun bundel produksi ke direktori dist/komik-ku
npm run build

# Menjalankan unit test menggunakan Karma & Chrome Headless
npm test
```

---

## Atribusi Sumber Data

Seluruh data katalog komik, detail seri, daftar bab, dan tautan gambar chapter pada aplikasi ini disediakan oleh **[Sanka Vollerei Comic REST API](https://www.sankavollerei.web.id/comic)**. Terima kasih telah menyediakan layanan API gratis untuk komunitas pengembang Indonesia.
