import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';

export type ThemeChoice = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

const STORAGE_KEY = 'sudoku.theme';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly doc = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly _choice = signal<ThemeChoice>('system');

  readonly choice = this._choice.asReadonly();
  readonly resolved = computed<ResolvedTheme>(() => {
    const c = this._choice();
    if (c !== 'system') return c;
    if (!isPlatformBrowser(this.platformId)) return 'light';
    return this.doc.defaultView?.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  });

  constructor() {
    if (!isPlatformBrowser(this.platformId)) return;
    const stored = this.readStored();
    if (stored !== null) this.set(stored);
  }

  set(choice: ThemeChoice): void {
    this._choice.set(choice);
    if (!isPlatformBrowser(this.platformId)) return;
    try {
      this.doc.defaultView?.localStorage.setItem(STORAGE_KEY, choice);
    } catch {
      /* ignore quota / unavailable storage */
    }
    const html = this.doc.documentElement;
    if (choice === 'system') html.removeAttribute('data-theme');
    else html.setAttribute('data-theme', choice);
  }

  toggle(): void {
    this.set(this.resolved() === 'dark' ? 'light' : 'dark');
  }

  private readStored(): ThemeChoice | null {
    try {
      const v = this.doc.defaultView?.localStorage.getItem(STORAGE_KEY);
      if (v === 'light' || v === 'dark' || v === 'system') return v;
    } catch {
      /* ignore */
    }
    return null;
  }
}
