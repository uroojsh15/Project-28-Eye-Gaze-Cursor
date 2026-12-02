import { Injectable, signal } from '@angular/core';
import { SmoothingMode } from '../smoothing/smoothing.service';

export interface UserSettings {
  dwellDurationMs: number;
  dwellCooldownMs: number;
  smoothingMode: SmoothingMode;
  oneEuroMinCutoff: number;
  oneEuroBeta: number;
  mirrorX: boolean;
  cursorSizePx: number;
  magnificationFactor: number;
}

export const DEFAULT_SETTINGS: UserSettings = {
  // Updated from 900ms/650ms after n=7 usability evaluation (ISS-03: 57% reported 900ms felt "Too fast")
  dwellDurationMs: 1200,
  dwellCooldownMs: 800,
  smoothingMode: 'one-euro',
  oneEuroMinCutoff: 1.0,
  oneEuroBeta: 0.015,
  mirrorX: true,
  cursorSizePx: 42,
  magnificationFactor: 1.8,
};

const STORAGE_KEY = 'project28_gaze_settings_v1';

/**
 * Privacy-aware local settings persistence (FR-18, NFR-05).
 * Stores ONLY interaction preferences in browser localStorage; never stores video, images, or personal data.
 */
@Injectable({ providedIn: 'root' })
export class SettingsService {
  private readonly _settings = signal<UserSettings>(this.loadFromStorage());
  readonly settings = this._settings.asReadonly();

  update(partial: Partial<UserSettings>): void {
    const next: UserSettings = {
      ...this._settings(),
      ...partial,
    };

    // Enforce safe ergonomic bounds
    next.dwellDurationMs = Math.min(2500, Math.max(350, Math.round(next.dwellDurationMs)));
    next.dwellCooldownMs = Math.min(2000, Math.max(250, Math.round(next.dwellCooldownMs)));
    next.cursorSizePx = Math.min(72, Math.max(28, Math.round(next.cursorSizePx)));
    next.magnificationFactor = Math.min(3.0, Math.max(1.2, Number(next.magnificationFactor.toFixed(1))));

    this._settings.set(next);
    this.saveToStorage(next);
  }

  resetToDefaults(): void {
    this._settings.set({ ...DEFAULT_SETTINGS });
    this.clearStorage();
  }

  clearStorage(): void {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Ignore storage restrictions (e.g. strict private browsing)
    }
  }

  private loadFromStorage(): UserSettings {
    try {
      if (typeof localStorage === 'undefined') {
        return { ...DEFAULT_SETTINGS };
      }
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return { ...DEFAULT_SETTINGS };
      }
      const parsed = JSON.parse(raw) as Partial<UserSettings>;
      return { ...DEFAULT_SETTINGS, ...parsed };
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  }

  private saveToStorage(settings: UserSettings): void {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      }
    } catch {
      // Ignore storage quota/permission errors
    }
  }
}
