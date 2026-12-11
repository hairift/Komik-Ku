import { Injectable, signal } from '@angular/core';

/**
 * Pembatas laju sisi klien menggunakan jendela geser (sliding window) 60 detik.
 * API Sanka Vollerei membatasi maksimal 45 permintaan/menit; batas aman dipasang
 * pada 32 permintaan/menit agar aplikasi tidak pernah memicu peringatan atau blokir.
 */
@Injectable({ providedIn: 'root' })
export class LayananPembatasLaju {
  readonly batasPermintaanPerMenit = 32;
  private readonly durasiJendelaMs = 60_000;
  private jejakPermintaan: number[] = [];
  private antreanBerjalan: Promise<void> = Promise.resolve();

  readonly permintaanMenitIni = signal(0);
  readonly sedangMenungguAntrean = signal(false);

  /**
   * Menjalankan tugas jaringan dalam antrean aman yang mematuhi kuota per menit.
   */
  jalankanDenganBatas<T>(tugas: () => Promise<T>): Promise<T> {
    const hasil = this.antreanBerjalan.then(async () => {
      await this.tungguSlotTersedia();
      this.catatPermintaan();
      return tugas();
    });

    // Jaga rantai antrean tetap lanjut meski salah satu tugas mengalami galat.
    this.antreanBerjalan = hasil.then(
      () => undefined,
      () => undefined,
    );

    return hasil;
  }

  aturUlangJejakUntukUji(): void {
    this.jejakPermintaan = [];
    this.permintaanMenitIni.set(0);
    this.sedangMenungguAntrean.set(false);
  }

  private bersihkanJejakKedaluwarsa(sekarang: number): void {
    const batasWaktu = sekarang - this.durasiJendelaMs;
    this.jejakPermintaan = this.jejakPermintaan.filter((waktu) => waktu > batasWaktu);
    this.permintaanMenitIni.set(this.jejakPermintaan.length);
  }

  private catatPermintaan(): void {
    const sekarang = Date.now();
    this.bersihkanJejakKedaluwarsa(sekarang);
    this.jejakPermintaan.push(sekarang);
    this.permintaanMenitIni.set(this.jejakPermintaan.length);
  }

  private async tungguSlotTersedia(): Promise<void> {
    while (true) {
      const sekarang = Date.now();
      this.bersihkanJejakKedaluwarsa(sekarang);

      if (this.jejakPermintaan.length < this.batasPermintaanPerMenit) {
        this.sedangMenungguAntrean.set(false);
        return;
      }

      this.sedangMenungguAntrean.set(true);
      const waktuTerlama = this.jejakPermintaan[0];
      const lamaTunggu = Math.max(250, waktuTerlama + this.durasiJendelaMs - sekarang + 50);
      await new Promise<void>((selesai) => setTimeout(selesai, lamaTunggu));
    }
  }
}
