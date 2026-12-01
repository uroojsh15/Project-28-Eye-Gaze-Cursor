import { Injectable, computed, signal } from '@angular/core';

/**
 * Direct code representation of the Project 28 State Transition Network (STN).
 * Course Guide Step 4: "the STN maps almost directly to a state machine in code."
 */
export type SessionState =
  | 'IDLE'
  | 'REQUESTING_CAMERA'
  | 'CAMERA_DENIED'
  | 'CAMERA_READY'
  | 'CALIBRATING'
  | 'ACTIVE_TRACKING'
  | 'PAUSED'
  | 'TRACKING_LOST'
  | 'ERROR';

export interface StateTransitionRecord {
  from: SessionState;
  to: SessionState;
  reason: string;
  timestamp: number;
}

@Injectable({ providedIn: 'root' })
export class SessionStateService {
  private readonly _state = signal<SessionState>('IDLE');
  private readonly _statusMessage = signal<string>('Ready to start camera setup or simulation mode.');
  private readonly _history = signal<StateTransitionRecord[]>([]);

  readonly state = this._state.asReadonly();
  readonly statusMessage = this._statusMessage.asReadonly();
  readonly history = this._history.asReadonly();

  readonly isTrackingActive = computed(() => this._state() === 'ACTIVE_TRACKING');
  readonly isPaused = computed(() => this._state() === 'PAUSED');
  readonly isTrackingLost = computed(() => this._state() === 'TRACKING_LOST');
  readonly hasError = computed(
    () => this._state() === 'CAMERA_DENIED' || this._state() === 'ERROR',
  );

  transitionTo(next: SessionState, reason: string): void {
    const current = this._state();
    if (current === next && this._statusMessage() === reason) {
      return;
    }

    this._state.set(next);
    this._statusMessage.set(reason);

    const record: StateTransitionRecord = {
      from: current,
      to: next,
      reason,
      timestamp: Date.now(),
    };
    this._history.update((items) => [record, ...items].slice(0, 25));
  }

  togglePause(): void {
    const current = this._state();
    if (current === 'ACTIVE_TRACKING' || current === 'TRACKING_LOST') {
      this.transitionTo('PAUSED', 'Gaze cursor paused by user. No selections will trigger.');
    } else if (current === 'PAUSED') {
      this.transitionTo('ACTIVE_TRACKING', 'Gaze cursor resumed.');
    }
  }

  reset(): void {
    this.transitionTo('IDLE', 'Session reset.');
  }
}
