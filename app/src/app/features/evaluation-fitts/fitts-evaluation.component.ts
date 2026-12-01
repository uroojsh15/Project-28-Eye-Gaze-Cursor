import { Component, ElementRef, ViewChild, computed, inject, signal } from '@angular/core';
import { GazeTargetDirective } from '../../core/dwell/gaze-target.directive';
import { EvaluationLoggerService } from '../../core/evaluation/evaluation-logger.service';
import { GazeEngineService } from '../../core/gaze/gaze-engine.service';
import { SettingsService } from '../../core/settings/settings.service';

interface PlannedTarget {
  trialIndex: number;
  widthPx: number;
  /** Center position inside the stage in percent [15..85] */
  xPct: number;
  yPct: number;
}

const TARGET_WIDTHS = [64, 96, 132];
const STAGE_POSITIONS: { xPct: number; yPct: number }[] = [
  { xPct: 16, yPct: 24 },
  { xPct: 84, yPct: 24 },
  { xPct: 50, yPct: 50 },
  { xPct: 16, yPct: 76 },
  { xPct: 84, yPct: 76 },
  { xPct: 50, yPct: 22 },
  { xPct: 50, yPct: 78 },
  { xPct: 28, yPct: 50 },
  { xPct: 72, yPct: 50 },
];

