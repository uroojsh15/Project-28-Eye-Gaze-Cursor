import { GazeProvider, GazeSample } from './gaze-provider.interface';

/**
 * Explicitly disclosed Simulation Provider (Mouse Proxy — NOT real eye tracking).
 * Used for Wizard-of-Oz prototype validation, UI testing without a webcam, and deterministic QA.
 */
export class SimulatedGazeProvider implements GazeProvider {
  readonly mode = 'simulated' as const;
  readonly displayName = 'Simulated Gaze (Mouse Proxy — Not Real Tracking)';
  readonly isSimulated = true;

  private lastNormalized = { x: 0.5, y: 0.5 };
  private readonly pointerHandler = (event: PointerEvent) => {
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    this.lastNormalized = {
      x: Math.min(1, Math.max(0, event.clientX / w)),
      y: Math.min(1, Math.max(0, event.clientY / h)),
    };
  };

  async initialize(): Promise<void> {
    if (typeof window !== 'undefined') {
      window.addEventListener('pointermove', this.pointerHandler, { passive: true });
    }
  }

  estimate(_video: HTMLVideoElement | null, timestampMs: number): GazeSample {
    return {
      normalized: { ...this.lastNormalized },
      faceDetected: true,
      inferenceMs: 0.1,
      timestampMs,
      isSimulated: true,
      overlayPoints: [],
      confidence: 1,
    };
  }

  dispose(): void {
    if (typeof window !== 'undefined') {
      window.removeEventListener('pointermove', this.pointerHandler);
    }
  }
}
