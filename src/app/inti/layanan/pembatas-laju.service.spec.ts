import { TestBed } from '@angular/core/testing';
import { LayananPembatasLaju } from './pembatas-laju.service';

describe('LayananPembatasLaju', () => {
  let layanan: LayananPembatasLaju;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    layanan = TestBed.inject(LayananPembatasLaju);
    layanan.aturUlangJejakUntukUji();
  });

  it('harus mencatat jumlah permintaan di bawah batas aman 32 per menit', async () => {
    const hasil = await layanan.jalankanDenganBatas(async () => 'sukses');
    expect(hasil).toBe('sukses');
    expect(layanan.permintaanMenitIni()).toBe(1);
    expect(layanan.batasPermintaanPerMenit).toBeLessThan(45);
  });

  it('harus tetap melanjutkan antrean jika tugas sebelumnya mengalami galat', async () => {
    await expectAsync(
      layanan.jalankanDenganBatas(async () => {
        throw new Error('Galat jaringan uji');
      }),
    ).toBeRejectedWithError('Galat jaringan uji');

    const hasilBerikutnya = await layanan.jalankanDenganBatas(async () => 42);
    expect(hasilBerikutnya).toBe(42);
    expect(layanan.permintaanMenitIni()).toBe(2);
  });
});
