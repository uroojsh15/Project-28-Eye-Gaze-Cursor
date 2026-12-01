import { Injectable, inject, signal } from '@angular/core';
import { SessionStateService } from '../state/session-state.service';

export type LightingStatus = 'unknown' | 'too-dark' | 'optimal' | 'too-bright';

export interface CameraDiagnostics {
  width: number;
  height: number;
  deviceLabel: string;
  lightingStatus: LightingStatus;
  averageLuminance: number;
}

/**
 * Manages browser webcam permissions, persistent background capture element (so stream
 * never drops when navigating between routes), preview binding, and lighting guidance.
 */
@Injectable({ providedIn: 'root' })
export class CameraService {
  private readonly sessionState = inject(SessionStateService);

  private stream: MediaStream | null = null;
  private internalVideo: HTMLVideoElement | null = null;
  private previewVideo: HTMLVideoElement | null = null;
  private readonly sampleCanvas =
    typeof document !== 'undefined' ? document.createElement('canvas') : null;

  readonly isActive = signal<boolean>(false);
  readonly errorMessage = signal<string | null>(null);
  readonly diagnostics = signal<CameraDiagnostics>({
    width: 0,
    height: 0,
    deviceLabel: 'None',
    lightingStatus: 'unknown',
    averageLuminance: 0,
  });

  async startCamera(previewEl?: HTMLVideoElement | null): Promise<boolean> {
    this.errorMessage.set(null);

    if (this.isActive() && this.stream) {
      if (previewEl) {
        this.attachPreview(previewEl);
      }
      return true;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      const msg =
        'Your browser does not support webcam access (getUserMedia). Use Chrome or Edge on localhost/HTTPS, or try Disclosed Simulation Mode.';
      this.errorMessage.set(msg);
      this.sessionState.transitionTo('ERROR', msg);
      return false;
    }

    this.sessionState.transitionTo(
      'REQUESTING_CAMERA',
      'Requesting webcam permission. Video stays 100% local in your browser.',
    );

    try {
      this.stopCamera(false);

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'user',
        },
        audio: false,
      });

      this.stream = stream;

      // Dedicated persistent video element owned by service so route navigation never stops tracking
      const internal = document.createElement('video');
      internal.srcObject = stream;
      internal.muted = true;
      internal.playsInline = true;
      await internal.play();
      this.internalVideo = internal;

      if (previewEl) {
        this.attachPreview(previewEl);
      }

      const track = stream.getVideoTracks()[0];
      const settings = track?.getSettings();

      if (track) {
        track.onended = () => {
          this.isActive.set(false);
          const lostMsg = 'Camera disconnected. Reconnect your webcam and press Retry Camera.';
          this.errorMessage.set(lostMsg);
          this.sessionState.transitionTo('ERROR', lostMsg);
        };
      }

      this.isActive.set(true);
      this.diagnostics.set({
        width: settings?.width ?? internal.videoWidth,
        height: settings?.height ?? internal.videoHeight,
        deviceLabel: track?.label || 'Default Webcam',
        lightingStatus: 'unknown',
        averageLuminance: 0,
      });

      this.sessionState.transitionTo(
        'CAMERA_READY',
        'Camera ready. Center your face in the frame with even front lighting.',
      );
      return true;
    } catch (err: unknown) {
      const msg = this.mapCameraError(err);
      this.errorMessage.set(msg);
      const isDenied =
        err instanceof DOMException &&
        (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError');
      this.sessionState.transitionTo(isDenied ? 'CAMERA_DENIED' : 'ERROR', msg);
      return false;
    }
  }

  attachPreview(previewEl: HTMLVideoElement): void {
    this.previewVideo = previewEl;
    if (this.stream) {
      previewEl.srcObject = this.stream;
      previewEl.muted = true;
      previewEl.playsInline = true;
      void previewEl.play().catch(() => {
        // Ignore autoplay interruption when switching routes rapidly
      });
    }
  }

  detachPreview(): void {
    if (this.previewVideo) {
      this.previewVideo.srcObject = null;
      this.previewVideo = null;
    }
  }

  stopCamera(resetState = true): void {
    if (this.stream) {
      this.stream.getTracks().forEach((track) => track.stop());
      this.stream = null;
    }
    if (this.internalVideo) {
      this.internalVideo.srcObject = null;
      this.internalVideo = null;
    }
    this.detachPreview();
    this.isActive.set(false);
    if (resetState) {
      this.sessionState.transitionTo('IDLE', 'Camera stopped.');
    }
  }

  getVideoElement(): HTMLVideoElement | null {
    return this.internalVideo;
  }

  sampleLighting(): LightingStatus {
    const video = this.internalVideo;
    if (!video || !this.sampleCanvas || video.readyState < 2 || video.videoWidth === 0) {
      return 'unknown';
    }

    const sampleW = 48;
    const sampleH = 36;
    this.sampleCanvas.width = sampleW;
    this.sampleCanvas.height = sampleH;
    const ctx = this.sampleCanvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) {
      return 'unknown';
    }

    ctx.drawImage(video, 0, 0, sampleW, sampleH);
    const pixels = ctx.getImageData(0, 0, sampleW, sampleH).data;
    let totalLum = 0;
    const count = pixels.length / 4;

    for (let i = 0; i < pixels.length; i += 4) {
      totalLum += 0.299 * pixels[i] + 0.587 * pixels[i + 1] + 0.114 * pixels[i + 2];
    }

    const avg = Math.round(totalLum / Math.max(1, count));
    let lightingStatus: LightingStatus = 'optimal';
    if (avg < 55) {
      lightingStatus = 'too-dark';
    } else if (avg > 215) {
      lightingStatus = 'too-bright';
    }

    this.diagnostics.update((curr) => ({
      ...curr,
      lightingStatus,
      averageLuminance: avg,
    }));
    return lightingStatus;
  }

  private mapCameraError(err: unknown): string {
    if (err instanceof DOMException) {
      switch (err.name) {
        case 'NotAllowedError':
        case 'PermissionDeniedError':
          return 'Camera permission was denied. Allow webcam access in your browser address bar, then click Retry Camera (or switch to Disclosed Simulation Mode).';
        case 'NotFoundError':
        case 'DevicesNotFoundError':
          return 'No webcam was detected on this device. Connect a camera or switch to Disclosed Simulation Mode.';
        case 'NotReadableError':
        case 'TrackStartError':
          return 'Your webcam is currently in use by another app (such as Zoom or Teams). Close the other app and click Retry Camera.';
        default:
          return `Could not start camera (${err.name}). Please check permissions and retry.`;
      }
    }
    return 'An unexpected camera error occurred. Please check your webcam connection and try again.';
  }
}
