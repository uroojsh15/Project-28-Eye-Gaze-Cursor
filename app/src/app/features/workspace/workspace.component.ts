import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CalibrationService } from '../../core/calibration/calibration.service';
import { DwellService } from '../../core/dwell/dwell.service';
import { GazeTargetDirective } from '../../core/dwell/gaze-target.directive';
import { SettingsService } from '../../core/settings/settings.service';
import { SessionStateService } from '../../core/state/session-state.service';

interface QuickTile {
  id: string;
  label: string;
  description: string;
  route?: string;
}

@Component({
  selector: 'app-workspace',
  standalone: true,
  imports: [RouterLink, GazeTargetDirective],
  template: `
    <section class="mx-auto max-w-6xl px-6 py-8">
      <header class="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p class="text-sm font-semibold uppercase tracking-wide text-[#30277C]">
            Screen 6 &middot; Main Cursor &amp; Dwell Workspace
          </p>
          <h1 class="mt-1 text-3xl font-bold text-[#1F2937]">Hands-Free Dwell Launcher</h1>
          <p class="mt-1 text-base text-[#4B5563]">
            Hold your gaze on any large tile for
            <strong>{{ settingsService.settings().dwellDurationMs }} ms</strong> to open a workspace
            or trigger a selection. Look away before the ring fills to cancel.
          </p>
        </div>

        <div class="flex flex-wrap gap-3">
          <a
            routerLink="/settings"
            appGazeTarget
            gazeTargetId="ws-tune-dwell"
            class="inline-flex min-h-[52px] items-center rounded-xl border-2 border-[#30277C] bg-white px-5 py-2 text-base font-semibold text-[#30277C] no-underline hover:bg-[#F5F4FA]"
          >
            All Settings ({{ settingsService.settings().dwellDurationMs }}ms)
          </a>
          <a
            routerLink="/calibration"
            appGazeTarget
            gazeTargetId="ws-recalibrate"
            class="inline-flex min-h-[52px] items-center rounded-xl bg-[#30277C] px-5 py-2 text-base font-semibold text-white no-underline hover:bg-[#241D61]"
          >
            {{ calibration.isCalibrated() ? 'Recalibrate' : 'Run 9-Point Calibration' }}
          </a>
        </div>
      </header>

      <!-- Iteration Fix ISS-03 & ISS-04: First-Time Quick Guide + 1-Dwell Speed Presets -->
      <div
        class="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
      >
        <p class="text-sm font-medium text-[#1F2937]">
          <strong class="text-[#30277C]">Quick Guide:</strong>
          1. Look at a tile &rarr; 2. Wait for the green ring &rarr; 3. Look away anytime to cancel
          (or press <strong>Space</strong> to pause).
        </p>

        <div class="flex flex-wrap items-center gap-2">
          <span class="text-xs font-bold uppercase tracking-wide text-[#4B5563]">Dwell Speed:</span>
          @for (preset of speedPresets; track preset.ms) {
            <button
              type="button"
              appGazeTarget
              [gazeTargetId]="'ws-speed-' + preset.ms"
              (click)="setQuickSpeed(preset.ms)"
              class="min-h-[48px] rounded-xl border-2 px-3.5 py-1.5 text-sm font-bold transition"
              [class.border-[#30277C]]="settingsService.settings().dwellDurationMs === preset.ms"
              [class.bg-[#30277C]]="settingsService.settings().dwellDurationMs === preset.ms"
              [class.text-white]="settingsService.settings().dwellDurationMs === preset.ms"
              [class.border-slate-300]="settingsService.settings().dwellDurationMs !== preset.ms"
              [class.bg-[#F5F4FA]]="settingsService.settings().dwellDurationMs !== preset.ms"
              [class.text-[#1F2937]]="settingsService.settings().dwellDurationMs !== preset.ms"
            >
              {{ preset.label }}
            </button>
          }
        </div>
      </div>

      <!-- Large Ergonomic Gaze Dwell Tiles -->
      <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        @for (tile of tiles; track tile.id) {
          <button
            type="button"
            appGazeTarget
            [gazeTargetId]="'tile-' + tile.id"
            (click)="selectTile(tile)"
            class="flex min-h-[148px] flex-col items-start justify-between rounded-2xl border-2 bg-white p-6 text-left shadow-sm transition hover:border-[#30277C]"
            [class.border-[#30277C]]="!!tile.route"
            [class.border-slate-300]="!tile.route"
          >
            <span class="text-xl font-bold text-[#1F2937]">{{ tile.label }}</span>
            <span class="mt-2 text-base text-[#4B5563]">{{ tile.description }}</span>
            <span class="mt-4 text-sm font-semibold text-[#30277C]">
              @if (tile.route) {
                Open Hands-Free Mode &rarr;
              } @else {
                Dwell Selections: {{ counts()[tile.id] ?? 0 }}
              }
            </span>
          </button>
        }
      </div>

      <!-- Recent Selection Log & Recovery Controls -->
      <div class="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="text-xl font-bold text-[#1F2937]">Dwell Test Selection Log</h2>
            <p class="text-sm text-[#4B5563]">
              Practice targets selected this session: <strong>{{ selectionLog().length }}</strong>
            </p>
          </div>
          <div class="flex gap-3">
            <button
              type="button"
              appGazeTarget
              gazeTargetId="ws-undo-btn"
              (click)="undoLast()"
              [disabled]="selectionLog().length === 0"
              class="min-h-[52px] rounded-xl border-2 border-slate-400 bg-white px-5 py-2 text-base font-semibold text-[#1F2937] hover:bg-slate-100 disabled:opacity-50"
            >
              Undo Last
            </button>
            <button
              type="button"
              appGazeTarget
              gazeTargetId="ws-clear-log"
              (click)="clearAll()"
              [disabled]="selectionLog().length === 0"
              class="min-h-[52px] rounded-xl border-2 border-[#B91C1C] bg-white px-5 py-2 text-base font-semibold text-[#B91C1C] hover:bg-[#FEF2F2] disabled:opacity-50"
            >
              Clear Log
            </button>
          </div>
        </div>

        @if (selectionLog().length === 0) {
          <p class="mt-4 text-base text-[#4B5563]">
            Dwell on any practice tile above—or open Browse, Keyboard, or Magnify directly.
          </p>
        } @else {
          <ul class="mt-4 flex flex-wrap gap-2" aria-live="polite">
            @for (entry of selectionLog(); track $index) {
              <li
                class="rounded-lg border border-[#116B49] bg-[#ECFDF5] px-3 py-1.5 text-sm font-semibold text-[#116B49]"
              >
                {{ entry }}
              </li>
            }
          </ul>
        }
      </div>
    </section>
  `,
})
export class WorkspaceComponent {
  private readonly router = inject(Router);
  readonly settingsService = inject(SettingsService);
  readonly calibration = inject(CalibrationService);
  readonly dwellService = inject(DwellService);
  readonly sessionState = inject(SessionStateService);

