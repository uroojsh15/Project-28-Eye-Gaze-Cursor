import { Injectable, signal } from '@angular/core';
import { Point2D } from '../smoothing/smoothing.service';

export interface ViewportSize {
  width: number;
  height: number;
}

export interface MappingConfig {
  mirrorX: boolean;
  gainX: number;
  gainY: number;
  offsetX: number;
  offsetY: number;
}

/**
 * Projects normalized gaze estimates [0..1] onto usable screen coordinates.
 * Sprint 3 will extend this with a 9-point polynomial calibration transform.
 */
@Injectable({ providedIn: 'root' })
export class CoordinateMapperService {
  readonly config = signal<MappingConfig>({
    mirrorX: true,
    gainX: 1.0,
    gainY: 1.0,
    offsetX: 0,
    offsetY: 0,
  });

  updateConfig(partial: Partial<MappingConfig>): void {
    this.config.update((curr) => ({ ...curr, ...partial }));
  }

  mapToViewport(normalized: Point2D, viewport: ViewportSize, applyMirror = true): Point2D {
    const cfg = this.config();
    const baseNx = applyMirror && cfg.mirrorX ? 1 - normalized.x : normalized.x;

    // Expand around center (0.5, 0.5) using gain and offset
    const adjustedNx = 0.5 + (baseNx - 0.5) * cfg.gainX + cfg.offsetX;
    const adjustedNy = 0.5 + (normalized.y - 0.5) * cfg.gainY + cfg.offsetY;

    const clampedNx = Math.min(1, Math.max(0, adjustedNx));
    const clampedNy = Math.min(1, Math.max(0, adjustedNy));

    return {
      x: Math.round(clampedNx * Math.max(1, viewport.width)),
      y: Math.round(clampedNy * Math.max(1, viewport.height)),
    };
  }
}
