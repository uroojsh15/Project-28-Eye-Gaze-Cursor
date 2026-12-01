import { describe, expect, it } from 'vitest';
import { CoordinateMapperService } from './coordinate-mapper.service';

describe('CoordinateMapperService', () => {
  it('mirrors horizontal coordinates by default for webcam selfie orientation', () => {
    const mapper = new CoordinateMapperService();
    const mapped = mapper.mapToViewport({ x: 0.2, y: 0.5 }, { width: 1000, height: 800 }, true);
    expect(mapped).toEqual({ x: 800, y: 400 });
  });

  it('skips mirroring when applyMirror is false (e.g. Disclosed Simulation Mode)', () => {
    const mapper = new CoordinateMapperService();
    const mapped = mapper.mapToViewport({ x: 0.2, y: 0.25 }, { width: 1000, height: 800 }, false);
    expect(mapped).toEqual({ x: 200, y: 200 });
  });

  it('clamps out-of-bounds coordinates safely inside viewport', () => {
    const mapper = new CoordinateMapperService();
    mapper.updateConfig({ mirrorX: false, gainX: 2.0, gainY: 2.0 });
    const mapped = mapper.mapToViewport({ x: 1.0, y: -0.5 }, { width: 1280, height: 720 }, true);
    expect(mapped).toEqual({ x: 1280, y: 0 });
  });
});
