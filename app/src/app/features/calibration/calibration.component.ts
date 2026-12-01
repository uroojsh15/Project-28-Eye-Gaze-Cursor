import { Component, OnDestroy, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  CalibrationModel,
  CalibrationSamplePair,
  CalibrationService,
  NINE_POINT_TARGETS,
} from '../../core/calibration/calibration.service';
import { GazeTargetDirective } from '../../core/dwell/gaze-target.directive';
import { GazeEngineService } from '../../core/gaze/gaze-engine.service';
import { SessionStateService } from '../../core/state/session-state.service';

const SAMPLES_PER_POINT = 14;
const SAMPLE_INTERVAL_MS = 85;
const SETTLE_DELAY_MS = 450;

@Component({
  selector: 'app-calibration',
  standalone: true,
  imports: [RouterLink, GazeTargetDirective],
  template: `
    <section class="mx-auto max-w-5xl px-6 py-8">
      <!-- Intro / Results Card (shown when not actively sampling) -->
      @if (!isRunning()) {
        <div class="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <p class="text-sm font-semibold uppercase tracking-wide text-[#30277C]">
            Screens 4 &amp; 5 &middot; Calibration &amp; Validation
          </p>
          <h1 class="mt-1 text-3xl font-bold text-[#1F2937]">9-Point Gaze Calibration</h1>
          <p class="mt-2 max-w-2xl text-base text-[#4B5563]">
            Keep your head comfortable and look steadily at each numbered target until its ring
            completes. Calibration takes about 15–20 seconds and can be repeated anytime.
          </p>

          @if (!gazeEngine.isActive()) {
            <div
              role="alert"
              class="mt-6 rounded-xl border-2 border-[#92400E] bg-[#FFFBEB] p-4 text-[#92400E]"
            >
              <p class="text-base font-semibold">
                Tracking is not running yet. Start Real Webcam Tracking (or Disclosed Simulation) on
                the Camera Setup screen first.
              </p>
              <a
                routerLink="/setup"
                appGazeTarget
                gazeTargetId="cal-go-setup"
                class="mt-3 inline-flex min-h-[48px] items-center rounded-xl bg-[#30277C] px-5 py-2 text-base font-semibold text-white no-underline hover:bg-[#241D61]"
              >
                Open Camera Setup
              </a>
            </div>
          }

          @if (gazeEngine.telemetry().isSimulated && gazeEngine.isActive()) {
            <div class="mt-6 rounded-xl border border-[#92400E] bg-[#FFFBEB] p-4 text-[#92400E]">
              <p class="text-base font-medium">
                <strong>Note:</strong> You are in Disclosed Simulation Mode (mouse proxy). You can
                still step through the 9-point workflow to preview the calibration UX; the real
                polynomial transform applies when webcam tracking is active.
              </p>
            </div>
          }

          <!-- Latest Calibration Results Panel -->
          @if (latestModel(); as model) {
            <div
              class="mt-6 rounded-xl border-2 p-5"
              [class.border-[#116B49]]="model.quality === 'good'"
              [class.bg-[#ECFDF5]]="model.quality === 'good'"
              [class.border-[#92400E]]="model.quality === 'fair'"
              [class.bg-[#FFFBEB]]="model.quality === 'fair'"
              [class.border-[#B91C1C]]="model.quality === 'poor'"
              [class.bg-[#FEF2F2]]="model.quality === 'poor'"
            >
              <h2 class="text-xl font-bold text-[#1F2937]">
                Calibration Result:
                <span class="uppercase">{{ model.quality }}</span>
              </h2>
              <dl class="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <dt class="text-sm font-medium text-[#4B5563]">Mean Residual Error</dt>
                  <dd class="text-2xl font-bold text-[#1F2937]">~{{ model.meanErrorPx }} px</dd>
                </div>
                <div>
                  <dt class="text-sm font-medium text-[#4B5563]">Normalized Error</dt>
                  <dd class="text-2xl font-bold text-[#1F2937]">{{ model.meanErrorNormalized }}</dd>
                </div>
                <div>
                  <dt class="text-sm font-medium text-[#4B5563]">Valid Samples</dt>
                  <dd class="text-2xl font-bold text-[#1F2937]">{{ model.sampleCount }}</dd>
                </div>
              </dl>
              <p class="mt-3 text-sm text-[#4B5563]">
                @if (model.quality === 'good') {
                  Calibration looks steady. You can proceed to the Main Workspace.
                } @else if (model.quality === 'fair') {
                  Usable for large targets. For sharper accuracy, improve front lighting and retry.
                } @else {
                  Accuracy is low. Center your face in even lighting, keep your head steady, and
                  press Retry Calibration.
                }
              </p>
            </div>
          }

          @if (calibrationError()) {
            <div
              role="alert"
              class="mt-6 rounded-xl border-2 border-[#B91C1C] bg-[#FEF2F2] p-4 text-[#B91C1C]"
            >
              <p class="text-base font-semibold">{{ calibrationError() }}</p>
            </div>
          }

          <!-- Controls -->
          <div class="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              appGazeTarget
              gazeTargetId="cal-start-btn"
              (click)="startCalibration()"
              [disabled]="!gazeEngine.isActive()"
              class="min-h-[54px] rounded-xl bg-[#30277C] px-6 py-3 text-base font-semibold text-white transition hover:bg-[#241D61] disabled:opacity-50"
            >
              {{ latestModel() ? 'Retry 9-Point Calibration' : 'Start 9-Point Calibration' }}
            </button>

            <a
              routerLink="/workspace"
              appGazeTarget
              gazeTargetId="cal-continue-workspace"
              class="inline-flex min-h-[54px] items-center rounded-xl border-2 border-[#30277C] bg-white px-6 py-3 text-base font-semibold text-[#30277C] no-underline hover:bg-[#F5F4FA]"
            >
              Continue to Workspace
            </a>

            @if (latestModel()) {
              <button
                type="button"
                appGazeTarget
                gazeTargetId="cal-clear-btn"
                (click)="clearModel()"
                class="min-h-[54px] rounded-xl border-2 border-slate-400 bg-white px-5 py-3 text-base font-semibold text-[#1F2937] hover:bg-slate-100"
              >
                Clear Calibration
              </button>
            }
          </div>
        </div>
      }
    </section>

    <!-- Full-Viewport Calibration Overlay Stage -->
    @if (isRunning()) {
      <div
        class="fixed inset-0 z-50 bg-[#F5F4FA]"
        role="dialog"
        aria-modal="true"
        aria-label="9-point gaze calibration in progress"
      >
        <!-- Top instruction bar -->
        <div
          class="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 px-6 py-4 text-center"
        >
          <p class="text-base font-bold text-[#1F2937]">
            Point {{ currentIndex() + 1 }} of {{ targets.length }} ({{ activeTarget().label }}) —
            Look steadily at the pulsing circle
          </p>
          <button
            type="button"
            (click)="cancelCalibration()"
            class="min-h-[44px] rounded-lg border-2 border-[#B91C1C] bg-white px-4 py-2 text-sm font-bold text-[#B91C1C] hover:bg-[#FEF2F2]"
          >
            Cancel (Esc)
          </button>
        </div>

        <!-- Active Target Dot -->
        <div
          class="fixed -translate-x-1/2 -translate-y-1/2 transition-all duration-300"
          [style.left.%]="activeTarget().screenX * 100"
          [style.top.%]="activeTarget().screenY * 100"
        >
          <div class="relative flex h-20 w-20 items-center justify-center">
            <svg class="h-full w-full -rotate-90" viewBox="0 0 80 80">
              <circle
                cx="40"
                cy="40"
                r="34"
                fill="#FFFFFF"
                stroke="#CBD5E1"
                stroke-width="6"
              />
              <circle
                cx="40"
                cy="40"
                r="34"
                fill="none"
                stroke="#30277C"
                stroke-width="7"
                stroke-linecap="round"
                [attr.stroke-dasharray]="ringCircumference"
                [attr.stroke-dashoffset]="ringDashOffset()"
              />
            </svg>
            <span
              class="absolute flex h-7 w-7 items-center justify-center rounded-full bg-[#30277C] text-sm font-bold text-white"
            >
              {{ activeTarget().id }}
            </span>
          </div>
        </div>
      </div>
    }
  `,
})
export class CalibrationComponent implements OnDestroy {
  readonly calibration = inject(CalibrationService);
  readonly gazeEngine = inject(GazeEngineService);
  private readonly sessionState = inject(SessionStateService);

