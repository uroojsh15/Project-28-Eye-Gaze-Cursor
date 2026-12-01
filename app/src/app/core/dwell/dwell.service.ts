import { Injectable, computed, inject, signal } from '@angular/core';
import { SettingsService } from '../settings/settings.service';
import { SessionStateService } from '../state/session-state.service';

export interface DwellSelectionEvent {
  targetId: string;
  label: string;
  timestamp: number;
}

/**
 * Dwell-based target selection engine (FR-08, FR-09, FR-10, FR-11).
 * - Tracks gaze fixation duration on any registered [appGazeTarget] element.
 * - Exposes reactive progress [0..1] for radial cursor ring and target feedback.
 * - Cancels cleanly when gaze exits before completion.
 * - Suppresses clicks when paused, tracking lost, or during post-click cooldown.
 */
@Injectable({ providedIn: 'root' })
export class DwellService {
  private readonly settingsService = inject(SettingsService);
  private readonly sessionState = inject(SessionStateService);

  private activeElement: HTMLElement | null = null;
  private activeTargetId: string | null = null;
  private dwellStartMs: number | null = null;
  private cooldownUntilMs = 0;

  readonly hoveredTargetId = signal<string | null>(null);
  readonly progress = signal<number>(0); // 0..1
  readonly lastSelection = signal<DwellSelectionEvent | null>(null);
  readonly isDwelling = computed(() => this.hoveredTargetId() !== null && this.progress() > 0);

  /**
   * Evaluates current gaze point against DOM targets on every frame.
   */
  processGazePoint(x: number, y: number, nowMs: number): boolean {
    if (!this.sessionState.isTrackingActive()) {
      this.cancelDwell();
      return false;
    }

    if (typeof document === 'undefined' || typeof document.elementFromPoint !== 'function') {
      return false;
    }

    const hitEl = document.elementFromPoint(x, y);
    const targetEl = this.findGazeTarget(hitEl);
    return this.updateTarget(targetEl, nowMs);
  }

  /**
   * Core pure state update — separated from elementFromPoint for deterministic unit testing.
   */
  updateTarget(targetEl: HTMLElement | null, nowMs: number): boolean {
    if (!this.sessionState.isTrackingActive()) {
      this.cancelDwell();
      return false;
    }

    if (!targetEl || this.isTargetDisabled(targetEl)) {
      this.cancelDwell();
      return false;
    }

    const targetId = targetEl.getAttribute('data-gaze-target-id') || targetEl.id || 'gaze-target';

    // Reset if gaze moved to a different target
    if (this.activeElement !== targetEl) {
      this.clearHighlight(this.activeElement);
      this.activeElement = targetEl;
      this.activeTargetId = targetId;
      this.dwellStartMs = nowMs;
      this.hoveredTargetId.set(targetId);
      this.progress.set(0.01);
      this.applyHighlight(targetEl);
      return false;
    }

    // Hold during post-selection cooldown so eyes resting on button don't spam clicks
    if (nowMs < this.cooldownUntilMs) {
      this.progress.set(0);
      return false;
    }

    if (this.dwellStartMs === null) {
      this.dwellStartMs = nowMs;
    }

    const dwellDuration = this.settingsService.settings().dwellDurationMs;
    const elapsed = nowMs - this.dwellStartMs;
    const ratio = Math.min(1, Math.max(0, elapsed / Math.max(1, dwellDuration)));
    this.progress.set(ratio);

    if (ratio >= 1) {
      const label =
        targetEl.getAttribute('aria-label') || targetEl.textContent?.trim() || targetId;
      this.triggerSelection(targetEl, targetId, label, nowMs);
      return true;
    }

    return false;
  }

  cancelDwell(): void {
    this.clearHighlight(this.activeElement);
    this.activeElement = null;
    this.activeTargetId = null;
    this.dwellStartMs = null;
    if (this.hoveredTargetId() !== null) {
      this.hoveredTargetId.set(null);
    }
    if (this.progress() !== 0) {
      this.progress.set(0);
    }
  }

  private triggerSelection(
    el: HTMLElement,
    targetId: string,
    label: string,
    nowMs: number,
  ): void {
    const cooldown = this.settingsService.settings().dwellCooldownMs;
    this.cooldownUntilMs = nowMs + cooldown;
    this.dwellStartMs = nowMs + cooldown;
    this.progress.set(0);

    el.setAttribute('data-gaze-selected', 'true');
    setTimeout(() => el.removeAttribute('data-gaze-selected'), 320);

    this.lastSelection.set({
      targetId,
      label,
      timestamp: Date.now(),
    });

    el.click();
  }

  private findGazeTarget(node: Element | null): HTMLElement | null {
    if (!node) return null;
    return node.closest('[data-gaze-target="true"]') as HTMLElement | null;
  }

  private isTargetDisabled(el: HTMLElement): boolean {
    if ((el as HTMLButtonElement).disabled) return true;
    return el.getAttribute('aria-disabled') === 'true';
  }

  private applyHighlight(el: HTMLElement | null): void {
    el?.setAttribute('data-gaze-hover', 'true');
  }

  private clearHighlight(el: HTMLElement | null): void {
    el?.removeAttribute('data-gaze-hover');
  }
}
