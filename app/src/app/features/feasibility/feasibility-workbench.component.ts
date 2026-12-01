import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  ViewChild,
  computed,
  effect,
  inject,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { CameraService } from '../../core/camera/camera.service';
import { GazeTargetDirective } from '../../core/dwell/gaze-target.directive';
import { GazeEngineService } from '../../core/gaze/gaze-engine.service';
import { SettingsService } from '../../core/settings/settings.service';
import { SmoothingMode } from '../../core/smoothing/smoothing.service';
import { SessionStateService } from '../../core/state/session-state.service';

@Component({
  selector: 'app-feasibility-workbench',
  standalone: true,
  imports: [RouterLink, GazeTargetDirective],
  template: `
    <section class="mx-auto max-w-6xl px-6 py-8">
      <header class="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p class="text-sm font-semibold uppercase tracking-wide text-[#30277C]">
            Screens 2 &amp; 3 &middot; Camera Setup, Preview &amp; Telemetry
          </p>
          <h1 class="mt-1 text-3xl font-bold text-[#1F2937]">Camera &amp; Gaze Engine Setup</h1>
          <p class="mt-1 max-w-2xl text-base text-[#4B5563]">
            Start your webcam locally to verify face/iris landmarks and lighting, or launch
            Disclosed Simulation Mode (mouse proxy) if testing without a camera.
          </p>
        </div>

        <a
          routerLink="/calibration"
          appGazeTarget
          gazeTargetId="setup-next-calibration"
          class="inline-flex min-h-[54px] items-center rounded-xl bg-[#116B49] px-6 py-3 text-base font-semibold text-white no-underline transition hover:bg-[#0D563B]"
        >
          Next: 9-Point Calibration &rarr;
        </a>
      </header>

      <!-- Live Status / Error Alert Banner -->
      <div
        role="status"
        aria-live="polite"
        class="mb-6 rounded-xl border p-4"
        [class.border-[#B91C1C]]="sessionState.hasError() || sessionState.isTrackingLost()"
        [class.bg-[#FEF2F2]]="sessionState.hasError() || sessionState.isTrackingLost()"
        [class.text-[#B91C1C]]="sessionState.hasError() || sessionState.isTrackingLost()"
        [class.border-slate-300]="!sessionState.hasError() && !sessionState.isTrackingLost()"
        [class.bg-white]="!sessionState.hasError() && !sessionState.isTrackingLost()"
        [class.text-[#1F2937]]="!sessionState.hasError() && !sessionState.isTrackingLost()"
      >
        <p class="text-base font-medium">
          <span class="font-bold">Status:</span> {{ sessionState.statusMessage() }}
        </p>
      </div>

      <div class="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <!-- Left Column: Camera Preview & Controls -->
        <section class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
          <div class="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 class="text-xl font-bold text-[#1F2937]">1. Live Camera &amp; Iris Landmarks</h2>
            <span class="rounded-lg bg-[#F5F4FA] px-3 py-1 text-sm font-semibold text-[#30277C]">
              {{ lightingLabel() }}
            </span>
          </div>

          <div
            class="relative aspect-video w-full overflow-hidden rounded-xl border-2 border-slate-300 bg-slate-900"
          >
            <video
              #videoPreview
              class="h-full w-full object-cover"
              [class.-scale-x-100]="settingsService.settings().mirrorX"
              playsinline
              muted
              aria-label="Live webcam preview for eye tracking setup"
            ></video>
            <canvas
              #landmarkCanvas
              class="pointer-events-none absolute inset-0 h-full w-full"
              aria-hidden="true"
            ></canvas>

            @if (!camera.isActive()) {
              <div
                class="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/85 p-6 text-center text-white"
              >
                <p class="text-lg font-semibold">Camera Preview Inactive</p>
                <p class="mt-2 max-w-md text-sm text-slate-200">
                  Press <strong>Start Real Webcam Tracking</strong> to run MediaPipe iris tracking
                  locally, or press <strong>Start Disclosed Simulation</strong> to test dwell UI
                  without a webcam.
                </p>
              </div>
            }
          </div>

          <div class="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              appGazeTarget
              gazeTargetId="setup-start-webcam"
              (click)="startRealTracking()"
              [disabled]="gazeEngine.isInitializing()"
              class="min-h-[52px] rounded-xl bg-[#30277C] px-5 py-3 text-base font-semibold text-white transition hover:bg-[#241D61] disabled:opacity-60"
            >
              @if (gazeEngine.isInitializing() && gazeEngine.activeMode() === 'mediapipe') {
                Loading MediaPipe Model...
              } @else {
                Start Real Webcam Tracking
              }
            </button>

            <button
              type="button"
              appGazeTarget
              gazeTargetId="setup-start-sim"
              (click)="startSimulatedTracking()"
              [disabled]="gazeEngine.isInitializing()"
              class="min-h-[52px] rounded-xl border-2 border-[#30277C] bg-white px-5 py-3 text-base font-semibold text-[#30277C] transition hover:bg-[#F5F4FA] disabled:opacity-60"
            >
              Start Disclosed Simulation
            </button>

            <button
              type="button"
              appGazeTarget
              gazeTargetId="setup-stop-all"
              (click)="stopAll()"
              class="min-h-[52px] rounded-xl border-2 border-[#B91C1C] bg-white px-5 py-3 text-base font-semibold text-[#B91C1C] transition hover:bg-[#FEF2F2]"
            >
              Stop Camera &amp; Tracking
            </button>
          </div>
        </section>

        <!-- Right Column: Telemetry & Quick Tuning -->
        <section class="flex flex-col gap-6 lg:col-span-5">
          <div class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 class="text-xl font-bold text-[#1F2937]">2. Pipeline Telemetry</h2>
            <p class="mt-1 text-sm text-[#4B5563]">
              Engine: <strong class="text-[#1F2937]">{{ telemetry().providerName }}</strong>
            </p>

            <dl class="mt-4 grid grid-cols-2 gap-3">
              <div class="rounded-xl bg-[#F5F4FA] p-3">
                <dt class="text-xs font-semibold uppercase text-[#4B5563]">Frame Rate</dt>
                <dd class="mt-1 text-2xl font-bold text-[#30277C]">{{ telemetry().fps }} FPS</dd>
              </div>
              <div class="rounded-xl bg-[#F5F4FA] p-3">
                <dt class="text-xs font-semibold uppercase text-[#4B5563]">Inference Latency</dt>
                <dd class="mt-1 text-2xl font-bold text-[#30277C]">
                  {{ telemetry().inferenceMs }} ms
                </dd>
              </div>
              <div class="rounded-xl bg-[#F5F4FA] p-3">
                <dt class="text-xs font-semibold uppercase text-[#4B5563]">Step Jitter (Avg)</dt>
                <dd class="mt-1 text-2xl font-bold text-[#1F2937]">{{ telemetry().jitterPx }} px</dd>
              </div>
              <div class="rounded-xl bg-[#F5F4FA] p-3">
                <dt class="text-xs font-semibold uppercase text-[#4B5563]">Face Detected</dt>
                <dd
                  class="mt-1 text-xl font-bold"
                  [class.text-[#116B49]]="telemetry().faceDetected"
                  [class.text-[#B91C1C]]="!telemetry().faceDetected"
                >
                  {{ telemetry().faceDetected ? 'Yes (Tracked)' : 'No' }}
                </dd>
              </div>
            </dl>

            <div class="mt-4 rounded-xl border border-slate-200 p-3 text-sm text-[#4B5563]">
              <div>
                <strong>Smoothed Cursor:</strong>
                ({{ gazeEngine.smoothedCursor().x }}, {{ gazeEngine.smoothedCursor().y }}) px
              </div>
              <div class="mt-1">
                <strong>Camera:</strong> {{ camera.diagnostics().deviceLabel }}
                @if (camera.diagnostics().width > 0) {
                  ({{ camera.diagnostics().width }}&times;{{ camera.diagnostics().height }})
                }
              </div>
            </div>
          </div>

          <div class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 class="text-xl font-bold text-[#1F2937]">3. Quick Filter Check</h2>

            <div class="mt-3 grid grid-cols-3 gap-2">
              @for (option of smoothingOptions; track option.value) {
                <button
                  type="button"
                  appGazeTarget
                  [gazeTargetId]="'setup-smooth-' + option.value"
                  (click)="setSmoothing(option.value)"
                  class="min-h-[48px] rounded-lg border-2 px-3 py-2 text-sm font-semibold transition"
                  [class.border-[#30277C]]="settingsService.settings().smoothingMode === option.value"
                  [class.bg-[#30277C]]="settingsService.settings().smoothingMode === option.value"
                  [class.text-white]="settingsService.settings().smoothingMode === option.value"
                  [class.border-slate-300]="settingsService.settings().smoothingMode !== option.value"
                  [class.bg-white]="settingsService.settings().smoothingMode !== option.value"
                  [class.text-[#1F2937]]="settingsService.settings().smoothingMode !== option.value"
                >
                  {{ option.label }}
                </button>
              }
            </div>

            <div class="mt-4 flex items-center justify-between border-t border-slate-200 pt-4">
              <label for="mirrorToggle" class="text-base font-medium text-[#1F2937]">
                Mirror webcam horizontally
              </label>
              <input
                id="mirrorToggle"
                type="checkbox"
                class="h-6 w-6 accent-[#30277C]"
                [checked]="settingsService.settings().mirrorX"
                (change)="toggleMirror($event)"
              />
            </div>
          </div>
        </section>
      </div>
    </section>
  `,
})
export class FeasibilityWorkbenchComponent implements AfterViewInit, OnDestroy {
  readonly camera = inject(CameraService);
  readonly gazeEngine = inject(GazeEngineService);
  readonly settingsService = inject(SettingsService);
  readonly sessionState = inject(SessionStateService);