@Component({
  selector: 'app-fitts-evaluation',
  standalone: true,
  imports: [GazeTargetDirective],
  template: `
    <section class="mx-auto max-w-6xl px-6 py-8">
      <header class="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p class="text-sm font-semibold uppercase tracking-wide text-[#30277C]">
            FR-20 &middot; Built-In Empirical Evaluation Harness
          </p>
          <h1 class="mt-1 text-3xl font-bold text-[#1F2937]">Fitts-Style Target Selection Test</h1>
          <p class="mt-1 max-w-2xl text-base text-[#4B5563]">
            Measures movement + dwell selection time and error clicks across varying target widths
            (64px, 96px, 132px) and distances. Export raw CSV logs directly for your Phase 6 report.
          </p>
        </div>

        <div class="flex flex-wrap gap-2">
          <button
            type="button"
            appGazeTarget
            gazeTargetId="fitts-export-csv"
            (click)="downloadCsv()"
            [disabled]="logger.trials().length === 0"
            class="min-h-[52px] rounded-xl bg-[#116B49] px-5 py-2 text-base font-bold text-white hover:bg-[#0D563B] disabled:opacity-50"
          >
            Download CSV ({{ logger.trials().length }} trials)
          </button>

          <button
            type="button"
            appGazeTarget
            gazeTargetId="fitts-clear-log"
            (click)="logger.clearTrials()"
            [disabled]="logger.trials().length === 0"
            class="min-h-[52px] rounded-xl border-2 border-[#B91C1C] bg-white px-5 py-2 text-base font-bold text-[#B91C1C] hover:bg-[#FEF2F2] disabled:opacity-50"
          >
            Clear Data
          </button>
        </div>
      </header>

      <!-- Session Configuration Bar -->
      <div class="mb-6 flex flex-wrap items-end gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <label class="block text-sm font-bold text-[#1F2937]">
          Anonymized Participant ID
          <input
            type="text"
            [value]="participantId()"
            (input)="onParticipantInput($event)"
            placeholder="e.g. P01"
            class="mt-1 block min-h-[48px] w-36 rounded-xl border-2 border-slate-300 px-3 py-2 text-base font-semibold text-[#1F2937]"
          />
        </label>

        <div>
          <span class="block text-sm font-bold text-[#1F2937]">Trials Per Session</span>
          <div class="mt-1 flex gap-2">
            @for (count of trialCountOptions; track count) {
              <button
                type="button"
                appGazeTarget
                [gazeTargetId]="'fitts-count-' + count"
                (click)="trialCount.set(count)"
                class="min-h-[48px] rounded-xl border-2 px-4 py-2 text-base font-bold transition"
                [class.border-[#30277C]]="trialCount() === count"
                [class.bg-[#30277C]]="trialCount() === count"
                [class.text-white]="trialCount() === count"
                [class.border-slate-300]="trialCount() !== count"
                [class.bg-white]="trialCount() !== count"
                [class.text-[#1F2937]]="trialCount() !== count"
              >
                {{ count }} Trials
              </button>
            }
          </div>
        </div>

        <button
          type="button"
          appGazeTarget
          gazeTargetId="fitts-start-btn"
          (click)="startSession()"
          class="min-h-[52px] rounded-xl bg-[#30277C] px-6 py-3 text-base font-bold text-white hover:bg-[#241D61]"
        >
          {{ isRunning() ? 'Restart Fitts Session' : 'Start Fitts Session' }}
        </button>

        @if (isRunning()) {
          <span class="ml-auto rounded-lg bg-[#F5F4FA] px-4 py-2 text-base font-bold text-[#30277C]">
            Trial {{ currentTrialIdx() + 1 }} of {{ plannedTargets().length }} &middot; Target W =
            {{ activeTarget()?.widthPx }}px
          </span>
        }
      </div>

      <!-- Interactive Fitts Target Stage -->
      <div
        #stageRef
        (click)="onStageBackgroundClick($event)"
        class="relative h-[430px] w-full overflow-hidden rounded-2xl border-2 border-slate-300 bg-white shadow-sm"
      >
        @if (!isRunning()) {
          <div class="flex h-full flex-col items-center justify-center p-6 text-center">
            <h2 class="text-2xl font-bold text-[#1F2937]">
              {{ sessionComplete() ? 'Session Complete — Ready to Export CSV' : 'Ready to Begin' }}
            </h2>
            <p class="mt-2 max-w-lg text-base text-[#4B5563]">
              Enter an anonymized Participant ID above and press <strong>Start Fitts Session</strong>.
              Select each circular target as accurately and comfortably as possible using gaze dwell.
            </p>
          </div>
        } @else if (activeTarget(); as target) {
          <button
            type="button"
            appGazeTarget
            [gazeTargetId]="'fitts-target-' + target.trialIndex"
            (click)="onTargetHit($event)"
            [style.width.px]="target.widthPx"
            [style.height.px]="target.widthPx"
            [style.left.%]="target.xPct"
            [style.top.%]="target.yPct"
            class="absolute -translate-x-1/2 -translate-y-1/2 flex items-center justify-center rounded-full border-4 border-[#30277C] bg-[#30277C] text-sm font-bold text-white shadow-md transition hover:bg-[#241D61]"
          >
            {{ target.trialIndex }}
          </button>
        }
      </div>

      <!-- Summary Table Grouped by Target Width -->
      <div class="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h2 class="text-xl font-bold text-[#1F2937]">Recorded Session Summary</h2>
          <span class="text-sm font-semibold text-[#4B5563]">
            Overall Mean Time: <strong class="text-[#1F2937]">{{ logger.meanSelectionTimeMs() }} ms</strong>
            &middot; Total Off-Target Clicks:
            <strong class="text-[#B91C1C]">{{ logger.totalErrors() }}</strong>
          </span>
        </div>

        @if (logger.summaryByWidth().length === 0) {
          <p class="mt-3 text-base text-[#4B5563]">
            No trials recorded yet. Complete a session above to inspect metrics by target size.
          </p>
        } @else {
          <div class="mt-4 overflow-x-auto">
            <table class="w-full border-collapse text-left text-base">
              <thead>
                <tr class="border-b-2 border-slate-200 text-sm uppercase text-[#4B5563]">
                  <th class="py-2 pr-4">Target Width (W)</th>
                  <th class="py-2 pr-4">Trials</th>
                  <th class="py-2 pr-4">Mean ID (bits)</th>
                  <th class="py-2 pr-4">Mean Time (ms)</th>
                  <th class="py-2">Error Clicks</th>
                </tr>
              </thead>
              <tbody>
                @for (row of logger.summaryByWidth(); track row.targetWidthPx) {
                  <tr class="border-b border-slate-100">
                    <td class="py-2.5 pr-4 font-bold text-[#30277C]">{{ row.targetWidthPx }} px</td>
                    <td class="py-2.5 pr-4">{{ row.trials }}</td>
                    <td class="py-2.5 pr-4">{{ row.meanId }}</td>
                    <td class="py-2.5 pr-4 font-semibold">{{ row.meanTimeMs }} ms</td>
                    <td class="py-2.5 font-semibold text-[#B91C1C]">{{ row.totalErrors }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
          <p class="mt-3 text-xs text-[#4B5563]">
            <strong>Methodological Note:</strong> Index of Difficulty uses Shannon's formula
            <code>ID = log2(D / W + 1)</code>. Interpret results cautiously for gaze interaction
            because dwell duration ({{ settingsService.settings().dwellDurationMs }} ms) forms a
            fixed floor and eye saccades are ballistic.
          </p>
        }
      </div>
    </section>
  `,
})
export class FittsEvaluationComponent {
  readonly logger = inject(EvaluationLoggerService);
  private readonly gazeEngine = inject(GazeEngineService);
  readonly settingsService = inject(SettingsService);

