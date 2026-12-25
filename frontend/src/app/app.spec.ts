import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { providePrimeNG } from 'primeng/config';

import { App } from './app';
import { LanguageService } from './core/i18n/language.service';

const ar = { app: { name: 'فارماكور', tagline: '', switchLanguage: 'English' }, server: { checking: '', up: 'الخادم متصل', down: 'الخادم غير متاح' } };
const en = { app: { name: 'PharmaCore', tagline: '', switchLanguage: 'العربية' }, server: { checking: '', up: 'Server connected', down: 'Server unavailable' } };

describe('App', () => {
  let http: HttpTestingController;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [
        App,
        TranslocoTestingModule.forRoot({
          langs: { ar, en },
          translocoConfig: { availableLangs: ['ar', 'en'], defaultLang: 'ar' },
          preloadLangs: true,
        }),
      ],
      providers: [provideHttpClient(), provideHttpClientTesting(), providePrimeNG()],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
    TestBed.inject(LanguageService).init();
  });

  it('opens in Arabic, right-to-left, by default', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    expect(document.documentElement.dir).toBe('rtl');
    expect((fixture.nativeElement as HTMLElement).querySelector('h1')?.textContent).toContain('فارماكور');
  });

  it('switches to English, left-to-right, and remembers it', async () => {
    const fixture = TestBed.createComponent(App);
    TestBed.inject(LanguageService).toggle();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(document.documentElement.dir).toBe('ltr');
    expect(localStorage.getItem('pharmacore.language')).toBe('en');
    expect((fixture.nativeElement as HTMLElement).querySelector('h1')?.textContent).toContain('PharmaCore');
  });

  it('shows the server as connected when health is UP', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    http.expectOne('/actuator/health').flush({ status: 'UP' });
    fixture.detectChanges();
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).querySelector('.server-status')?.textContent).toContain('الخادم متصل');
  });
});
