import { Injectable } from '@angular/core';

const STORAGE_KEY = 'wastegrab-theme';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly doc = typeof document !== 'undefined' ? document.documentElement : null;

  isDark(): boolean {
    try {
      return localStorage.getItem(STORAGE_KEY) === 'dark';
    } catch {
      return false;
    }
  }

  setDark(value: boolean): void {
    try {
      if (!this.doc) return;
      if (value) {
        this.doc.classList.add('dark');
        localStorage.setItem(STORAGE_KEY, 'dark');
      } else {
        this.doc.classList.remove('dark');
        localStorage.setItem(STORAGE_KEY, 'light');
      }
    } catch {
      // ignore
    }
  }

  toggle(): void {
    this.setDark(!this.isDark());
  }
}
