import { Injectable, NgZone, effect, inject, signal } from '@angular/core';
import { CalibrationService } from '../calibration/calibration.service';
import { CameraService } from '../camera/camera.service';
import { DwellService } from '../dwell/dwell.service';
import { CoordinateMapperService } from '../mapping/coordinate-mapper.service';
import { SettingsService } from '../settings/settings.service';
import { Point2D, SmoothingService } from '../smoothing/smoothing.service';
import { SessionStateService } from '../state/session-state.service';
import { EyeOverlayPoint, GazeProvider, GazeTrackingMode } from './gaze-provider.interface';
import { MediaPipeGazeProvider } from './mediapipe-gaze.provider';
import { SimulatedGazeProvider } from './simulated-gaze.provider';

export interface TelemetrySnapshot {
  fps: number;
  inferenceMs: number;
  jitterPx: number;
  faceDetected: boolean;
  isSimulated: boolean;
  providerName: string;
}

const TRACKING_LOSS_TIMEOUT_MS = 650;

@Injectable({ providedIn: 'root' })
export class GazeEngineService {
  private readonly ngZone = inject(NgZone);
  private readonly camera = inject(CameraService);
  private readonly calibration = inject(CalibrationService);
  private readonly mapper = inject(CoordinateMapperService);
  private readonly smoother = inject(SmoothingService);
  private readonly dwell = inject(DwellService);
  private readonly settingsService = inject(SettingsService);
  private readonly sessionState = inject(SessionStateService);

  private provider: GazeProvider | null = null;
  private rafId: number | null = null;
  private isRunning = false;

  private frameCounter = 0;
  private lastFpsUpdateMs = 0;
  private lastLightingSampleMs = 0;
  private lastFaceDetectedMs = 0;
  private lastSmoothedPoint: Point2D | null = null;
  private jitterSamples: number[] = [];

  readonly activeMode = signal<GazeTrackingMode>('mediapipe');
  readonly isInitializing = signal<boolean>(false);
  readonly engineError = signal<string | null>(null);
  /** Pre-calibration normalized gaze sample (used by CalibrationComponent to collect pairs) */
  readonly rawNormalizedGaze = signal<Point2D | null>(null);
  readonly rawCursor = signal<Point2D>({ x: 0, y: 0 });
  readonly smoothedCursor = signal<Point2D>({ x: 0, y: 0 });
  readonly overlayPoints = signal<EyeOverlayPoint[]>([]);
  readonly telemetry = signal<TelemetrySnapshot>({
    fps: 0,
    inferenceMs: 0,
    jitterPx: 0,
    faceDetected: false,
    isSimulated: false,
    providerName: 'Not started',
  });

  constructor() {
    // Keep SmoothingService and CoordinateMapperService synchronized with persisted user settings
    effect(() => {
      const s = this.settingsService.settings();
      this.smoother.setMode(s.smoothingMode);
      this.smoother.setOneEuroParams(s.oneEuroMinCutoff, s.oneEuroBeta);
      this.mapper.updateConfig({ mirrorX: s.mirrorX });
    });
  }

  isActive(): boolean {
    return this.isRunning;
  }

  async start(mode: GazeTrackingMode): Promise<boolean> {
    this.stop();
    this.activeMode.set(mode);
    this.engineError.set(null);
    this.isInitializing.set(true);
    this.smoother.reset();

    const provider: GazeProvider =
      mode === 'mediapipe' ? new MediaPipeGazeProvider() : new SimulatedGazeProvider();

    try {
      await provider.initialize();
      this.provider = provider;
      this.isRunning = true;
      this.frameCounter = 0;
      this.lastFpsUpdateMs = performance.now();
      this.lastFaceDetectedMs = performance.now();
      this.lastLightingSampleMs = 0;
      this.jitterSamples = [];

      this.telemetry.update((t) => ({
        ...t,
        isSimulated: provider.isSimulated,
        providerName: provider.displayName,
      }));

      this.sessionState.transitionTo(
        'ACTIVE_TRACKING',
        provider.isSimulated
          ? 'Disclosed Simulation Mode active (mouse proxy — not real eye tracking).'
          : 'MediaPipe real-time face & iris gaze tracking active.',
      );

      this.ngZone.runOutsideAngular(() => this.loop());
      return true;
    } catch (err: unknown) {
      const detail = err instanceof Error ? err.message : String(err);
      const msg =
        mode === 'mediapipe'
          ? `Failed to initialize MediaPipe Face Landmarker (${detail}). Check internet access for the model weights or switch to Disclosed Simulation Mode.`
          : `Failed to initialize Simulation Mode (${detail}).`;
      this.engineError.set(msg);
      this.sessionState.transitionTo('ERROR', msg);
      provider.dispose();
      return false;
    } finally {
      this.isInitializing.set(false);
    }
  }

