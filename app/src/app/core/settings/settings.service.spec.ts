import { beforeEach, describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, SettingsService } from './settings.service';

describe('SettingsService', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('clamps ergonomic bounds and persists locally', () => {
    const svc = new SettingsService();
    svc.update({ dwellDurationMs: 50, cursorSizePx: 200 });
    expect(svc.settings().dwellDurationMs).toBe(350);
    expect(svc.settings().cursorSizePx).toBe(72);

    // Re-instantiating loads persisted values
    const svc2 = new SettingsService();
    expect(svc2.settings().dwellDurationMs).toBe(350);
  });

  it('resets and wipes localStorage cleanly', () => {
    const svc = new SettingsService();
    svc.update({ dwellDurationMs: 1400 });
    svc.resetToDefaults();
    expect(svc.settings().dwellDurationMs).toBe(DEFAULT_SETTINGS.dwellDurationMs);
    expect(localStorage.getItem('project28_gaze_settings_v1')).toBeNull();
  });
});
