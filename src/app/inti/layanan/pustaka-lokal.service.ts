import { Injectable, computed, signal } from '@angular/core';
import {
  ItemMarkah,
  ItemRiwayatBaca,
  PengaturanPembaca,
} from '../model/komik.model';

const KUNCI_MARKAH = 'komik_ku_markah_v1';
const KUNCI_RIWAYAT = 'komik_ku_riwayat_v1';
const KUNCI_PENGATURAN_PEMBACA = 'komik_ku_pengaturan_pembaca_v1';

/**
 * Mengelola markah komik favorit, riwayat baca terakhir, dan preferensi pembaca
 * secara lokal di browser tanpa memerlukan akun pengguna.
 */
@Injectable({ providedIn: 'root' })
export class LayananPustakaLokal {
  readonly daftarMarkah = signal<ItemMarkah[]>(this.bacaStorage(KUNCI_MARKAH, []));
  readonly daftarRiwayat = signal<ItemRiwayatBaca[]>(this.bacaStorage(KUNCI_RIWAYAT, []));
  readonly pengaturanPembaca = signal<PengaturanPembaca>(
    this.bacaStorage(KUNCI_PENGATURAN_PEMBACA, {
      modeBaca: 'vertikal',
      lebarPembaca: 'standar',
    }),
  );

  readonly jumlahMarkah = computed(() => this.daftarMarkah().length);

  apakahTandaiMarkah(slug: string): boolean {
    return this.daftarMarkah().some((item) => item.slug === slug);
  }

  ubahMarkah(item: Omit<ItemMarkah, 'ditambahkanPada'>): boolean {
    const sudahAda = this.apakahTandaiMarkah(item.slug);
    const pembaruan = sudahAda
      ? this.daftarMarkah().filter((m) => m.slug !== item.slug)
      : [{ ...item, ditambahkanPada: Date.now() }, ...this.daftarMarkah()];

    this.daftarMarkah.set(pembaruan);
    this.tulisStorage(KUNCI_MARKAH, pembaruan);
    return !sudahAda;
  }

  hapusMarkah(slug: string): void {
    const pembaruan = this.daftarMarkah().filter((m) => m.slug !== slug);
    this.daftarMarkah.set(pembaruan);
    this.tulisStorage(KUNCI_MARKAH, pembaruan);
  }

  catatRiwayatBaca(entri: Omit<ItemRiwayatBaca, 'dibacaPada'>): void {
    const tanpaDuplikat = this.daftarRiwayat().filter(
      (item) => item.slugKomik !== entri.slugKomik,
    );
    const daftarBaru: ItemRiwayatBaca[] = [
      { ...entri, dibacaPada: Date.now() },
      ...tanpaDuplikat,
    ].slice(0, 40);

    this.daftarRiwayat.set(daftarBaru);
    this.tulisStorage(KUNCI_RIWAYAT, daftarBaru);
  }

  ambilRiwayatKomik(slugKomik: string): ItemRiwayatBaca | undefined {
    return this.daftarRiwayat().find((item) => item.slugKomik === slugKomik);
  }

  hapusRiwayatKomik(slugKomik: string): void {
    const daftarBaru = this.daftarRiwayat().filter(
      (item) => item.slugKomik !== slugKomik,
    );
    this.daftarRiwayat.set(daftarBaru);
    this.tulisStorage(KUNCI_RIWAYAT, daftarBaru);
  }

  bersihkanSemuaRiwayat(): void {
    this.daftarRiwayat.set([]);
    this.tulisStorage(KUNCI_RIWAYAT, []);
  }

  simpanPengaturanPembaca(perubahan: Partial<PengaturanPembaca>): void {
    const terbaru: PengaturanPembaca = {
      ...this.pengaturanPembaca(),
      ...perubahan,
    };
    this.pengaturanPembaca.set(terbaru);
    this.tulisStorage(KUNCI_PENGATURAN_PEMBACA, terbaru);
  }

  private bacaStorage<T>(kunci: string, bawaan: T): T {
    try {
      const mentah = localStorage.getItem(kunci);
      if (!mentah) {
        return bawaan;
      }
      return JSON.parse(mentah) as T;
    } catch {
      return bawaan;
    }
  }

  private tulisStorage<T>(kunci: string, nilai: T): void {
    try {
      localStorage.setItem(kunci, JSON.stringify(nilai));
    } catch {
      // Abaikan jika penyimpanan lokal dibatasi browser.
    }
  }
}