  @ViewChild('videoPreview') videoPreviewRef!: ElementRef<HTMLVideoElement>;
  @ViewChild('landmarkCanvas') landmarkCanvasRef!: ElementRef<HTMLCanvasElement>;

  readonly telemetry = this.gazeEngine.telemetry;

  readonly smoothingOptions: { label: string; value: SmoothingMode }[] = [
    { label: 'One-Euro', value: 'one-euro' },
    { label: 'EMA', value: 'ema' },
    { label: 'Raw (Off)', value: 'none' },
  ];

  readonly lightingLabel = computed(() => {
    const diag = this.camera.diagnostics();
    switch (diag.lightingStatus) {
      case 'optimal':
        return `Lighting: Good (${diag.averageLuminance})`;
      case 'too-dark':
        return `Lighting: Too Dark (${diag.averageLuminance})`;
      case 'too-bright':
        return `Lighting: Too Bright (${diag.averageLuminance})`;
      default:
        return 'Lighting: Waiting for camera';
    }
  });

  constructor() {
    effect(() => {
      const points = this.gazeEngine.overlayPoints();
      const mirrored = this.settingsService.settings().mirrorX;
      this.drawOverlay(points, mirrored);
    });
  }

  ngAfterViewInit(): void {
    this.syncCanvasSize();
    // Re-attach existing live camera stream seamlessly when returning to Setup route
    if (this.camera.isActive() && this.videoPreviewRef?.nativeElement) {
      this.camera.attachPreview(this.videoPreviewRef.nativeElement);
    }
  }

