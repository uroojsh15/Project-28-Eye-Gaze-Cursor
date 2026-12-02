import { Component, HostListener, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { GazeTargetDirective } from './core/dwell/gaze-target.directive';
import { GazeEngineService } from './core/gaze/gaze-engine.service';
import { SessionStateService } from './core/state/session-state.service';
import { CursorOverlayComponent } from './shared/components/cursor-overlay/cursor-overlay.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, GazeTargetDirective, CursorOverlayComponent],
  template: `
    <!-- Persistent Simulation Disclosure Banner (cannot be hidden in Simulation Mode) -->
    @if (gazeEngine.telemetry().isSimulated && (sessionState.isTrackingActive() || sessionState.isPaused())) {
      <div
        role="status"
        aria-live="polite"
        class="sticky top-0 z-40 border-b-2 border-[#92400E] bg-[#FFFBEB] px-4 py-2 text-[#92400E]"
      >
        <div class="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 text-sm font-bold">
          <span>
            [SIMULATION MODE] Disclosed Mouse Proxy Active — This is NOT real webcam eye tracking.
          </span>
          <span class="font-medium">Wizard-of-Oz / Prototype Testing Only</span>
        </div>
      </div>
    }

    <!-- Accessible Top Navigation & Persistent Session Control Bar -->
    <header class="border-b border-slate-200 bg-white shadow-sm">
      <div class="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <a
          routerLink="/welcome"
          appGazeTarget
          gazeTargetId="nav-brand"
          class="flex min-h-[48px] items-center rounded-lg px-2 text-lg font-bold text-[#30277C] no-underline"
        >
          GazeCursor P28
        </a>

        <nav aria-label="Primary application screens" class="flex flex-wrap items-center gap-2">
          @for (item of navItems; track item.path) {
            <a
              [routerLink]="item.path"
              routerLinkActive
              #rla="routerLinkActive"
              [routerLinkActiveOptions]="{ exact: true }"
              [attr.aria-current]="rla.isActive ? 'page' : null"
              appGazeTarget
              [gazeTargetId]="'nav-' + item.id"
              class="inline-flex min-h-[48px] items-center rounded-xl border-2 px-4 py-2 text-sm font-semibold no-underline transition hover:border-[#30277C]"
              [class.bg-[#30277C]]="rla.isActive"
              [class.text-white]="rla.isActive"
              [class.border-[#30277C]]="rla.isActive"
              [class.bg-white]="!rla.isActive"
              [class.text-[#1F2937]]="!rla.isActive"
              [class.border-slate-300]="!rla.isActive"
            >
              {{ item.label }}
            </a>
          }
        </nav>

        <!-- Persistent Pause/Resume + Status Pill -->
        <div class="flex flex-wrap items-center gap-2">
          <button
            type="button"
            appGazeTarget
            gazeTargetId="global-pause-btn"
            (click)="sessionState.togglePause()"
            [disabled]="!canTogglePause()"
            class="min-h-[48px] rounded-xl border-2 px-4 py-2 text-sm font-bold transition disabled:opacity-50"
            [class.border-[#92400E]]="sessionState.isPaused()"
            [class.bg-[#FFFBEB]]="sessionState.isPaused()"
            [class.text-[#92400E]]="sessionState.isPaused()"
            [class.border-slate-400]="!sessionState.isPaused()"
            [class.bg-white]="!sessionState.isPaused()"
            [class.text-[#1F2937]]="!sessionState.isPaused()"
          >
            {{ sessionState.isPaused() ? 'Resume (Space)' : 'Pause (Space)' }}
          </button>

          <span
            role="status"
            aria-live="polite"
            class="inline-flex min-h-[40px] items-center rounded-lg border px-3 py-1 text-xs font-bold uppercase tracking-wide"
            [class.border-[#116B49]]="sessionState.isTrackingActive()"
            [class.bg-[#ECFDF5]]="sessionState.isTrackingActive()"
            [class.text-[#116B49]]="sessionState.isTrackingActive()"
            [class.border-[#92400E]]="sessionState.isPaused()"
            [class.bg-[#FFFBEB]]="sessionState.isPaused()"
            [class.text-[#92400E]]="sessionState.isPaused()"
            [class.border-[#B91C1C]]="sessionState.hasError() || sessionState.isTrackingLost()"
            [class.bg-[#FEF2F2]]="sessionState.hasError() || sessionState.isTrackingLost()"
            [class.text-[#B91C1C]]="sessionState.hasError() || sessionState.isTrackingLost()"
            [class.border-slate-300]="!sessionState.isTrackingActive() && !sessionState.isPaused() && !sessionState.hasError() && !sessionState.isTrackingLost()"
            [class.bg-[#F5F4FA]]="!sessionState.isTrackingActive() && !sessionState.isPaused() && !sessionState.hasError() && !sessionState.isTrackingLost()"
            [class.text-[#1F2937]]="!sessionState.isTrackingActive() && !sessionState.isPaused() && !sessionState.hasError() && !sessionState.isTrackingLost()"
          >
            {{ sessionState.state() }}
          </span>
        </div>
      </div>
    </header>

    <main>
      <router-outlet />
    </main>

    <app-cursor-overlay />
  `,
})
export class App {
  readonly sessionState = inject(SessionStateService);
  readonly gazeEngine = inject(GazeEngineService);

  readonly navItems = [
    { id: 'welcome', label: 'Welcome', path: '/welcome' },
    { id: 'setup', label: 'Setup', path: '/setup' },
    { id: 'calibration', label: 'Calibrate', path: '/calibration' },
    { id: 'workspace', label: 'Workspace', path: '/workspace' },
    { id: 'keyboard', label: 'Keyboard', path: '/keyboard' },
    { id: 'settings', label: 'Settings', path: '/settings' },
    { id: 'evaluate', label: 'Evaluate', path: '/evaluate' },
    { id: 'privacy', label: 'Privacy', path: '/privacy' },
  ];

  readonly canTogglePause = computed(() => {
    const s = this.sessionState.state();
    return s === 'ACTIVE_TRACKING' || s === 'PAUSED' || s === 'TRACKING_LOST';
  });

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (event.code === 'Space' && this.canTogglePause()) {
      const activeTag = (event.target as HTMLElement | null)?.tagName;
      if (activeTag !== 'BUTTON' && activeTag !== 'INPUT' && activeTag !== 'A') {
        event.preventDefault();
        this.sessionState.togglePause();
      }
    }
  }
}