  @ViewChild('stageRef') stageRef!: ElementRef<HTMLElement>;

  readonly participantId = signal<string>('P01');
  readonly trialCount = signal<number>(9);
  readonly trialCountOptions = [9, 15];

  readonly isRunning = signal<boolean>(false);
  readonly sessionComplete = signal<boolean>(false);
  readonly plannedTargets = signal<PlannedTarget[]>([]);
  readonly currentTrialIdx = signal<number>(0);

  readonly activeTarget = computed<PlannedTarget | null>(() => {
    if (!this.isRunning()) return null;
    return this.plannedTargets()[this.currentTrialIdx()] ?? null;
  });

  private trialStartMs = 0;
  private trialErrors = 0;
  private prevCenterPx: { x: number; y: number } | null = null;

  onParticipantInput(event: Event): void {
    const val = (event.target as HTMLInputElement).value.trim() || 'P01';
    this.participantId.set(val);
  }

  startSession(): void {
    const count = this.trialCount();
    const sequence: PlannedTarget[] = [];
    let lastPosIdx = -1;

    for (let i = 0; i < count; i++) {
      const widthPx = TARGET_WIDTHS[i % TARGET_WIDTHS.length];
      let posIdx = Math.floor(Math.random() * STAGE_POSITIONS.length);
      if (posIdx === lastPosIdx) {
        posIdx = (posIdx + 1) % STAGE_POSITIONS.length;
      }
      lastPosIdx = posIdx;
      const pos = STAGE_POSITIONS[posIdx];
      sequence.push({
        trialIndex: i + 1,
        widthPx,
        xPct: pos.xPct,
        yPct: pos.yPct,
      });
    }

    this.plannedTargets.set(sequence);
    this.currentTrialIdx.set(0);
    this.sessionComplete.set(false);
    this.isRunning.set(true);
    this.trialErrors = 0;

    // Seed initial origin at center of stage
    const rect = this.stageRef?.nativeElement?.getBoundingClientRect();
    this.prevCenterPx = rect
      ? { x: rect.width / 2, y: rect.height / 2 }
      : { x: 500, y: 215 };
    this.trialStartMs = performance.now();
  }

  onStageBackgroundClick(event: MouseEvent): void {
    if (!this.isRunning()) return;
    if ((event.target as HTMLElement)?.tagName !== 'BUTTON') {
      this.trialErrors++;
    }
  }

  onTargetHit(event: MouseEvent): void {
    event.stopPropagation();
    const target = this.activeTarget();
    if (!target) return;

    const elapsedMs = performance.now() - this.trialStartMs;
    const rect = this.stageRef?.nativeElement?.getBoundingClientRect();
    const currCenter = {
      x: (target.xPct / 100) * (rect?.width ?? 1000),
      y: (target.yPct / 100) * (rect?.height ?? 430),
    };
    const distancePx = this.prevCenterPx
      ? Math.hypot(currCenter.x - this.prevCenterPx.x, currCenter.y - this.prevCenterPx.y)
      : 0;

    const settings = this.settingsService.settings();
    const telemetry = this.gazeEngine.telemetry();

    this.logger.recordTrial({
      participantId: this.participantId(),
      trackingMode: this.gazeEngine.activeMode(),
      isSimulated: telemetry.isSimulated,
      smoothingMode: settings.smoothingMode,
      dwellDurationMs: settings.dwellDurationMs,
      trialIndex: target.trialIndex,
      targetWidthPx: target.widthPx,
      distancePx,
      selectionTimeMs: elapsedMs,
      errorClicks: this.trialErrors,
      success: true,
    });

    this.prevCenterPx = currCenter;
    this.trialErrors = 0;

    if (this.currentTrialIdx() + 1 < this.plannedTargets().length) {
      this.currentTrialIdx.update((i) => i + 1);
      this.trialStartMs = performance.now();
    } else {
      this.isRunning.set(false);
      this.sessionComplete.set(true);
    }
  }

  downloadCsv(): void {
    const csv = this.logger.exportCsv();
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `project28_fitts_${this.participantId()}_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }
}
