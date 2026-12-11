import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AppComponent } from './app.component';
import { ruteAplikasi } from './app.routes';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [
        provideRouter(ruteAplikasi),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();
  });

  it('harus berhasil membuat komponen utama aplikasi', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('harus menampilkan bilah navigasi dan area konten utama', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const elemen = fixture.nativeElement as HTMLElement;
    expect(elemen.querySelector('header')).toBeTruthy();
    expect(elemen.querySelector('main#konten-utama')).toBeTruthy();
    expect(elemen.querySelector('footer')).toBeTruthy();
  });
});