  readonly targets = NINE_POINT_TARGETS;
  readonly ringCircumference = 2 * Math.PI * 34;

  readonly isRunning = signal<boolean>(false);
  readonly currentIndex = signal<number>(0);
  readonly pointProgress = signal<number>(0);
  readonly calibrationError = signal<string | null>(null);
  readonly latestModel = computed<CalibrationModel | null>(() => this.calibration.model());

  readonly activeTarget = computed(() => this.targets[this.currentIndex()] ?? this.targets[0]);
  readonly ringDashOffset = computed(
    () => this.ringCircumference * (1 - this.pointProgress()),
  );

  private collectedPairs: CalibrationSamplePair[] = [];
  private settleTimeout: ReturnType<typeof setTimeout> | null = null;
  private sampleInterval: ReturnType<typeof setInterval> | null = null;

  ngOnDestroy(): void {
    this.stopTimers();
  }

  startCalibration(): void {
    if (!this.gazeEngine.isActive()) {
      return;
    }
    this.calibrationError.set(null);
    this.collectedPairs = [];
    this.currentIndex.set(0);
    this.pointProgress.set(0);
    this.isRunning.set(true);
    this.sessionState.transitionTo('CALIBRATING', '9-point calibration in progress.');
    this.beginCurrentPoint();
  }

