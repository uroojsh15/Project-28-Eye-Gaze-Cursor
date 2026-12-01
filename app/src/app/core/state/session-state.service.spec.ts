import { describe, expect, it } from 'vitest';
import { SessionStateService } from './session-state.service';

describe('SessionStateService (STN State Machine)', () => {
  it('starts in IDLE and records state transitions', () => {
    const stn = new SessionStateService();
    expect(stn.state()).toBe('IDLE');

    stn.transitionTo('REQUESTING_CAMERA', 'Asking permission');
    stn.transitionTo('CAMERA_READY', 'Stream active');
    stn.transitionTo('ACTIVE_TRACKING', 'Tracking running');

    expect(stn.state()).toBe('ACTIVE_TRACKING');
    expect(stn.isTrackingActive()).toBe(true);
    expect(stn.history().length).toBe(3);
    expect(stn.history()[0].from).toBe('CAMERA_READY');
    expect(stn.history()[0].to).toBe('ACTIVE_TRACKING');
  });

  it('toggles between ACTIVE_TRACKING and PAUSED safely', () => {
    const stn = new SessionStateService();
    stn.transitionTo('ACTIVE_TRACKING', 'Running');

    stn.togglePause();
    expect(stn.state()).toBe('PAUSED');
    expect(stn.isPaused()).toBe(true);

    stn.togglePause();
    expect(stn.state()).toBe('ACTIVE_TRACKING');
    expect(stn.isTrackingActive()).toBe(true);
  });

  it('flags CAMERA_DENIED as an error state', () => {
    const stn = new SessionStateService();
    stn.transitionTo('CAMERA_DENIED', 'Permission denied');
    expect(stn.hasError()).toBe(true);
  });
});
