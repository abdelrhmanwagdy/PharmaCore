import { DOCUMENT } from '@angular/common';
import { Injectable, inject, signal } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';

export type AppLanguage = 'ar' | 'en';

export const DEFAULT_LANGUAGE: AppLanguage = 'ar';
export const AVAILABLE_LANGUAGES: AppLanguage[] = ['ar', 'en'];

const STORAGE_KEY = 'pharmacore.language';

/**
 * Owns the active UI language: switches Transloco, sets lang/dir on <html>
 * (Arabic is right-to-left) and remembers the choice on this device.
 */
@Injectable({ providedIn: 'root' })
export class LanguageService {
  private readonly transloco = inject(TranslocoService);
  private readonly document = inject(DOCUMENT);

  readonly current = signal<AppLanguage>(DEFAULT_LANGUAGE);

  /** Applies the saved language, or the default if none was saved. */
  init(): void {
    this.use(this.savedLanguage() ?? DEFAULT_LANGUAGE);
  }

  use(lang: AppLanguage): void {
    this.transloco.setActiveLang(lang);
    const html = this.document.documentElement;
    html.lang = lang;
    html.dir = lang === 'ar' ? 'rtl' : 'ltr';
    localStorage.setItem(STORAGE_KEY, lang);
    this.current.set(lang);
  }

  toggle(): void {
    this.use(this.current() === 'ar' ? 'en' : 'ar');
  }

  private savedLanguage(): AppLanguage | null {
    const saved = localStorage.getItem(STORAGE_KEY);
    return AVAILABLE_LANGUAGES.includes(saved as AppLanguage) ? (saved as AppLanguage) : null;
  }
}
