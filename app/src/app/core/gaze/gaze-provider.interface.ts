import { Point2D } from '../smoothing/smoothing.service';

export type GazeTrackingMode = 'mediapipe' | 'simulated';

export interface EyeOverlayPoint {
  x: number; // Normalized [0..1] within video frame
  y: number;
  kind: 'iris' | 'corner' | 'lid';
}

export interface GazeSample {
  /** Normalized horizontal & vertical gaze estimate in [0..1] */
  normalized: Point2D;
  /** Whether a face and both eyes were confidently detected */
  faceDetected: boolean;
  /** Processing time for this single frame in milliseconds */
  inferenceMs: number;
  /** Timestamp from performance.now() */
  timestampMs: number;
  /** Explicitly true whenever simulated mouse proxy is used */
  isSimulated: boolean;
  /** Optional eye/iris landmarks for live preview verification canvas */
  overlayPoints?: EyeOverlayPoint[];
  /** Optional diagnostic note (e.g. eye-openness or glasses warning) */
  confidence?: number;
}

export interface GazeProvider {
  readonly mode: GazeTrackingMode;
  readonly displayName: string;
  readonly isSimulated: boolean;

  initialize(): Promise<void>;
  estimate(video: HTMLVideoElement | null, timestampMs: number): GazeSample | null;
  dispose(): void;
}
