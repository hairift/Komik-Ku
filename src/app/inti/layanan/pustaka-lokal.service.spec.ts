import { TestBed } from '@angular/core/testing';
import { LayananPustakaLokal } from './pustaka-lokal.service';

describe('LayananPustakaLokal', () => {
  let layanan: LayananPustakaLokal;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    layanan = TestBed.inject(LayananPustakaLokal);
  });

  it('harus menambah dan menghapus markah komik dengan benar', () => {
    const statusTambah = layanan.ubahMarkah({
      slug: 'naruto',
      judul: 'Naruto',
      sampul: 'https://naruto.jpg',
      tipe: 'Manga',
    });

    expect(statusTambah).toBeTrue();
    expect(layanan.apakahTandaiMarkah('naruto')).toBeTrue();
    expect(layanan.jumlahMarkah()).toBe(1);

    const statusHapus = layanan.ubahMarkah({
      slug: 'naruto',
      judul: 'Naruto',
      sampul: 'https://naruto.jpg',
      tipe: 'Manga',
    });

    expect(statusHapus).toBeFalse();
    expect(layanan.apakahTandaiMarkah('naruto')).toBeFalse();
  });

  it('harus menyimpan riwayat baca terbaru tanpa menduplikasi seri yang sama', () => {
    layanan.catatRiwayatBaca({
      slugKomik: 'komik-one-piece-indo',
      judulKomik: 'One Piece',
      sampulKomik: 'https://op.jpg',
      slugChapter: 'one-piece-chapter-1200',
      judulChapter: 'Chapter 1200',
      halamanTerakhir: 10,
      totalHalaman: 18,
    });

    layanan.catatRiwayatBaca({
      slugKomik: 'komik-one-piece-indo',
      judulKomik: 'One Piece',
      sampulKomik: 'https://op.jpg',
      slugChapter: 'one-piece-chapter-1201',
      judulChapter: 'Chapter 1201',
      halamanTerakhir: 3,
      totalHalaman: 19,
    });

    expect(layanan.daftarRiwayat().length).toBe(1);
    expect(layanan.ambilRiwayatKomik('komik-one-piece-indo')?.slugChapter).toBe(
      'one-piece-chapter-1201',
    );
  });
});
