import { describe, expect, it } from 'vitest';
import {
  CalibrationSamplePair,
  CalibrationService,
  NINE_POINT_TARGETS,
} from './calibration.service';

describe('CalibrationService', () => {
  it('returns null when fewer than 6 samples are provided', () => {
    const svc = new CalibrationService();
    const res = svc.fit([
      { rawX: 0.1, rawY: 0.1, targetX: 0.1, targetY: 0.1 },
      { rawX: 0.5, rawY: 0.5, targetX: 0.5, targetY: 0.5 },
    ]);
    expect(res).toBeNull();
    expect(svc.isCalibrated()).toBe(false);
  });

  it('recovers a linear offset/scale distortion across 9 calibration points', () => {
    const svc = new CalibrationService();
    // Synthetic distortion: raw gaze is compressed into [0.25..0.75] and shifted
    const samples: CalibrationSamplePair[] = NINE_POINT_TARGETS.map((pt) => ({
      rawX: 0.25 + pt.screenX * 0.5,
      rawY: 0.2 + pt.screenY * 0.6,
      targetX: pt.screenX,
      targetY: pt.screenY,
    }));

    const model = svc.fit(samples, 1280, 720);
    expect(model).not.toBeNull();
    expect(svc.isCalibrated()).toBe(true);
    expect(model!.quality).toBe('good');
    expect(model!.meanErrorPx).toBeLessThan(30);

    // Center raw point (0.5, 0.5) should map back to screen center (~0.5, ~0.5)
    const mapped = svc.transform({ x: 0.5, y: 0.5 });
    expect(mapped.x).toBeCloseTo(0.5, 1);
    expect(mapped.y).toBeCloseTo(0.5, 1);
  });

  it('clears calibration model cleanly', () => {
    const svc = new CalibrationService();
    const samples: CalibrationSamplePair[] = NINE_POINT_TARGETS.map((pt) => ({
      rawX: pt.screenX,
      rawY: pt.screenY,
      targetX: pt.screenX,
      targetY: pt.screenY,
    }));

    svc.fit(samples);
    expect(svc.isCalibrated()).toBe(true);

    svc.clearCalibration();
    expect(svc.isCalibrated()).toBe(false);
    expect(svc.model()).toBeNull();
  });
});
