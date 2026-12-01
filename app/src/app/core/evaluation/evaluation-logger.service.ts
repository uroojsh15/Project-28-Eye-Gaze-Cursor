import { Injectable, computed, signal } from '@angular/core';
import { GazeTrackingMode } from '../gaze/gaze-provider.interface';
import { SmoothingMode } from '../smoothing/smoothing.service';

export interface FittsTrialRecord {
  participantId: string;
  trackingMode: GazeTrackingMode;
  isSimulated: boolean;
  smoothingMode: SmoothingMode;
  dwellDurationMs: number;
  trialIndex: number;
  targetWidthPx: number;
  distancePx: number;
  indexOfDifficulty: number;
  selectionTimeMs: number;
  errorClicks: number;
  success: boolean;
  timestampIso: string;
}

export interface FittsSizeSummary {
  targetWidthPx: number;
  trials: number;
  meanTimeMs: number;
  totalErrors: number;
  meanId: number;
}

/**
 * Automated Fitts-style evaluation telemetry & CSV exporter (FR-20).
 * Uses Shannon formulation ID = log2(D / W + 1).
 * Note: Interpret gaze Fitts metrics cautiously because saccades are ballistic and dwell time dominates.
 */
@Injectable({ providedIn: 'root' })
export class EvaluationLoggerService {
  private readonly _trials = signal<FittsTrialRecord[]>([]);
  readonly trials = this._trials.asReadonly();

  readonly meanSelectionTimeMs = computed(() => {
    const list = this._trials();
    if (list.length === 0) return 0;
    const sum = list.reduce((acc, t) => acc + t.selectionTimeMs, 0);
    return Math.round(sum / list.length);
  });

  readonly totalErrors = computed(() =>
    this._trials().reduce((acc, t) => acc + t.errorClicks, 0),
  );

  readonly summaryByWidth = computed<FittsSizeSummary[]>(() => {
    const groups = new Map<number, FittsTrialRecord[]>();
    for (const t of this._trials()) {
      const arr = groups.get(t.targetWidthPx) ?? [];
      arr.push(t);
      groups.set(t.targetWidthPx, arr);
    }

    return Array.from(groups.entries())
      .sort(([a], [b]) => a - b)
      .map(([width, items]) => ({
        targetWidthPx: width,
        trials: items.length,
        meanTimeMs: Math.round(
          items.reduce((s, i) => s + i.selectionTimeMs, 0) / items.length,
        ),
        totalErrors: items.reduce((s, i) => s + i.errorClicks, 0),
        meanId:
          Math.round(
            (items.reduce((s, i) => s + i.indexOfDifficulty, 0) / items.length) * 100,
          ) / 100,
      }));
  });

  computeIndexOfDifficulty(distancePx: number, widthPx: number): number {
    const safeW = Math.max(1, widthPx);
    const safeD = Math.max(0, distancePx);
    const id = Math.log2(safeD / safeW + 1);
    return Math.round(id * 1000) / 1000;
  }

  recordTrial(trial: Omit<FittsTrialRecord, 'indexOfDifficulty' | 'timestampIso'>): FittsTrialRecord {
    const full: FittsTrialRecord = {
      ...trial,
      indexOfDifficulty: this.computeIndexOfDifficulty(trial.distancePx, trial.targetWidthPx),
      timestampIso: new Date().toISOString(),
    };
    this._trials.update((list) => [...list, full]);
    return full;
  }

  clearTrials(): void {
    this._trials.set([]);
  }

  exportCsv(): string {
    const headers = [
      'participant_id',
      'tracking_mode',
      'is_simulated',
      'smoothing_mode',
      'dwell_duration_ms',
      'trial_index',
      'target_width_px',
      'distance_px',
      'index_of_difficulty_bits',
      'selection_time_ms',
      'error_clicks',
      'success',
      'timestamp_iso',
    ];

    const rows = this._trials().map((t) => [
      this.escapeCsv(t.participantId),
      t.trackingMode,
      String(t.isSimulated),
      t.smoothingMode,
      String(t.dwellDurationMs),
      String(t.trialIndex),
      String(t.targetWidthPx),
      String(Math.round(t.distancePx)),
      String(t.indexOfDifficulty),
      String(Math.round(t.selectionTimeMs)),
      String(t.errorClicks),
      String(t.success),
      t.timestampIso,
    ]);

    return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  }

  private escapeCsv(val: string): string {
    if (/[",\n]/.test(val)) {
      return `"${val.replace(/"/g, '""')}"`;
    }
    return val;
  }
}