  stop(): void {
    this.isRunning = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.dwell.cancelDwell();
    this.provider?.dispose();
    this.provider = null;
    this.rawNormalizedGaze.set(null);
    this.overlayPoints.set([]);
    this.telemetry.update((t) => ({ ...t, fps: 0, faceDetected: false }));
  }

  private loop(): void {
    if (!this.isRunning || !this.provider) {
      return;
    }

    const now = performance.now();
    const video = this.camera.getVideoElement();

    if (!this.provider.isSimulated && now - this.lastLightingSampleMs > 1200) {
      this.lastLightingSampleMs = now;
      this.camera.sampleLighting();
    }

    const sample = this.provider.estimate(video, now);

    if (sample) {
      this.frameCounter++;

      if (sample.faceDetected) {
        this.lastFaceDetectedMs = now;
        if (this.sessionState.state() === 'TRACKING_LOST') {
          this.sessionState.transitionTo('ACTIVE_TRACKING', 'Face detected again — tracking resumed.');
        }

        // Apply mirror to raw webcam gaze before calibration so calibration coordinates match screen direction
        const preCalNormalized: Point2D = {
          x:
            !sample.isSimulated && this.mapper.config().mirrorX
              ? 1 - sample.normalized.x
              : sample.normalized.x,
          y: sample.normalized.y,
        };
        this.rawNormalizedGaze.set(preCalNormalized);

        // Apply 9-point calibration model when available (skip calibration transform in Simulation Mode)
        const calibratedNormalized =
          !sample.isSimulated && this.calibration.isCalibrated()
            ? this.calibration.transform(preCalNormalized)
            : preCalNormalized;

        const viewport = {
          width: window.innerWidth,
          height: window.innerHeight,
        };

        // Already mirrored above if real webcam, so pass applyMirror = false
        const rawPoint = this.mapper.mapToViewport(calibratedNormalized, viewport, false);
        const smoothedPoint = this.smoother.smooth(rawPoint, now);

        if (this.lastSmoothedPoint) {
          const dist = Math.hypot(
            smoothedPoint.x - this.lastSmoothedPoint.x,
            smoothedPoint.y - this.lastSmoothedPoint.y,
          );
          this.jitterSamples.push(dist);
          if (this.jitterSamples.length > 30) {
            this.jitterSamples.shift();
          }
        }
        this.lastSmoothedPoint = smoothedPoint;

        this.rawCursor.set(rawPoint);
        if (!this.sessionState.isPaused()) {
          this.smoothedCursor.set(smoothedPoint);
          // Process dwell hit testing inside Angular zone when a click triggers
          this.dwell.processGazePoint(smoothedPoint.x, smoothedPoint.y, now);
        } else {
          this.dwell.cancelDwell();
        }
      } else {
        this.rawNormalizedGaze.set(null);
        this.dwell.cancelDwell();
        if (
          this.sessionState.state() === 'ACTIVE_TRACKING' &&
          now - this.lastFaceDetectedMs > TRACKING_LOSS_TIMEOUT_MS
        ) {
          this.sessionState.transitionTo(
            'TRACKING_LOST',
            'Face or eyes not detected. Center your face in the camera preview with even lighting.',
          );
        }
      }

      this.overlayPoints.set(sample.overlayPoints ?? []);

      const elapsed = now - this.lastFpsUpdateMs;
      if (elapsed >= 350) {
        const fps = Math.round((this.frameCounter * 1000) / elapsed);
        const avgJitter =
          this.jitterSamples.length > 0
            ? Math.round(
                (this.jitterSamples.reduce((sum, v) => sum + v, 0) / this.jitterSamples.length) *
                  10,
              ) / 10
            : 0;

        this.telemetry.set({
          fps,
          inferenceMs: Math.round(sample.inferenceMs * 10) / 10,
          jitterPx: avgJitter,
          faceDetected: sample.faceDetected,
          isSimulated: sample.isSimulated,
          providerName: this.provider.displayName,
        });

        this.frameCounter = 0;
        this.lastFpsUpdateMs = now;
      }
    }

    this.rafId = requestAnimationFrame(() => this.loop());
  }
}
