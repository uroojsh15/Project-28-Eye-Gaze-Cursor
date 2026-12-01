import { FaceLandmarker, FilesetResolver, NormalizedLandmark } from '@mediapipe/tasks-vision';
import { EyeOverlayPoint, GazeProvider, GazeSample } from './gaze-provider.interface';

// Served locally from node_modules/@mediapipe/tasks-vision/wasm via angular.json assets
const WASM_LOCAL_ROOT = '/wasm';
const FACE_LANDMARKER_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';

// MediaPipe Face Landmarker key indices (478-point mesh including irises)
const LEFT_IRIS_CENTER = 468;
const RIGHT_IRIS_CENTER = 473;
const LEFT_EYE_OUTER = 33;
const LEFT_EYE_INNER = 133;
const LEFT_EYE_TOP = 159;
const LEFT_EYE_BOTTOM = 145;
const RIGHT_EYE_INNER = 362;
const RIGHT_EYE_OUTER = 263;
const RIGHT_EYE_TOP = 386;
const RIGHT_EYE_BOTTOM = 374;
const NOSE_TIP = 1;

/**
 * Real webcam gaze estimation provider powered by MediaPipe Face Landmarker.
 * Computes iris position relative to eye corners/lids + mild head-pose contribution.
 * 100% local in-browser WebAssembly/WebGL inference (no video leaves the device).
 */
export class MediaPipeGazeProvider implements GazeProvider {
  readonly mode = 'mediapipe' as const;
  readonly displayName = 'MediaPipe Face & Iris Landmarker (Real Webcam)';
  readonly isSimulated = false;

  private landmarker: FaceLandmarker | null = null;
  private lastVideoTime = -1;

  async initialize(): Promise<void> {
    if (this.landmarker) {
      return;
    }

    const vision = await FilesetResolver.forVisionTasks(WASM_LOCAL_ROOT);
    try {
      this.landmarker = await FaceLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: FACE_LANDMARKER_MODEL_URL,
          delegate: 'GPU',
        },
        runningMode: 'VIDEO',
        numFaces: 1,
        outputFaceBlendshapes: false,
        outputFacialTransformationMatrixes: false,
      });
    } catch {
      // Fallback cleanly to CPU delegate if WebGL/GPU delegate is unavailable
      this.landmarker = await FaceLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: FACE_LANDMARKER_MODEL_URL,
          delegate: 'CPU',
        },
        runningMode: 'VIDEO',
        numFaces: 1,
        outputFaceBlendshapes: false,
        outputFacialTransformationMatrixes: false,
      });
    }
  }

  estimate(video: HTMLVideoElement | null, timestampMs: number): GazeSample | null {
    if (!this.landmarker || !video || video.readyState < 2 || video.videoWidth === 0) {
      return null;
    }

    if (video.currentTime === this.lastVideoTime) {
      return null;
    }
    this.lastVideoTime = video.currentTime;

    const t0 = performance.now();
    const result = this.landmarker.detectForVideo(video, timestampMs);
    const inferenceMs = performance.now() - t0;

    const landmarks = result.faceLandmarks?.[0];
    if (!landmarks || landmarks.length < 474) {
      return {
        normalized: { x: 0.5, y: 0.5 },
        faceDetected: false,
        inferenceMs,
        timestampMs,
        isSimulated: false,
        overlayPoints: [],
        confidence: 0,
      };
    }

    const leftIris = landmarks[LEFT_IRIS_CENTER];
    const rightIris = landmarks[RIGHT_IRIS_CENTER];
    const lOuter = landmarks[LEFT_EYE_OUTER];
    const lInner = landmarks[LEFT_EYE_INNER];
    const lTop = landmarks[LEFT_EYE_TOP];
    const lBottom = landmarks[LEFT_EYE_BOTTOM];
    const rInner = landmarks[RIGHT_EYE_INNER];
    const rOuter = landmarks[RIGHT_EYE_OUTER];
    const rTop = landmarks[RIGHT_EYE_TOP];
    const rBottom = landmarks[RIGHT_EYE_BOTTOM];
    const nose = landmarks[NOSE_TIP];

    // Relative iris horizontal ratio [0..1] inside each eye socket
    const leftRatioX = this.safeRatio(leftIris.x, lOuter.x, lInner.x);
    const rightRatioX = this.safeRatio(rightIris.x, rInner.x, rOuter.x);
    const avgIrisX = (leftRatioX + rightRatioX) / 2;

    // Relative iris vertical ratio [0..1] inside each eye opening
    const leftRatioY = this.safeRatio(leftIris.y, lTop.y, lBottom.y);
    const rightRatioY = this.safeRatio(rightIris.y, rTop.y, rBottom.y);
    const avgIrisY = (leftRatioY + rightRatioY) / 2;

    // Combine iris ratio with gentle head-position signal (improves range before 9-point calibration)
    const headX = nose.x;
    const headY = nose.y;

    // Amplify iris displacement around center (0.5) because eye movement spans a narrow fraction of socket width
    const rawX = 0.5 + (avgIrisX - 0.5) * 2.4 + (headX - 0.5) * 0.65;
    const rawY = 0.5 + (avgIrisY - 0.5) * 2.2 + (headY - 0.5) * 0.75;

    const overlayPoints: EyeOverlayPoint[] = [
      this.toOverlay(leftIris, 'iris'),
      this.toOverlay(rightIris, 'iris'),
      this.toOverlay(lOuter, 'corner'),
      this.toOverlay(lInner, 'corner'),
      this.toOverlay(rInner, 'corner'),
      this.toOverlay(rOuter, 'corner'),
      this.toOverlay(lTop, 'lid'),
      this.toOverlay(lBottom, 'lid'),
      this.toOverlay(rTop, 'lid'),
      this.toOverlay(rBottom, 'lid'),
    ];

    return {
      normalized: {
        x: Math.min(1, Math.max(0, rawX)),
        y: Math.min(1, Math.max(0, rawY)),
      },
      faceDetected: true,
      inferenceMs,
      timestampMs,
      isSimulated: false,
      overlayPoints,
      confidence: 1,
    };
  }

  dispose(): void {
    this.landmarker?.close();
    this.landmarker = null;
    this.lastVideoTime = -1;
  }

  private safeRatio(val: number, min: number, max: number): number {
    const span = max - min;
    if (Math.abs(span) < 1e-5) {
      return 0.5;
    }
    return Math.min(1.2, Math.max(-0.2, (val - min) / span));
  }

  private toOverlay(lm: NormalizedLandmark, kind: EyeOverlayPoint['kind']): EyeOverlayPoint {
    return { x: lm.x, y: lm.y, kind };
  }
}
