import { Injectable, computed, signal } from '@angular/core';

/**
 * Pure TypeScript text buffer backing the Gaze On-Screen Keyboard (FR-12, UC-02).
 * Independently unit-testable with shift/caps, word-delete, phrase insertion, and undo.
 */
@Injectable({ providedIn: 'root' })
export class TextBufferService {
  private readonly _text = signal<string>('');
  private readonly _previousText = signal<string | null>(null);
  readonly shiftActive = signal<boolean>(true); // Auto-capitalize start of sentence
  readonly capsLock = signal<boolean>(false);

  readonly text = this._text.asReadonly();
  readonly canUndo = computed(() => this._previousText() !== null);
  readonly charCount = computed(() => this._text().length);
  readonly wordCount = computed(() => {
    const trimmed = this._text().trim();
    return trimmed ? trimmed.split(/\s+/).length : 0;
  });

  readonly isUpperCase = computed(() => this.capsLock() || this.shiftActive());

  appendChar(char: string): void {
    this.snapshot();
    const out = this.isUpperCase() ? char.toUpperCase() : char.toLowerCase();
    this._text.update((t) => t + out);
    if (this.shiftActive() && !this.capsLock()) {
      this.shiftActive.set(false);
    }
  }

  appendRaw(raw: string): void {
    this.snapshot();
    this._text.update((t) => t + raw);
    if (raw === '.' || raw === '?' || raw === '!') {
      this.shiftActive.set(true);
    }
  }

  insertPhrase(phrase: string): void {
    this.snapshot();
    this._text.update((curr) => {
      if (!curr || curr.endsWith(' ')) {
        return curr + phrase;
      }
      return `${curr} ${phrase}`;
    });
    if (this.shiftActive() && !this.capsLock()) {
      this.shiftActive.set(false);
    }
  }

  space(): void {
    this.snapshot();
    this._text.update((t) => t + ' ');
  }

  backspace(): void {
    if (!this._text()) return;
    this.snapshot();
    this._text.update((t) => t.slice(0, -1));
  }

  deleteLastWord(): void {
    const curr = this._text();
    if (!curr) return;
    this.snapshot();
    const trimmedRight = curr.replace(/\s+$/, '');
    const lastSpaceIdx = trimmedRight.lastIndexOf(' ');
    this._text.set(lastSpaceIdx === -1 ? '' : trimmedRight.slice(0, lastSpaceIdx + 1));
  }

  clear(): void {
    if (!this._text()) return;
    this.snapshot();
    this._text.set('');
    this.shiftActive.set(true);
  }

  undo(): void {
    const prev = this._previousText();
    if (prev === null) return;
    this._text.set(prev);
    this._previousText.set(null);
  }

  toggleShift(): void {
    if (this.capsLock()) {
      this.capsLock.set(false);
      this.shiftActive.set(false);
      return;
    }
    this.shiftActive.update((v) => !v);
  }

  toggleCapsLock(): void {
    const next = !this.capsLock();
    this.capsLock.set(next);
    this.shiftActive.set(next);
  }

  private snapshot(): void {
    this._previousText.set(this._text());
  }
}
