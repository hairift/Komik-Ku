import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { LayananKomikApi } from './komik-api.service';
import { LayananPembatasLaju } from './pembatas-laju.service';

describe('LayananKomikApi', () => {
  let layanan: LayananKomikApi;
  let httpPenguji: HttpTestingController;
  let pembatasLaju: LayananPembatasLaju;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    layanan = TestBed.inject(LayananKomikApi);
    httpPenguji = TestBed.inject(HttpTestingController);
    pembatasLaju = TestBed.inject(LayananPembatasLaju);
    pembatasLaju.aturUlangJejakUntukUji();
  });

  afterEach(() => {
    httpPenguji.verify();
  });

  it('harus mengekstrak slug komik secara bersih dari berbagai pola tautan API', () => {
    expect(layanan.ekstrakSlugKomik('https://komiku.org/manga/age-of-terror/')).toBe(
      'age-of-terror',
    );
    expect(layanan.ekstrakSlugKomik('/detail-komik/naruto/')).toBe('naruto');
    expect(layanan.ekstrakSlugKomik('/manga/komik-one-piece-indo/')).toBe(
      'komik-one-piece-indo',
    );
    expect(layanan.ekstrakSlugKomik('bleach')).toBe('bleach');
  });

  it('harus mengurutkan hasil pencarian sehingga judul persis berada di urutan pertama', async () => {
    const janjiCari = layanan.cariKomik('naruto');

    // Beri kesempatan antrean mikrotask pembatas laju mengirim permintaan HTTP.
    await new Promise((selesai) => setTimeout(selesai, 0));
    const req = httpPenguji.expectOne(
      'https://www.sankavollerei.web.id/comic/search?q=naruto',
    );
    expect(req.request.method).toBe('GET');

    req.flush({
      data: [
        {
          title: 'Naruto: Konoha Story',
          slug: 'naruto-konoha-story',
          thumbnail: 'https://contoh.jpg',
          description: 'Spin-off',
        },
        {
          title: 'Naruto',
          slug: 'naruto',
          thumbnail: 'https://naruto.jpg',
          description: 'Seri utama',
        },
      ],
    });

    const hasil = await janjiCari;
    expect(hasil.length).toBe(2);
    expect(hasil[0].slug).toBe('naruto');
    expect(hasil[0].judul).toBe('Naruto');
  });

  it('harus menggunakan cache memori untuk permintaan berulang tanpa memanggil HTTP lagi', async () => {
    const janjiPertama = layanan.ambilTerbaru();
    await new Promise((selesai) => setTimeout(selesai, 0));

    const req = httpPenguji.expectOne('https://www.sankavollerei.web.id/comic/terbaru');
    req.flush({
      comics: [
        {
          title: 'One Piece',
          link: '/manga/komik-one-piece-indo/',
          image: 'https://op.jpg',
          chapter: 'Chapter 1201',
        },
      ],
    });

    const hasilPertama = await janjiPertama;
    const hasilKedua = await layanan.ambilTerbaru();

    expect(hasilPertama[0].slug).toBe('komik-one-piece-indo');
    expect(hasilKedua.length).toBe(1);
    httpPenguji.expectNone('https://www.sankavollerei.web.id/comic/terbaru');
  });
});