  readonly tiles: QuickTile[] = [
    {
      id: 'read',
      label: 'Web Reader & Scroll (UC-01)',
      description: 'Browse articles, bookmark pages, and scroll hands-free.',
      route: '/browse',
    },
    {
      id: 'type',
      label: 'On-Screen Keyboard (UC-02)',
      description: 'Type with large dwell keys, quick phrases, and speech output.',
      route: '/keyboard',
    },
    {
      id: 'magnify',
      label: 'Target Magnification (FR-13)',
      description: 'Expand dense compact toolbars into large comfortable targets.',
      route: '/magnify',
    },
    {
      id: 'slides',
      label: 'Presentation Slides (UC-03)',
      description: 'Advance, rewind, and overview presentation slides hands-free.',
      route: '/slides',
    },
    {
      id: 'learn',
      label: 'Learning Platform (UC-04)',
      description: 'Read HCI micro-lessons and answer quiz checks with gaze dwell.',
      route: '/learn',
    },
    {
      id: 'game',
      label: 'Simple Gaze Game (UC-05)',
      description: 'Practise gaze target accuracy across a 10-round challenge.',
      route: '/game',
    },
  ];

  readonly speedPresets = [
    { label: 'Fast (800ms)', ms: 800 },
    { label: 'Comfortable (1200ms)', ms: 1200 },
    { label: 'Relaxed (1600ms)', ms: 1600 },
  ];

  readonly counts = signal<Record<string, number>>({});
  readonly selectionLog = signal<string[]>([]);

  setQuickSpeed(ms: number): void {
    this.settingsService.update({ dwellDurationMs: ms });
  }

  selectTile(tile: QuickTile): void {
    if (tile.route) {
      void this.router.navigateByUrl(tile.route);
      return;
    }

    this.counts.update((curr) => ({
      ...curr,
      [tile.id]: (curr[tile.id] ?? 0) + 1,
    }));
    const timeStr = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    this.selectionLog.update((log) => [`${tile.label} @ ${timeStr}`, ...log].slice(0, 12));
  }

  undoLast(): void {
    this.selectionLog.update((log) => log.slice(1));
  }

  clearAll(): void {
    this.counts.set({});
    this.selectionLog.set([]);
  }
}
