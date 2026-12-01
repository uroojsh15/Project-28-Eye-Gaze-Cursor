import { describe, expect, it } from 'vitest';
import { SmoothingService } from './smoothing.service';

describe('SmoothingService', () => {
  it('passes coordinates unchanged when mode is none', () => {
    const svc = new SmoothingService();
    svc.setMode('none');
    expect(svc.smooth({ x: 320, y: 240 }, 100)).toEqual({ x: 320, y: 240 });
    expect(svc.smooth({ x: 340, y: 210 }, 133)).toEqual({ x: 340, y: 210 });
  });

  it('attenuates high-frequency fixation jitter in one-euro mode', () => {
    const svc = new SmoothingService();
    svc.setMode('one-euro');
    svc.setOneEuroParams(0.8, 0.005);

    // Initialize at (500, 500), then apply +/-15px frame-to-frame noise at 30fps
    svc.smooth({ x: 500, y: 500 }, 0);
    const out1 = svc.smooth({ x: 515, y: 485 }, 33);
    const out2 = svc.smooth({ x: 485, y: 515 }, 66);

    // Smoothed displacement must stay much smaller than raw +/-15px jump
    expect(Math.abs(out1.x - 500)).toBeLessThan(8);
    expect(Math.abs(out2.x - 500)).toBeLessThan(8);
  });

  it('smooths coordinates in EMA mode and resets cleanly', () => {
    const svc = new SmoothingService();
    svc.setMode('ema');
    svc.setEmaAlpha(0.2);

    expect(svc.smooth({ x: 100, y: 100 }, 0)).toEqual({ x: 100, y: 100 });
    const next = svc.smooth({ x: 200, y: 200 }, 33);
    expect(next.x).toBeCloseTo(120, 5);
    expect(next.y).toBeCloseTo(120, 5);

    svc.reset();
    expect(svc.smooth({ x: 400, y: 300 }, 66)).toEqual({ x: 400, y: 300 });
  });
});