  cancelCalibration(): void {
    this.stopTimers();
    this.isRunning.set(false);
    this.sessionState.transitionTo('ACTIVE_TRACKING', 'Calibration cancelled by user.');
  }

  clearModel(): void {
    this.calibration.clearCalibration();
    this.calibrationError.set(null);
  }

  private beginCurrentPoint(): void {
    this.stopTimers();
    this.pointProgress.set(0);

    // Give user ~450ms to move eyes onto the new target before sampling
    this.settleTimeout = setTimeout(() => {
      let samplesTaken = 0;
      const target = this.activeTarget();

      this.sampleInterval = setInterval(() => {
        const raw = this.gazeEngine.rawNormalizedGaze();
        if (raw) {
          this.collectedPairs.push({
            rawX: raw.x,
            rawY: raw.y,
            targetX: target.screenX,
            targetY: target.screenY,
          });
          samplesTaken++;
          this.pointProgress.set(samplesTaken / SAMPLES_PER_POINT);
        }

        if (samplesTaken >= SAMPLES_PER_POINT) {
          this.stopTimers();
          if (this.currentIndex() + 1 < this.targets.length) {
            this.currentIndex.update((i) => i + 1);
            this.beginCurrentPoint();
          } else {
            this.finishCalibration();
          }
        }
      }, SAMPLE_INTERVAL_MS);
    }, SETTLE_DELAY_MS);
  }

  private finishCalibration(): void {
    this.stopTimers();
    this.isRunning.set(false);

    const fitted = this.calibration.fit(
      this.collectedPairs,
      window.innerWidth,
      window.innerHeight,
    );

    if (!fitted) {
      this.calibrationError.set(
        'Could not fit calibration model (too few valid gaze samples). Ensure your face is visible and retry.',
      );
      this.sessionState.transitionTo('ACTIVE_TRACKING', 'Calibration failed; please retry.');
      return;
    }

    this.sessionState.transitionTo(
      'ACTIVE_TRACKING',
      `Calibration complete (${fitted.quality.toUpperCase()}, ~${fitted.meanErrorPx}px error).`,
    );
  }

  private stopTimers(): void {
    if (this.settleTimeout !== null) {
      clearTimeout(this.settleTimeout);
      this.settleTimeout = null;
    }
    if (this.sampleInterval !== null) {
      clearInterval(this.sampleInterval);
      this.sampleInterval = null;
    }
  }
}
