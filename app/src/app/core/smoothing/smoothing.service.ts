import { Injectable, signal } from '@angular/core';

export type SmoothingMode = 'one-euro' | 'ema' | 'none';

export interface Point2D {
  x: number;
  y: number;
}

/**
 * 1D Low-Pass Filter used internally by the One-Euro Filter.
 */
class LowPassFilter {
  private initialized = false;
  private lastRaw = 0;
  private lastFiltered = 0;

  filter(value: number, alpha: number): number {
    if (!this.initialized) {
      this.initialized = true;
      this.lastRaw = value;
      this.lastFiltered = value;
      return value;
    }
    const clampedAlpha = Math.min(1, Math.max(0.001, alpha));
    const filtered = clampedAlpha * value + (1 - clampedAlpha) * this.lastFiltered;
    this.lastRaw = value;
    this.lastFiltered = filtered;
    return filtered;
  }

  getLastRaw(): number {
    return this.lastRaw;
  }

  isInitialized(): boolean {
    return this.initialized;
  }

  reset(): void {
    this.initialized = false;
    this.lastRaw = 0;
    this.lastFiltered = 0;
  }
}

/**
 * One-Euro Filter (Casiez et al., CHI 2012):
 * Smooths micro-jitter during fixation while keeping low latency during fast gaze shifts.
 */
class OneEuro1D {
  private readonly xFilter = new LowPassFilter();
  private readonly dxFilter = new LowPassFilter();
  private lastTimestampMs: number | null = null;

  constructor(
    private minCutoff: number,
    private beta: number,
    private dCutoff: number,
  ) {}

  private alpha(cutoff: number, dtSec: number): number {
    const tau = 1 / (2 * Math.PI * cutoff);
    return 1 / (1 + tau / dtSec);
  }

  filter(value: number, timestampMs: number): number {
    if (this.lastTimestampMs === null || !this.xFilter.isInitialized()) {
      this.lastTimestampMs = timestampMs;
      return this.xFilter.filter(value, 1);
    }

    const dtSec = Math.max(0.001, (timestampMs - this.lastTimestampMs) / 1000);
    this.lastTimestampMs = timestampMs;

    const rawDerivative = (value - this.xFilter.getLastRaw()) / dtSec;
    const filteredDerivative = this.dxFilter.filter(
      rawDerivative,
      this.alpha(this.dCutoff, dtSec),
    );
    const adaptiveCutoff = this.minCutoff + this.beta * Math.abs(filteredDerivative);
    return this.xFilter.filter(value, this.alpha(adaptiveCutoff, dtSec));
  }

  updateParams(minCutoff: number, beta: number, dCutoff: number): void {
    this.minCutoff = minCutoff;
    this.beta = beta;
    this.dCutoff = dCutoff;
  }

  reset(): void {
    this.lastTimestampMs = null;
    this.xFilter.reset();
    this.dxFilter.reset();
  }
}

@Injectable({ providedIn: 'root' })
export class SmoothingService {
  readonly mode = signal<SmoothingMode>('one-euro');
  readonly minCutoff = signal<number>(1.0); // Hz — lower = smoother when stationary
  readonly beta = signal<number>(0.015); // Higher = less lag on fast eye jumps
  readonly emaAlpha = signal<number>(0.22);

  private readonly oneEuroX = new OneEuro1D(1.0, 0.015, 1.0);
  private readonly oneEuroY = new OneEuro1D(1.0, 0.015, 1.0);
  private emaLast: Point2D | null = null;

  setMode(mode: SmoothingMode): void {
    this.mode.set(mode);
    this.reset();
  }

  setOneEuroParams(minCutoff: number, beta: number): void {
    const safeCutoff = Math.max(0.1, Math.min(5, minCutoff));
    const safeBeta = Math.max(0, Math.min(0.2, beta));
    this.minCutoff.set(safeCutoff);
    this.beta.set(safeBeta);
    this.oneEuroX.updateParams(safeCutoff, safeBeta, 1.0);
    this.oneEuroY.updateParams(safeCutoff, safeBeta, 1.0);
  }

  setEmaAlpha(alpha: number): void {
    this.emaAlpha.set(Math.max(0.05, Math.min(0.95, alpha)));
  }

  smooth(raw: Point2D, timestampMs: number): Point2D {
    const activeMode = this.mode();
    if (activeMode === 'none') {
      return { x: raw.x, y: raw.y };
    }

    if (activeMode === 'ema') {
      if (!this.emaLast) {
        this.emaLast = { x: raw.x, y: raw.y };
        return { ...this.emaLast };
      }
      const a = this.emaAlpha();
      this.emaLast = {
        x: a * raw.x + (1 - a) * this.emaLast.x,
        y: a * raw.y + (1 - a) * this.emaLast.y,
      };
      return { ...this.emaLast };
    }

    return {
      x: this.oneEuroX.filter(raw.x, timestampMs),
      y: this.oneEuroY.filter(raw.y, timestampMs),
    };
  }

  reset(): void {
    this.oneEuroX.reset();
    this.oneEuroY.reset();
    this.emaLast = null;
  }
}
