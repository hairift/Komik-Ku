/**
 * Definisi model data domain komik berbahasa Indonesia untuk aplikasi Komik-Ku.
 * Seluruh properti disesuaikan dengan normalisasi respons REST API Sanka Vollerei.
 */

export type ModeTema = 'siang' | 'malam';

export type ModeBaca = 'vertikal' | 'halaman';

export type LebarPembaca = 'ramping' | 'standar' | 'penuh';

export type StatusData = 'siap' | 'memuat' | 'kosong' | 'galat';

export interface KomikRingkas {
  slug: string;
  judul: string;
  sampul: string;
  chapterTerbaru: string;
  waktuPembaruan?: string;
  tipe?: string;
  genreUtama?: string;
  statusSeri?: string;
  deskripsiSingkat?: string;
}

export interface GenreKomik {
  slug: string;
  nama: string;
}

export interface BabKomik {
  judulChapter: string;
  slugChapter: string;
  tanggalRilis: string;
}

export interface DetailKomik {
  slug: string;
  judul: string;
  judulIndonesia: string;
  sampul: string;
  sinopsis: string;
  tipe: string;
  penulis: string;
  status: string;
  konsep: string;
  batasUsia: string;
  arahBaca: string;
  daftarGenre: GenreKomik[];
  daftarChapter: BabKomik[];
}

export interface NavigasiChapter {
  chapterSebelumnya: string | null;
  chapterBerikutnya: string | null;
  slugKomikInduk: string | null;
}

export interface DataBacaChapter {
  slugChapter: string;
  judulChapter: string;
  daftarGambar: string[];
  navigasi: NavigasiChapter;
}

export interface ItemMarkah {
  slug: string;
  judul: string;
  sampul: string;
  tipe: string;
  ditambahkanPada: number;
}

export interface ItemRiwayatBaca {
  slugKomik: string;
  judulKomik: string;
  sampulKomik: string;
  slugChapter: string;
  judulChapter: string;
  halamanTerakhir: number;
  totalHalaman: number;
  dibacaPada: number;
}

export interface PengaturanPembaca {
  modeBaca: ModeBaca;
  lebarPembaca: LebarPembaca;
}
