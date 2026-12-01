import { Component, computed, inject } from '@angular/core';
import { DwellService } from '../../../core/dwell/dwell.service';
import { GazeEngineService } from '../../../core/gaze/gaze-engine.service';
import { SettingsService } from '../../../core/settings/settings.service';
import { SessionStateService } from '../../../core/state/session-state.service';

/**
 * High-visibility accessible gaze cursor overlay with live radial SVG dwell progress ring.
 * Conveys state with BOTH shape/label and colour (WCAG 2.2: never colour alone).
 */
@Component({
  selector: 'app-cursor-overlay',
  standalone: true,
  template: `
    @if (visible()) {
      <div
        class="pointer-events-none fixed left-0 top-0 z-50 select-none"
        [style.transform]="transformStyle()"
        aria-hidden="true"
      >
        <div
          class="relative -translate-x-1/2 -translate-y-1/2 flex items-center justify-center"
          [style.width.px]="cursorSize()"
          [style.height.px]="cursorSize()"
        >
          <!-- Outer ring + SVG radial dwell progress -->
          <svg
            class="h-full w-full -rotate-90 overflow-visible"
            [attr.viewBox]="'0 0 48 48'"
          >
            <!-- Background track circle -->
            <circle
              cx="24"
              cy="24"
              r="20"
              fill="rgba(48, 39, 124, 0.12)"
              [attr.stroke]="baseStrokeColor()"
              stroke-width="3.5"
              [attr.stroke-dasharray]="isPaused() || isSimulated() ? '5 4' : null"
            />
            <!-- Active radial dwell progress arc -->
            @if (dwellProgress() > 0 && isActive()) {
              <circle
                cx="24"
                cy="24"
                r="20"
                fill="rgba(17, 107, 73, 0.12)"
                stroke="#116B49"
                stroke-width="5"
                stroke-linecap="round"
                [attr.stroke-dasharray]="circumference"
                [attr.stroke-dashoffset]="dashOffset()"
              />
            }
          </svg>

          <!-- Center gaze dot -->
          <span
            class="absolute h-2.5 w-2.5 rounded-full"
            [class.bg-[#30277C]]="isActive() && dwellProgress() === 0"
            [class.bg-[#116B49]]="isActive() && dwellProgress() > 0"
            [class.bg-[#92400E]]="isPaused()"
            [class.bg-[#B91C1C]]="isLost()"
          ></span>

          <!-- Accessible state label badge -->
          @if (badgeText()) {
            <span
              class="absolute top-full mt-1 whitespace-nowrap rounded px-2 py-0.5 text-xs font-bold text-white shadow"
              [class.bg-[#30277C]]="isSimulated() && isActive()"
              [class.bg-[#92400E]]="isPaused()"
              [class.bg-[#B91C1C]]="isLost()"
            >
              {{ badgeText() }}
            </span>
          }
        </div>
      </div>
    }
  `,
})
export class CursorOverlayComponent {
  private readonly gazeEngine = inject(GazeEngineService);
  private readonly dwellService = inject(DwellService);
  private readonly settingsService = inject(SettingsService);
  private readonly sessionState = inject(SessionStateService);

  readonly circumference = 2 * Math.PI * 20;

  readonly isActive = this.sessionState.isTrackingActive;
  readonly isPaused = this.sessionState.isPaused;
  readonly isLost = this.sessionState.isTrackingLost;
  readonly isSimulated = computed(() => this.gazeEngine.telemetry().isSimulated);
  readonly dwellProgress = this.dwellService.progress;
  readonly cursorSize = computed(() => this.settingsService.settings().cursorSizePx);

  readonly visible = computed(() => {
    const s = this.sessionState.state();
    return s === 'ACTIVE_TRACKING' || s === 'PAUSED' || s === 'TRACKING_LOST';
  });

  readonly transformStyle = computed(() => {
    const pos = this.gazeEngine.smoothedCursor();
    return `translate3d(${pos.x}px, ${pos.y}px, 0)`;
  });

  readonly dashOffset = computed(() => this.circumference * (1 - this.dwellProgress()));

  readonly baseStrokeColor = computed(() => {
    if (this.isPaused()) return '#92400E';
    if (this.isLost()) return '#B91C1C';
    return '#30277C';
  });

  readonly badgeText = computed(() => {
    if (this.isPaused()) return 'PAUSED';
    if (this.isLost()) return 'TRACKING LOST';
    if (this.isSimulated()) return 'SIMULATED';
    return '';
  });
}