  ngOnDestroy(): void {
    // Detach preview only — keep camera & gaze tracking alive across route navigation!
    this.camera.detachPreview();
  }

  async startRealTracking(): Promise<void> {
    const videoEl = this.videoPreviewRef?.nativeElement;
    if (!videoEl) return;

    const cameraOk = await this.camera.startCamera(videoEl);
    if (!cameraOk) return;

    this.syncCanvasSize();
    await this.gazeEngine.start('mediapipe');
  }

  async startSimulatedTracking(): Promise<void> {
    this.camera.stopCamera(false);
    await this.gazeEngine.start('simulated');
  }

  stopAll(): void {
    this.gazeEngine.stop();
    this.camera.stopCamera(true);
  }

  setSmoothing(mode: SmoothingMode): void {
    this.settingsService.update({ smoothingMode: mode });
  }

  toggleMirror(event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.settingsService.update({ mirrorX: checked });
  }

  private syncCanvasSize(): void {
    const canvas = this.landmarkCanvasRef?.nativeElement;
    if (!canvas) return;
    canvas.width = canvas.clientWidth || 640;
    canvas.height = canvas.clientHeight || 360;
  }

  private drawOverlay(
    points: { x: number; y: number; kind: 'iris' | 'corner' | 'lid' }[],
    mirrored: boolean,
  ): void {
    const canvas = this.landmarkCanvasRef?.nativeElement;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (canvas.width !== canvas.clientWidth && canvas.clientWidth > 0) {
      canvas.width = canvas.clientWidth;
      canvas.height = canvas.clientHeight;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (const pt of points) {
      const px = (mirrored ? 1 - pt.x : pt.x) * canvas.width;
      const py = pt.y * canvas.height;

      ctx.beginPath();
      if (pt.kind === 'iris') {
        ctx.arc(px, py, 6, 0, Math.PI * 2);
        ctx.fillStyle = '#34D399';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#064E3B';
        ctx.stroke();
      } else {
        ctx.arc(px, py, 3, 0, Math.PI * 2);
        ctx.fillStyle = '#FBBF24';
        ctx.fill();
      }
    }
  }
}
