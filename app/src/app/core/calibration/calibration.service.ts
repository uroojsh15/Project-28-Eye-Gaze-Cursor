import { Injectable, signal } from '@angular/core';
import { Point2D } from '../smoothing/smoothing.service';

export interface CalibrationPointTarget {
  id: number;
  label: string;
  /** Target screen position normalized in [0..1] */
  screenX: number;
  screenY: number;
}

export interface CalibrationSamplePair {
  rawX: number;
  rawY: number;
  targetX: number;
  targetY: number;
}

export interface CalibrationModel {
  /** Weights for feature vector [1, gx, gy, gx*gx, gx*gy, gy*gy] */
  weightsX: number[];
  weightsY: number[];
  meanErrorNormalized: number;
  meanErrorPx: number;
  sampleCount: number;
  quality: 'good' | 'fair' | 'poor';
  calibratedAt: number;
}

/** Standard 3x3 calibration grid with comfortable edge margins (10%..90%) */
export const NINE_POINT_TARGETS: CalibrationPointTarget[] = [
  { id: 1, label: 'Top-Left', screenX: 0.1, screenY: 0.12 },
  { id: 2, label: 'Top-Center', screenX: 0.5, screenY: 0.12 },
  { id: 3, label: 'Top-Right', screenX: 0.9, screenY: 0.12 },
  { id: 4, label: 'Middle-Left', screenX: 0.1, screenY: 0.5 },
  { id: 5, label: 'Center', screenX: 0.5, screenY: 0.5 },
  { id: 6, label: 'Middle-Right', screenX: 0.9, screenY: 0.5 },
  { id: 7, label: 'Bottom-Left', screenX: 0.1, screenY: 0.88 },
  { id: 8, label: 'Bottom-Center', screenX: 0.5, screenY: 0.88 },
  { id: 9, label: 'Bottom-Right', screenX: 0.9, screenY: 0.88 },
];

const RIDGE_LAMBDA = 0.002;

/**
 * Fits a regularized 2nd-order polynomial regression mapping raw normalized gaze features
 * onto screen coordinates (FR-04, FR-05, FR-16). Pure TypeScript & unit-testable.
 */
@Injectable({ providedIn: 'root' })
export class CalibrationService {
  readonly model = signal<CalibrationModel | null>(null);
  readonly isCalibrated = signal<boolean>(false);

  /**
   * Builds polynomial feature vector phi(x, y) = [1, x, y, x^2, x*y, y^2].
   */
  private features(x: number, y: number): number[] {
    return [1, x, y, x * x, x * y, y * y];
  }

  /**
   * Fits a calibration model from collected (rawGaze -> targetScreen) sample pairs.
   */
  fit(samples: CalibrationSamplePair[], viewportWidth = 1280, viewportHeight = 720): CalibrationModel | null {
    if (samples.length < 6) {
      return null;
    }

    const dim = 6;
    const xtx: number[][] = Array.from({ length: dim }, () => Array(dim).fill(0));
    const xtyX: number[] = Array(dim).fill(0);
    const xtyY: number[] = Array(dim).fill(0);

    for (const s of samples) {
      const f = this.features(s.rawX, s.rawY);
      for (let i = 0; i < dim; i++) {
        xtyX[i] += f[i] * s.targetX;
        xtyY[i] += f[i] * s.targetY;
        for (let j = 0; j < dim; j++) {
          xtx[i][j] += f[i] * f[j];
        }
      }
    }

    // Apply Ridge regularization (skip bias term i = 0) for numerical stability
    for (let i = 1; i < dim; i++) {
      xtx[i][i] += RIDGE_LAMBDA;
    }

    const weightsX = this.solveLinearSystem(xtx, xtyX);
    const weightsY = this.solveLinearSystem(xtx, xtyY);
    if (!weightsX || !weightsY) {
      return null;
    }

    // Evaluate training residual error in normalized and pixel units
    let totalNormErr = 0;
    let totalPxErr = 0;
    for (const s of samples) {
      const pred = this.evaluateWithWeights(s.rawX, s.rawY, weightsX, weightsY);
      const dx = pred.x - s.targetX;
      const dy = pred.y - s.targetY;
      totalNormErr += Math.hypot(dx, dy);
      totalPxErr += Math.hypot(dx * viewportWidth, dy * viewportHeight);
    }

    const meanErrorNormalized = Math.round((totalNormErr / samples.length) * 1000) / 1000;
    const meanErrorPx = Math.round(totalPxErr / samples.length);

    let quality: CalibrationModel['quality'] = 'poor';
    if (meanErrorPx <= 65) {
      quality = 'good';
    } else if (meanErrorPx <= 115) {
      quality = 'fair';
    }

    const fitted: CalibrationModel = {
      weightsX,
      weightsY,
      meanErrorNormalized,
      meanErrorPx,
      sampleCount: samples.length,
      quality,
      calibratedAt: Date.now(),
    };

    this.model.set(fitted);
    this.isCalibrated.set(true);
    return fitted;
  }

  /**
   * Transforms a raw normalized gaze point using the active calibration model.
   * Returns input unchanged if uncalibrated.
   */
  transform(raw: Point2D): Point2D {
    const active = this.model();
    if (!active) {
      return raw;
    }
    return this.evaluateWithWeights(raw.x, raw.y, active.weightsX, active.weightsY);
  }

  clearCalibration(): void {
    this.model.set(null);
    this.isCalibrated.set(false);
  }

  private evaluateWithWeights(x: number, y: number, wx: number[], wy: number[]): Point2D {
    const f = this.features(x, y);
    let outX = 0;
    let outY = 0;
    for (let i = 0; i < f.length; i++) {
      outX += f[i] * wx[i];
      outY += f[i] * wy[i];
    }
    return {
      x: Math.min(1, Math.max(0, outX)),
      y: Math.min(1, Math.max(0, outY)),
    };
  }

  /**
   * Solves A * w = b via Gaussian elimination with partial pivoting.
   */
  private solveLinearSystem(matrix: number[][], rhs: number[]): number[] | null {
    const n = rhs.length;
    const aug = matrix.map((row, i) => [...row, rhs[i]]);

    for (let col = 0; col < n; col++) {
      // Partial pivoting
      let pivotRow = col;
      let maxAbs = Math.abs(aug[col][col]);
      for (let r = col + 1; r < n; r++) {
        if (Math.abs(aug[r][col]) > maxAbs) {
          maxAbs = Math.abs(aug[r][col]);
          pivotRow = r;
        }
      }

      if (maxAbs < 1e-10) {
        return null;
      }

      if (pivotRow !== col) {
        [aug[col], aug[pivotRow]] = [aug[pivotRow], aug[col]];
      }

      const pivotVal = aug[col][col];
      for (let j = col; j <= n; j++) {
        aug[col][j] /= pivotVal;
      }

      for (let r = 0; r < n; r++) {
        if (r !== col) {
          const factor = aug[r][col];
          for (let j = col; j <= n; j++) {
            aug[r][j] -= factor * aug[col][j];
          }
        }
      }
    }

    return aug.map((row) => row[n]);
  }
}
