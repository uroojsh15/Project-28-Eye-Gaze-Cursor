import { Injectable, computed, inject, signal } from '@angular/core';
import { SettingsService } from '../settings/settings.service';

export interface MagnifiedActionItem {
  id: string;
  label: string;
  group: string;
  description: string;
}

/**
 * Manages target enlargement / magnification state (FR-13).
 * Allows users with gaze jitter to expand dense control clusters into large, comfortable targets.
 */
@Injectable({ providedIn: 'root' })
export class MagnificationService {
  private readonly settingsService = inject(SettingsService);

  readonly isEnabled = signal<boolean>(true);
  readonly activeGroupId = signal<string | null>(null);
  readonly zoomFactor = computed(() => this.settingsService.settings().magnificationFactor);

  toggleEnabled(): void {
    const next = !this.isEnabled();
    this.isEnabled.set(next);
    if (!next) {
      this.activeGroupId.set(null);
    }
  }

  setZoomFactor(factor: number): void {
    const clamped = Math.min(2.6, Math.max(1.2, Math.round(factor * 10) / 10));
    this.settingsService.update({ magnificationFactor: clamped });
  }

  openGroup(groupId: string): void {
    this.activeGroupId.set(groupId);
  }

  closeGroup(): void {
    this.activeGroupId.set(null);
  }
}
