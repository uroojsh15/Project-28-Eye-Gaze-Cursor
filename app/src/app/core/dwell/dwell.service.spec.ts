import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SettingsService } from '../settings/settings.service';
import { SessionStateService } from '../state/session-state.service';
import { DwellService } from './dwell.service';

describe('DwellService', () => {
  let dwell: DwellService;
  let settings: SettingsService;
  let sessionState: SessionStateService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    dwell = TestBed.inject(DwellService);
    settings = TestBed.inject(SettingsService);
    sessionState = TestBed.inject(SessionStateService);
    settings.update({ dwellDurationMs: 800, dwellCooldownMs: 500 });
    sessionState.transitionTo('ACTIVE_TRACKING', 'Ready for test');
  });

  function makeTarget(id: string): HTMLButtonElement {
    const btn = document.createElement('button');
    btn.setAttribute('data-gaze-target', 'true');
    btn.setAttribute('data-gaze-target-id', id);
    btn.textContent = 'Test Target';
    return btn;
  }

  it('triggers click when gaze dwells for full configured duration', () => {
    const btn = makeTarget('btn-1');
    const clickSpy = vi.fn();
    btn.addEventListener('click', clickSpy);

    expect(dwell.updateTarget(btn, 0)).toBe(false);
    expect(dwell.updateTarget(btn, 400)).toBe(false);
    expect(dwell.progress()).toBeCloseTo(0.5, 2);

    expect(dwell.updateTarget(btn, 800)).toBe(true);
    expect(clickSpy).toHaveBeenCalledTimes(1);
    expect(dwell.lastSelection()?.targetId).toBe('btn-1');
  });

  it('cancels dwell immediately when gaze leaves before completion (FR-11)', () => {
    const btn = makeTarget('btn-cancel');
    const clickSpy = vi.fn();
    btn.addEventListener('click', clickSpy);

    dwell.updateTarget(btn, 0);
    dwell.updateTarget(btn, 600);
    expect(dwell.progress()).toBeCloseTo(0.75, 2);

    // Gaze exits target before 800ms
    dwell.updateTarget(null, 650);
    expect(dwell.progress()).toBe(0);
    expect(dwell.hoveredTargetId()).toBeNull();
    expect(clickSpy).not.toHaveBeenCalled();
  });

  it('suppresses dwell selection when session is PAUSED', () => {
    const btn = makeTarget('btn-paused');
    const clickSpy = vi.fn();
    btn.addEventListener('click', clickSpy);

    sessionState.transitionTo('PAUSED', 'Paused by user');
    expect(dwell.updateTarget(btn, 0)).toBe(false);
    expect(dwell.updateTarget(btn, 1000)).toBe(false);
    expect(clickSpy).not.toHaveBeenCalled();
  });

  it('enforces post-click cooldown so resting gaze does not spam clicks', () => {
    const btn = makeTarget('btn-cooldown');
    const clickSpy = vi.fn();
    btn.addEventListener('click', clickSpy);

    dwell.updateTarget(btn, 0);
    expect(dwell.updateTarget(btn, 800)).toBe(true);
    expect(clickSpy).toHaveBeenCalledTimes(1);

    // Still inside 500ms cooldown at t=1100
    expect(dwell.updateTarget(btn, 1100)).toBe(false);
    expect(clickSpy).toHaveBeenCalledTimes(1);
  });
});
