import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CalibrationService } from '../../core/calibration/calibration.service';
import { DwellService } from '../../core/dwell/dwell.service';
import { GazeTargetDirective } from '../../core/dwell/gaze-target.directive';
import { SettingsService } from '../../core/settings/settings.service';
import { SessionStateService } from '../../core/state/session-state.service';

interface QuickTile {
  id: string;
  label: string;
  description: string;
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
          <h1 class="mt-1 text-3xl font-bold text-[#1F2937]">Hands-Free Dwell Selection</h1>
          <p class="mt-1 text-base text-[#4B5563]">
            Hold your gaze on any tile for
            <strong>{{ settingsService.settings().dwellDurationMs }} ms</strong> to select it.
            Look away before the ring fills to cancel.
          </p>
        </div>

        <div class="flex flex-wrap gap-3">
          <a
            routerLink="/settings"
            appGazeTarget
            gazeTargetId="ws-tune-dwell"
            class="inline-flex min-h-[52px] items-center rounded-xl border-2 border-[#30277C] bg-white px-5 py-2 text-base font-semibold text-[#30277C] no-underline hover:bg-[#F5F4FA]"
          >
            Adjust Dwell ({{ settingsService.settings().dwellDurationMs }}ms)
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

      <!-- Large Ergonomic Gaze Dwell Tiles -->
      <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        @for (tile of tiles; track tile.id) {
          <button
            type="button"
            appGazeTarget
            [gazeTargetId]="'tile-' + tile.id"
            (click)="selectTile(tile)"
            class="flex min-h-[140px] flex-col items-start justify-between rounded-2xl border-2 border-slate-300 bg-white p-6 text-left shadow-sm transition hover:border-[#30277C]"
          >
            <span class="text-xl font-bold text-[#1F2937]">{{ tile.label }}</span>
            <span class="mt-2 text-base text-[#4B5563]">{{ tile.description }}</span>
            <span class="mt-4 text-sm font-semibold text-[#30277C]">
              Selections: {{ counts()[tile.id] ?? 0 }}
            </span>
          </button>
        }
      </div>

      <!-- Recent Selection Log & Recovery Controls -->
      <div class="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="text-xl font-bold text-[#1F2937]">Selection Confirmation Log</h2>
            <p class="text-sm text-[#4B5563]">
              Total hands-free selections this session: <strong>{{ selectionLog().length }}</strong>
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
            No tiles selected yet. Look steadily at a tile above (or start Camera / Simulation Mode
            first).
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
  readonly settingsService = inject(SettingsService);
  readonly calibration = inject(CalibrationService);
  readonly dwellService = inject(DwellService);
  readonly sessionState = inject(SessionStateService);

  readonly tiles: QuickTile[] = [
    {
      id: 'read',
      label: 'Read Article (UC-01)',
      description: 'Test large-target selection for web browsing tasks.',
    },
    {
      id: 'type',
      label: 'Compose Note (UC-02)',
      description: 'On-screen keyboard module coming next in Sprint 4.',
    },
    {
      id: 'slides',
      label: 'Next Slide (UC-03)',
      description: 'Presentation slide control preview target.',
    },
    {
      id: 'learn',
      label: 'Learning Quiz (UC-04)',
      description: 'Hands-free course quiz answer target.',
    },
    {
      id: 'game',
      label: 'Gaze Mini-Game (UC-05)',
      description: 'Target-hit practice tile.',
    },
    {
      id: 'magnify',
      label: 'Magnify Area',
      description: 'Target magnification module coming next in Sprint 4.',
    },
  ];

  readonly counts = signal<Record<string, number>>({});
  readonly selectionLog = signal<string[]>([]);

  selectTile(tile: QuickTile): void {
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
