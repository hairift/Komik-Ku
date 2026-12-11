# Rencana Implementasi dan Prompt Penguat Komik-Ku

Dokumen ini mencatat rencana arsitektur, keputusan desain anti-slop, serta prompt penguat yang menjadi acuan pembangunan aplikasi **Komik-Ku**.

## Prompt Penguat

> Bangun aplikasi web baca komik lengkap bernama "Komik-Ku" menggunakan Angular (Standalone Components, Angular Signals, Routing, HttpClient) dan SCSS kustom berbasis token desain.
> Usung estetika editorial manga Jepang (Kertas Tankoubon & Tinta Sumi) dengan mode Siang (`#F7F3EA`) dan mode Malam (`#121110`) yang keduanya lolos kontras WCAG AA tanpa gradien ungu-biru generik, tanpa glassmorphism berlebih, tanpa emoji dekoratif, dan dengan ritme tata letak bervariasi.
> Integrasikan REST API Sanka Vollerei (`https://www.sankavollerei.web.id/comic`) lengkap dengan pembatas laju *sliding-window* di bawah 45 permintaan/menit, deduplikasi request, cache berlapis, dan debounce pencarian.
> Tulis seluruh nama simbol, variabel, komentar kode, serta dokumentasi dalam Bahasa Indonesia yang bersih, dilengkapi logo SVG buatan sendiri, tangkapan layar asli di `README.md`, unit test, verifikasi browser, lalu publikasikan ke GitHub lengkap dengan About dan Release.

## Ringkasan Keputusan Desain

1. **Warna**: Kertas *washi* hangat (`#F7F3EA`) dan tinta *sumi* (`#171514`) pada mode Siang, serta arang *sumi* (`#121110`) dan kertas hangat (`#F2ECE1`) pada mode Malam dengan satu aksen merah stempel *hanko* (`#C2272D` / `#B82026`). Seluruh pasangan warna terverifikasi memiliki rasio kontras di atas `5.2:1`.
2. **Tipografi**: `Plus Jakarta Sans` untuk keterbacaan UI modern, `Noto Serif JP` untuk aksara stempel logo, dan `tabular-nums` untuk nomor bab dan peringkat.
3. **Variasi Ritme Halaman Beranda**: Sorotan editorial asimetris 2 kolom, jalur lanjut baca lokal, kisi pembaruan terbaru 5 kolom, serta papan peringkat populer bernomor ala majalah manga mingguan yang dipasangkan dengan indeks genre.
4. **Kepatuhan API**: Seluruh permintaan jaringan melewati `LayananPembatasLaju` (maksimal 32 permintaan/menit) dan `LayananKomikApi` (cache memori + `sessionStorage`) untuk melindungi kuota 45 permintaan/menit dari penyedia API.
