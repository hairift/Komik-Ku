import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import {
  BabKomik,
  DataBacaChapter,
  DetailKomik,
  GenreKomik,
  KomikRingkas,
} from '../model/komik.model';
import { LayananPembatasLaju } from './pembatas-laju.service';

const BASIS_API_KOMIK = 'https://www.sankavollerei.web.id/comic';
const AWALAN_CACHE_LOKAL = 'komik_ku_cache_v1_';

interface EntriCache<T> {
  data: T;
  kedaluwarsaPada: number;
}

/**
 * Mengelola seluruh komunikasi ke REST API Sanka Vollerei.
 * Menerapkan pembatas laju, deduplikasi permintaan paralel, dan cache berlapis
 * agar pengalaman membaca tetap responsif tanpa melanggar kuota 45 req/menit.
 */
@Injectable({ providedIn: 'root' })
export class LayananKomikApi {
  private readonly http = inject(HttpClient);
  private readonly pembatasLaju = inject(LayananPembatasLaju);

  private readonly cacheMemori = new Map<string, EntriCache<unknown>>();
  private readonly permintaanBerjalan = new Map<string, Promise<unknown>>();

  /**
   * Mengekstrak slug komik yang bersih dari berbagai format URL sumber API.
   */
  ekstrakSlugKomik(nilaiMentah?: string | null): string {
    if (!nilaiMentah) {
      return '';
    }
    const bersih = nilaiMentah
      .trim()
      .replace(/^https?:\/\/[^/]+/i, '')
      .replace(/^\/?(manga|detail-komik|comic)\//i, '')
      .replace(/\/+$/, '');

    try {
      return decodeURIComponent(bersih);
    } catch {
      return bersih;
    }
  }

  /**
   * Membentuk judul chapter yang mudah dibaca apabila API mengembalikan title null.
   */
  formatJudulChapterDariSlug(slugChapter: string): string {
    const bagian = slugChapter
      .split('-')
      .filter((kata) => kata.length > 0)
      .map((kata) => kata.charAt(0).toUpperCase() + kata.slice(1));
    return bagian.join(' ');
  }

  async ambilTerbaru(): Promise<KomikRingkas[]> {
    const kunci = 'terbaru';
    return this.ambilDenganCache(kunci, 3 * 60_000, async () => {
      const respons = await this.ambilJson<{ comics?: Record<string, unknown>[] }>(
        `${BASIS_API_KOMIK}/terbaru`,
      );
      return this.normalisasiDaftarKomik(respons.comics ?? []);
    });
  }

  async ambilPopuler(): Promise<KomikRingkas[]> {
    const kunci = 'populer';
    return this.ambilDenganCache(kunci, 5 * 60_000, async () => {
      const respons = await this.ambilJson<{ comics?: Record<string, unknown>[] }>(
        `${BASIS_API_KOMIK}/populer`,
      );
      return this.normalisasiDaftarKomik(respons.comics ?? []);
    });
  }

  async ambilTrending(): Promise<KomikRingkas[]> {
    const kunci = 'trending';
    return this.ambilDenganCache(kunci, 5 * 60_000, async () => {
      const respons = await this.ambilJson<{ trending?: Record<string, unknown>[] }>(
        `${BASIS_API_KOMIK}/trending`,
      );
      return this.normalisasiDaftarKomik(respons.trending ?? []);
    });
  }

  async ambilRekomendasi(): Promise<KomikRingkas[]> {
    const kunci = 'rekomendasi';
    return this.ambilDenganCache(kunci, 10 * 60_000, async () => {
      const respons = await this.ambilJson<{ recommendations?: Record<string, unknown>[] }>(
        `${BASIS_API_KOMIK}/recommendations`,
      );
      return this.normalisasiDaftarKomik(respons.recommendations ?? []);
    });
  }

  async ambilPustaka(halaman = 1): Promise<KomikRingkas[]> {
    const halamanAman = Math.max(1, Math.floor(halaman));
    const kunci = `pustaka_${halamanAman}`;
    return this.ambilDenganCache(kunci, 5 * 60_000, async () => {
      const respons = await this.ambilJson<{ results?: Record<string, unknown>[] }>(
        `${BASIS_API_KOMIK}/pustaka/${halamanAman}`,
      );
      return (respons.results ?? [])
        .map((item): KomikRingkas => {
          const tautanMentah =
            (item['detailUrl'] as string) || (item['url'] as string) || '';
          const babTerbaruObj = item['latestChapter'] as Record<string, unknown> | undefined;
          const babPertamaObj = item['firstChapter'] as Record<string, unknown> | undefined;
          const infoBab =
            (babTerbaruObj?.['title'] as string) ||
            (babPertamaObj?.['title'] as string) ||
            'Tersedia';

          return {
            slug: this.ekstrakSlugKomik(tautanMentah),
            judul: String(item['title'] ?? 'Tanpa Judul'),
            sampul: String(item['thumbnail'] ?? ''),
            chapterTerbaru: this.ringkasLabelChapter(infoBab),
            tipe: item['type'] ? String(item['type']) : undefined,
            genreUtama: item['genre'] ? String(item['genre']) : undefined,
            waktuPembaruan: item['stats'] ? String(item['stats']) : undefined,
            deskripsiSingkat: item['description'] ? String(item['description']) : undefined,
          };
        })
        .filter((komik) => komik.slug.length > 0);
    });
  }

  async ambilDaftarGenre(): Promise<GenreKomik[]> {
    const kunci = 'genres';
    return this.ambilDenganCache(kunci, 60 * 60_000, async () => {
      const respons = await this.ambilJson<{ data?: { value: string; name: string }[] }>(
        `${BASIS_API_KOMIK}/genres`,
      );
      return (respons.data ?? []).map((g) => ({
        slug: g.value,
        nama: g.name,
      }));
    });
  }

  async ambilKomikPerGenre(slugGenre: string): Promise<KomikRingkas[]> {
    const genreBersih = slugGenre.trim().toLowerCase();
    const kunci = `genre_${genreBersih}`;
    return this.ambilDenganCache(kunci, 5 * 60_000, async () => {
      const respons = await this.ambilJson<{ comics?: Record<string, unknown>[] }>(
        `${BASIS_API_KOMIK}/genre/${encodeURIComponent(genreBersih)}`,
      );
      return this.normalisasiDaftarKomik(respons.comics ?? []);
    });
  }

  async cariKomik(kataKunci: string): Promise<KomikRingkas[]> {
    const kueri = kataKunci.trim();
    if (!kueri) {
      return [];
    }

    const kunci = `cari_${kueri.toLowerCase()}`;
    return this.ambilDenganCache(kunci, 5 * 60_000, async () => {
      const respons = await this.ambilJson<{ data?: Record<string, unknown>[] }>(
        `${BASIS_API_KOMIK}/search?q=${encodeURIComponent(kueri)}`,
      );

      const hasil = (respons.data ?? [])
        .map((item): KomikRingkas => {
          const slug =
            this.ekstrakSlugKomik(item['slug'] as string) ||
            this.ekstrakSlugKomik(item['href'] as string);
          return {
            slug,
            judul: String(item['title'] ?? 'Tanpa Judul'),
            sampul: String(item['thumbnail'] ?? ''),
            chapterTerbaru: String(item['description'] ?? 'Lihat Bab'),
            tipe: item['type'] ? String(item['type']) : undefined,
            genreUtama: item['genre'] ? String(item['genre']) : undefined,
          };
        })
        .filter((komik) => komik.slug.length > 0);

      // Tempatkan judul yang paling persis dengan kata kunci di urutan teratas
      // (contoh: pencarian "naruto" mendahulukan seri utama "Naruto").
      const kueriKecil = kueri.toLowerCase();
      return hasil.sort((a, b) => {
        const aPersis = a.judul.toLowerCase() === kueriKecil ? 0 : 1;
        const bPersis = b.judul.toLowerCase() === kueriKecil ? 0 : 1;
        if (aPersis !== bPersis) {
          return aPersis - bPersis;
        }
        const aAwal = a.judul.toLowerCase().startsWith(kueriKecil) ? 0 : 1;
        const bAwal = b.judul.toLowerCase().startsWith(kueriKecil) ? 0 : 1;
        return aAwal - bAwal;
      });
    });
  }

  async ambilDetailKomik(slug: string): Promise<DetailKomik> {
    const slugBersih = this.ekstrakSlugKomik(slug);
    const kunci = `detail_${slugBersih}`;
    return this.ambilDenganCache(kunci, 10 * 60_000, async () => {
      const respons = await this.ambilJson<Record<string, unknown>>(
        `${BASIS_API_KOMIK}/comic/${encodeURIComponent(slugBersih)}`,
      );

      const meta = (respons['metadata'] as Record<string, unknown>) ?? {};
      const objekGenre = respons['genres'] as { value?: { name: string; slug: string }[] } | undefined;
      const daftarBabMentah = (respons['chapters'] as Record<string, unknown>[]) ?? [];

      const daftarChapter: BabKomik[] = daftarBabMentah
        .map((bab) => ({
          judulChapter: String(bab['chapter'] ?? 'Chapter'),
          slugChapter: this.ekstrakSlugKomik(
            (bab['slug'] as string) || (bab['link'] as string) || '',
          ),
          tanggalRilis: String(bab['date'] ?? ''),
        }))
        .filter((bab) => bab.slugChapter.length > 0);

      return {
        slug: this.ekstrakSlugKomik(String(respons['slug'] ?? slugBersih)),
        judul: String(respons['title'] ?? this.formatJudulChapterDariSlug(slugBersih)),
        judulIndonesia: String(respons['title_indonesian'] ?? ''),
        sampul: String(respons['image'] ?? ''),
        sinopsis: String(respons['synopsis'] ?? 'Sinopsis belum tersedia dari sumber komik.'),
        tipe: String(meta['type'] ?? 'Komik'),
        penulis: String(meta['author'] ?? 'Tidak tercatat'),
        status: String(meta['status'] ?? 'Tidak diketahui'),
        konsep: String(meta['concept'] ?? '-'),
        batasUsia: String(meta['age_rating'] ?? 'Semua Umur'),
        arahBaca: String(meta['reading_direction'] ?? 'Kanan ke kiri'),
        daftarGenre: (objekGenre?.value ?? []).map((g) => ({
          slug: g.slug,
          nama: g.name,
        })),
        daftarChapter,
      };
    });
  }

  async ambilChapter(slugChapter: string): Promise<DataBacaChapter> {
    const slugBersih = this.ekstrakSlugKomik(slugChapter);
    const kunci = `chapter_${slugBersih}`;
    return this.ambilDenganCache(kunci, 15 * 60_000, async () => {
      const respons = await this.ambilJson<Record<string, unknown>>(
        `${BASIS_API_KOMIK}/chapter/${encodeURIComponent(slugBersih)}`,
      );
      const nav = (respons['navigation'] as Record<string, unknown>) ?? {};
      const daftarGambar = ((respons['images'] as string[]) ?? []).filter(
        (url) => typeof url === 'string' && url.trim().length > 0,
      );

      return {
        slugChapter: slugBersih,
        judulChapter:
          (respons['title'] as string) || this.formatJudulChapterDariSlug(slugBersih),
        daftarGambar,
        navigasi: {
          chapterSebelumnya: nav['previousChapter']
            ? this.ekstrakSlugKomik(String(nav['previousChapter']))
            : null,
          chapterBerikutnya: nav['nextChapter']
            ? this.ekstrakSlugKomik(String(nav['nextChapter']))
            : null,
          slugKomikInduk: nav['chapterList']
            ? this.ekstrakSlugKomik(String(nav['chapterList']))
            : null,
        },
      };
    });
  }

  private normalisasiDaftarKomik(daftar: Record<string, unknown>[]): KomikRingkas[] {
    return daftar
      .map((item): KomikRingkas => ({
        slug: this.ekstrakSlugKomik(
          (item['slug'] as string) || (item['link'] as string) || '',
        ),
        judul: String(item['title'] ?? 'Tanpa Judul'),
        sampul: String(item['image'] ?? item['thumbnail'] ?? ''),
        chapterTerbaru: String(item['chapter'] ?? 'Chapter Terbaru'),
        waktuPembaruan: item['time_ago'] ? String(item['time_ago']) : undefined,
        genreUtama: item['genre'] ? String(item['genre']) : undefined,
        statusSeri: item['status'] ? String(item['status']) : undefined,
      }))
      .filter((komik) => komik.slug.length > 0);
  }

  private ringkasLabelChapter(label: string): string {
    const cocok = label.match(/Chapter\s+[\d.]+/i);
    return cocok ? cocok[0] : label;
  }

  private async ambilJson<T>(url: string): Promise<T> {
    return this.pembatasLaju.jalankanDenganBatas(() =>
      firstValueFrom(this.http.get<T>(url)),
    );
  }

  private async ambilDenganCache<T>(
    kunci: string,
    durasiTtlMs: number,
    pengambil: () => Promise<T>,
  ): Promise<T> {
    const sekarang = Date.now();

    const diMemori = this.cacheMemori.get(kunci) as EntriCache<T> | undefined;
    if (diMemori && diMemori.kedaluwarsaPada > sekarang) {
      return diMemori.data;
    }

    const diLokal = this.bacaCacheLokal<T>(kunci, sekarang);
    if (diLokal !== null) {
      this.cacheMemori.set(kunci, {
        data: diLokal,
        kedaluwarsaPada: sekarang + durasiTtlMs,
      });
      return diLokal;
    }

    // Deduplikasi permintaan paralel agar klik ganda tidak memicu request API ganda.
    const sedangJalan = this.permintaanBerjalan.get(kunci) as Promise<T> | undefined;
    if (sedangJalan) {
      return sedangJalan;
    }

    const janji = pengambil()
      .then((hasil) => {
        const waktuSimpan = Date.now();
        this.cacheMemori.set(kunci, {
          data: hasil,
          kedaluwarsaPada: waktuSimpan + durasiTtlMs,
        });
        this.simpanCacheLokal(kunci, hasil, waktuSimpan + durasiTtlMs);
        return hasil;
      })
      .finally(() => {
        this.permintaanBerjalan.delete(kunci);
      });

    this.permintaanBerjalan.set(kunci, janji);
    return janji;
  }

  private bacaCacheLokal<T>(kunci: string, sekarang: number): T | null {
    try {
      const mentah = sessionStorage.getItem(`${AWALAN_CACHE_LOKAL}${kunci}`);
      if (!mentah) {
        return null;
      }
      const entri = JSON.parse(mentah) as EntriCache<T>;
      if (entri.kedaluwarsaPada > sekarang) {
        return entri.data;
      }
      sessionStorage.removeItem(`${AWALAN_CACHE_LOKAL}${kunci}`);
    } catch {
      // Abaikan jika sessionStorage tidak tersedia atau JSON rusak.
    }
    return null;
  }

  private simpanCacheLokal<T>(kunci: string, data: T, kedaluwarsaPada: number): void {
    try {
      const entri: EntriCache<T> = { data, kedaluwarsaPada };
      sessionStorage.setItem(`${AWALAN_CACHE_LOKAL}${kunci}`, JSON.stringify(entri));
    } catch {
      // Abaikan apabila kuota sessionStorage penuh.
    }
  }
}
