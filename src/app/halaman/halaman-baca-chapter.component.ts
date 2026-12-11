import { Component, HostListener, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { LayananKomikApi } from '../inti/layanan/komik-api.service';
import { LayananPustakaLokal } from '../inti/layanan/pustaka-lokal.service';
import {
  BabKomik,
  DataBacaChapter,
  LebarPembaca,
  ModeBaca,
  StatusData,
} from '../inti/model/komik.model';
import { StatusTampilanComponent } from '../komponen/status-tampilan.component';

/**
 * Halaman pembaca manga bebas distraksi dengan dukungan mode gulir vertikal,
 * mode halaman tunggal, pengaturan lebar baca, lompat chapter, dan pintasan keyboard.
 */
@Component({
  selector: 'app-halaman-baca-chapter',
  standalone: true,
  imports: [RouterLink, StatusTampilanComponent],
  template: `
    <div class="pembaca-bungkus">
      <!-- Bilah kontrol atas pembaca -->
      <div class="bilah-kontrol-pembaca">
        <div class="wadah isi-kontrol-pembaca">
          <div class="kelompok-kembali">
            @if (slugKomikInduk()) {
              <a [routerLink]="['/komik', slugKomikInduk()]" class="tombol-sekunder tombol-ringkas">
                Daftar Bab
              </a>
            } @else {
              <a routerLink="/jelajah" class="tombol-sekunder tombol-ringkas">
                Jelajah
              </a>
            }
            <h1 class="judul-chapter-aktif">
              {{ dataChapter()?.judulChapter || 'Memuat Chapter...' }}
            </h1>
          </div>

          <div class="kelompok-pengaturan">
            <button
              type="button"
              class="tombol-sekunder tombol-ringkas"
              (click)="aturModeBaca(pengaturan().modeBaca === 'vertikal' ? 'halaman' : 'vertikal')"
              [attr.aria-pressed]="pengaturan().modeBaca === 'halaman'"
            >
              Mode: {{ pengaturan().modeBaca === 'vertikal' ? 'Gulir Vertikal' : 'Halaman Tunggal' }}
            </button>

            <button
              type="button"
              class="tombol-sekunder tombol-ringkas"
              (click)="gantiLebarPembaca()"
            >
              Lebar: {{ labelLebar(pengaturan().lebarPembaca) }}
            </button>

            <button
              type="button"
              class="tombol-sekunder tombol-ringkas"
              (click)="bukaModalChapter()"
              [disabled]="!slugKomikInduk()"
            >
              Pilih Bab
            </button>
          </div>
        </div>
      </div>

      <div class="wadah area-baca">
        @if (statusData() === 'siap' && dataChapter(); as chapter) {
          <!-- Navigasi chapter atas -->
          <nav class="nav-antar-chapter" aria-label="Navigasi chapter atas">
            <button
              type="button"
              class="tombol-sekunder"
              [disabled]="!chapter.navigasi.chapterSebelumnya"
              (click)="pindahChapter(chapter.navigasi.chapterSebelumnya)"
            >
              Bab Sebelumnya
            </button>

            <span class="penghitung-halaman angka-sejajar">
              @if (pengaturan().modeBaca === 'halaman') {
                Halaman {{ halamanAktif() + 1 }} / {{ chapter.daftarGambar.length }}
              } @else {
                Total {{ chapter.daftarGambar.length }} halaman
              }
            </span>

            <button
              type="button"
              class="tombol-utama"
              [disabled]="!chapter.navigasi.chapterBerikutnya"
              (click)="pindahChapter(chapter.navigasi.chapterBerikutnya)"
            >
              Bab Berikutnya
            </button>
          </nav>

          @if (pengaturan().modeBaca === 'vertikal') {
            <div
              class="kanvas-vertikal"
              [class.lebar-ramping]="pengaturan().lebarPembaca === 'ramping'"
              [class.lebar-standar]="pengaturan().lebarPembaca === 'standar'"
              [class.lebar-penuh]="pengaturan().lebarPembaca === 'penuh'"
            >
              @for (urlGambar of chapter.daftarGambar; track urlGambar; let indeks = $index) {
                <figure class="bingkai-halaman">
                  @if (!halamanGagal().has(indeks)) {
                    <img
                      [src]="urlGambar"
                      [alt]="chapter.judulChapter + ' halaman ' + (indeks + 1)"
                      [attr.loading]="indeks < 2 ? null : 'lazy'"
                      [attr.fetchpriority]="indeks === 0 ? 'high' : null"
                      referrerpolicy="no-referrer"
                      (error)="tandaiGambarGagal(indeks)"
                      class="gambar-halaman"
                    />
                  } @else {
                    <div class="kotak-gambar-gagal">
                      <p>Halaman {{ indeks + 1 }} gagal dimuat dari server gambar.</p>
                      <button
                        type="button"
                        class="tombol-sekunder"
                        (click)="muatUlangGambar(indeks)"
                      >
                        Coba Muat Ulang Halaman {{ indeks + 1 }}
                      </button>
                    </div>
                  }
                </figure>
              }
            </div>
          } @else {
            <div
              class="kanvas-tunggal"
              [class.lebar-ramping]="pengaturan().lebarPembaca === 'ramping'"
              [class.lebar-standar]="pengaturan().lebarPembaca === 'standar'"
              [class.lebar-penuh]="pengaturan().lebarPembaca === 'penuh'"
            >
              @if (gambarHalamanAktif(); as urlAktif) {
                <figure class="bingkai-halaman-tunggal">
                  @if (!halamanGagal().has(halamanAktif())) {
                    <img
                      [src]="urlAktif"
                      [alt]="chapter.judulChapter + ' halaman ' + (halamanAktif() + 1)"
                      fetchpriority="high"
                      referrerpolicy="no-referrer"
                      (error)="tandaiGambarGagal(halamanAktif())"
                      class="gambar-halaman"
                    />
                  } @else {
                    <div class="kotak-gambar-gagal">
                      <p>Halaman {{ halamanAktif() + 1 }} gagal dimuat.</p>
                      <button
                        type="button"
                        class="tombol-sekunder"
                        (click)="muatUlangGambar(halamanAktif())"
                      >
                        Muat Ulang Halaman
                      </button>
                    </div>
                  }
                </figure>
              }

              <div class="kontrol-halaman-tunggal">
                <button
                  type="button"
                  class="tombol-sekunder"
                  [disabled]="halamanAktif() <= 0"
                  (click)="halamanSebelumnya()"
                >
                  Halaman Sebelumnya
                </button>
                <span class="indikator-tunggal angka-sejajar">
                  {{ halamanAktif() + 1 }} / {{ chapter.daftarGambar.length }}
                </span>
                <button
                  type="button"
                  class="tombol-utama"
                  [disabled]="halamanAktif() >= chapter.daftarGambar.length - 1"
                  (click)="halamanBerikutnya()"
                >
                  Halaman Berikutnya
                </button>
              </div>
              <p class="petunjuk-keyboard">
                Pintasan keyboard: Panah Kiri/Kanan untuk pindah halaman, huruf M untuk ganti mode baca.
              </p>
            </div>
          }

          <!-- Navigasi chapter bawah -->
          <nav class="nav-antar-chapter nav-bawah" aria-label="Navigasi chapter bawah">
            <button
              type="button"
              class="tombol-sekunder"
              [disabled]="!chapter.navigasi.chapterSebelumnya"
              (click)="pindahChapter(chapter.navigasi.chapterSebelumnya)"
            >
              Bab Sebelumnya
            </button>

            @if (slugKomikInduk()) {
              <a [routerLink]="['/komik', slugKomikInduk()]" class="tombol-sekunder">
                Semua Bab
              </a>
            }

            <button
              type="button"
              class="tombol-utama"
              [disabled]="!chapter.navigasi.chapterBerikutnya"
              (click)="pindahChapter(chapter.navigasi.chapterBerikutnya)"
            >
              Bab Berikutnya
            </button>
          </nav>
        } @else {
          <app-status-tampilan
            [status]="statusData()"
            pesanMemuat="Mengambil halaman komik untuk chapter ini..."
            judulKosong="Halaman Chapter Tidak Tersedia"
            pesanKosong="Belum ada gambar halaman yang dapat ditampilkan untuk chapter ini."
            (cobaUlang)="muatChapter()"
          />
        }
      </div>

      <!-- Dialog pilih chapter -->
      @if (modalChapterTerbuka()) {
        <div
          class="lapis-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="judul-modal-bab"
          (click)="modalChapterTerbuka.set(false)"
        >
          <div class="kotak-modal" (click)="$event.stopPropagation()">
            <div class="kepala-modal">
              <h2 id="judul-modal-bab" class="judul-modal">Pilih Bab</h2>
              <button
                type="button"
                class="tombol-sekunder tombol-ringkas"
                (click)="modalChapterTerbuka.set(false)"
                aria-label="Tutup daftar bab"
              >
                Tutup
              </button>
            </div>

            <div class="isi-modal">
              @if (daftarBabInduk().length > 0) {
                <ul class="daftar-bab-modal">
                  @for (bab of daftarBabInduk(); track bab.slugChapter) {
                    <li>
                      <button
                        type="button"
                        class="item-bab-modal"
                        [class.aktif]="bab.slugChapter === slugChapterSaatIni()"
                        (click)="pilihBabDariModal(bab.slugChapter)"
                      >
                        <span class="angka-sejajar">{{ bab.judulChapter }}</span>
                        <span class="tanggal-modal angka-sejajar">{{ bab.tanggalRilis }}</span>
                      </button>
                    </li>
                  }
                </ul>
              } @else {
                <p class="teks-memuat-modal">Memuat daftar bab komik...</p>
              }
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [
    `
      .pembaca-bungkus {
        min-height: 75vh;
      }

      .bilah-kontrol-pembaca {
        background: var(--latar-sekunder);
        border-bottom: 1.5px solid var(--garis-tinta);
        padding-block: 0.7rem;
      }

      .isi-kontrol-pembaca {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 0.75rem;
      }

      .kelompok-kembali {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        min-width: 0;
      }

      .judul-chapter-aktif {
        margin: 0;
        font-size: clamp(0.95rem, 1.8vw, 1.2rem);
        font-weight: 800;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .kelompok-pengaturan {
        display: flex;
        flex-wrap: wrap;
        gap: 0.45rem;
      }

      .tombol-ringkas {
        min-height: 44px;
        padding: 0.4rem 0.8rem;
        font-size: 0.85rem;
      }

      .area-baca {
        padding-top: 1.25rem;
      }

      .nav-antar-chapter {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 0.75rem;
        margin-bottom: 1.25rem;
      }

      .nav-bawah {
        margin-top: 1.75rem;
        padding-top: 1.25rem;
        border-top: 2px solid var(--garis-tinta);
      }

      .penghitung-halaman {
        font-size: 0.9rem;
        font-weight: 700;
        color: var(--tinta-sekunder);
      }

      .kanvas-vertikal,
      .kanvas-tunggal {
        margin-inline: auto;
      }

      .lebar-ramping {
        max-width: 680px;
      }

      .lebar-standar {
        max-width: 880px;
      }

      .lebar-penuh {
        max-width: 100%;
      }

      .kanvas-vertikal {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
        background: #0d0c0c;
        border: 2px solid var(--garis-tinta);
      }

      .bingkai-halaman,
      .bingkai-halaman-tunggal {
        margin: 0;
        width: 100%;
      }

      .bingkai-halaman-tunggal {
        background: #0d0c0c;
        border: 2px solid var(--garis-tinta);
      }

      .gambar-halaman {
        width: 100%;
        height: auto;
        margin-inline: auto;
      }

      .kotak-gambar-gagal {
        padding: 2rem 1rem;
        background: var(--latar-kartu);
        color: var(--tinta-utama);
        text-align: center;
        border: 1.5px solid var(--garis-halus);
      }

      .kontrol-halaman-tunggal {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: center;
        gap: 0.85rem;
        margin-top: 1rem;
      }

      .indikator-tunggal {
        font-weight: 800;
      }

      .petunjuk-keyboard {
        margin-top: 0.75rem;
        text-align: center;
        font-size: 0.85rem;
        color: var(--tinta-sekunder);
      }

      .lapis-modal {
        position: fixed;
        inset: 0;
        z-index: 60;
        display: grid;
        place-items: center;
        padding: 1rem;
        background: rgba(18, 17, 16, 0.72);
      }

      .kotak-modal {
        width: min(520px, 100%);
        max-height: 80vh;
        display: flex;
        flex-direction: column;
        background: var(--latar-utama);
        border: 2px solid var(--garis-tinta);
        border-radius: 4px;
        box-shadow: 6px 6px 0 var(--bayangan-cetak);
      }

      .kepala-modal {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0.9rem 1rem;
        border-bottom: 1.5px solid var(--garis-tinta);
      }

      .judul-modal {
        margin: 0;
        font-size: 1.1rem;
        font-weight: 800;
      }

      .isi-modal {
        overflow-y: auto;
        padding: 0.85rem 1rem;
      }

      .daftar-bab-modal {
        list-style: none;
        padding: 0;
        margin: 0;
        display: grid;
        gap: 0.45rem;
      }

      .item-bab-modal {
        width: 100%;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.75rem;
        min-height: 44px;
        padding: 0.55rem 0.8rem;
        background: var(--latar-kartu);
        color: var(--tinta-utama);
        border: 1.5px solid var(--garis-tinta);
        border-radius: 4px;
        font-family: inherit;
        font-weight: 700;
        text-align: left;
      }

      .item-bab-modal.aktif {
        background: var(--aksen);
        color: var(--teks-atas-aksen);
      }

      .tanggal-modal {
        font-size: 0.8rem;
        font-weight: 500;
        opacity: 0.85;
      }

      .teks-memuat-modal {
        margin: 0;
        padding: 1rem 0;
        text-align: center;
        color: var(--tinta-sekunder);
      }
    `,
  ],
})
export class HalamanBacaChapterComponent implements OnInit, OnDestroy {
  private readonly komikApi = inject(LayananKomikApi);
  private readonly pustakaLokal = inject(LayananPustakaLokal);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly dataChapter = signal<DataBacaChapter | null>(null);
  readonly statusData = signal<StatusData>('memuat');
  readonly slugChapterSaatIni = signal('');
  readonly halamanAktif = signal(0);
  readonly halamanGagal = signal<Set<number>>(new Set());
  readonly modalChapterTerbuka = signal(false);
  readonly daftarBabInduk = signal<BabKomik[]>([]);

  readonly pengaturan = this.pustakaLokal.pengaturanPembaca;

  private infoNavState: { judulKomik?: string; sampulKomik?: string; slugKomik?: string } = {};
  private langganan = new Subscription();

  readonly slugKomikInduk = computed(() => {
    return this.dataChapter()?.navigasi.slugKomikInduk || this.infoNavState.slugKomik || null;
  });

  readonly gambarHalamanAktif = computed(() => {
    const daftar = this.dataChapter()?.daftarGambar ?? [];
    return daftar[this.halamanAktif()] ?? null;
  });

  ngOnInit(): void {
    const navState = history.state as Record<string, string> | undefined;
    if (navState) {
      this.infoNavState = {
        judulKomik: navState['judulKomik'],
        sampulKomik: navState['sampulKomik'],
        slugKomik: navState['slugKomik'],
      };
    }

    this.langganan.add(
      this.route.paramMap.subscribe((params) => {
        const slug = params.get('chapterSlug') ?? '';
        this.slugChapterSaatIni.set(slug);
        this.halamanAktif.set(0);
        this.halamanGagal.set(new Set());
        this.muatChapter();
      }),
    );
  }

  ngOnDestroy(): void {
    this.langganan.unsubscribe();
  }

  async muatChapter(): Promise<void> {
    const slug = this.slugChapterSaatIni();
    if (!slug) {
      this.statusData.set('kosong');
      return;
    }

    this.statusData.set('memuat');
    try {
      const hasil = await this.komikApi.ambilChapter(slug);
      this.dataChapter.set(hasil);
      this.statusData.set(hasil.daftarGambar.length > 0 ? 'siap' : 'kosong');

      if (hasil.daftarGambar.length > 0) {
        this.catatProgres(hasil, 1);
      }
    } catch {
      this.statusData.set('galat');
    }
  }

  aturModeBaca(mode: ModeBaca): void {
    this.pustakaLokal.simpanPengaturanPembaca({ modeBaca: mode });
  }

  gantiLebarPembaca(): void {
    const urutan: LebarPembaca[] = ['ramping', 'standar', 'penuh'];
    const sekarang = this.pengaturan().lebarPembaca;
    const berikutnya = urutan[(urutan.indexOf(sekarang) + 1) % urutan.length];
    this.pustakaLokal.simpanPengaturanPembaca({ lebarPembaca: berikutnya });
  }

  labelLebar(lebar: LebarPembaca): string {
    switch (lebar) {
      case 'ramping':
        return 'Ramping';
      case 'standar':
        return 'Standar';
      case 'penuh':
        return 'Penuh';
    }
  }

  pindahChapter(slugTujuan: string | null): void {
    if (!slugTujuan) {
      return;
    }
    this.router.navigate(['/baca', slugTujuan], { state: this.infoNavState });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  halamanSebelumnya(): void {
    if (this.halamanAktif() <= 0) {
      return;
    }
    const baru = this.halamanAktif() - 1;
    this.halamanAktif.set(baru);
    const chapter = this.dataChapter();
    if (chapter) {
      this.catatProgres(chapter, baru + 1);
    }
    window.scrollTo({ top: 0 });
  }

  halamanBerikutnya(): void {
    const chapter = this.dataChapter();
    if (!chapter || this.halamanAktif() >= chapter.daftarGambar.length - 1) {
      return;
    }
    const baru = this.halamanAktif() + 1;
    this.halamanAktif.set(baru);
    this.catatProgres(chapter, baru + 1);
    window.scrollTo({ top: 0 });
  }

  tandaiGambarGagal(indeks: number): void {
    this.halamanGagal.update((setLama) => {
      const salinan = new Set(setLama);
      salinan.add(indeks);
      return salinan;
    });
  }

  muatUlangGambar(indeks: number): void {
    this.halamanGagal.update((setLama) => {
      const salinan = new Set(setLama);
      salinan.delete(indeks);
      return salinan;
    });
  }

  async bukaModalChapter(): Promise<void> {
    this.modalChapterTerbuka.set(true);
    const slugInduk = this.slugKomikInduk();
    if (!slugInduk || this.daftarBabInduk().length > 0) {
      return;
    }
    try {
      const detail = await this.komikApi.ambilDetailKomik(slugInduk);
      this.daftarBabInduk.set(detail.daftarChapter);
    } catch {
      // Biarkan daftar kosong jika gagal mengambil detail induk.
    }
  }

  pilihBabDariModal(slugChapter: string): void {
    this.modalChapterTerbuka.set(false);
    this.pindahChapter(slugChapter);
  }

  @HostListener('document:keydown', ['$event'])
  tanganiPintasanKeyboard(acara: KeyboardEvent): void {
    if (acara.key === 'Escape' && this.modalChapterTerbuka()) {
      this.modalChapterTerbuka.set(false);
      return;
    }

    const target = acara.target as HTMLElement | null;
    if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) {
      return;
    }

    if (acara.key.toLowerCase() === 'm') {
      this.aturModeBaca(this.pengaturan().modeBaca === 'vertikal' ? 'halaman' : 'vertikal');
      return;
    }

    if (this.pengaturan().modeBaca === 'halaman') {
      if (acara.key === 'ArrowRight') {
        this.halamanBerikutnya();
      } else if (acara.key === 'ArrowLeft') {
        this.halamanSebelumnya();
      }
    }
  }

  private async catatProgres(chapter: DataBacaChapter, halaman: number): Promise<void> {
    const slugKomik = chapter.navigasi.slugKomikInduk || this.infoNavState.slugKomik;
    if (!slugKomik) {
      return;
    }

    let judulKomik = this.infoNavState.judulKomik;
    let sampulKomik = this.infoNavState.sampulKomik;

    if (!judulKomik || !sampulKomik) {
      try {
        const detail = await this.komikApi.ambilDetailKomik(slugKomik);
        judulKomik = detail.judul;
        sampulKomik = detail.sampul;
        this.infoNavState = {
          slugKomik,
          judulKomik,
          sampulKomik,
        };
      } catch {
        judulKomik = this.komikApi.formatJudulChapterDariSlug(slugKomik);
        sampulKomik = '';
      }
    }

    this.pustakaLokal.catatRiwayatBaca({
      slugKomik,
      judulKomik: judulKomik ?? slugKomik,
      sampulKomik: sampulKomik ?? '',
      slugChapter: chapter.slugChapter,
      judulChapter: chapter.judulChapter,
      halamanTerakhir: halaman,
      totalHalaman: chapter.daftarGambar.length,
    });
  }
}
