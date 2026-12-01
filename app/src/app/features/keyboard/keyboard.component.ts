import { Component, computed, inject, signal } from '@angular/core';
import { GazeTargetDirective } from '../../core/dwell/gaze-target.directive';
import { TextBufferService } from '../../core/keyboard/text-buffer.service';

@Component({
  selector: 'app-keyboard',
  standalone: true,
  imports: [GazeTargetDirective],
  template: `
    <section class="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <header class="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p class="text-sm font-semibold uppercase tracking-wide text-[#30277C]">
            Screen 8 &middot; UC-02 On-Screen Keyboard
          </p>
          <h1 class="mt-1 text-3xl font-bold text-[#1F2937]">Hands-Free Gaze Typing</h1>
          <p class="mt-1 text-base text-[#4B5563]">
            Hold your gaze on any large key to type. Use quick phrases or undo to reduce eye effort.
          </p>
        </div>

        <div class="text-sm font-semibold text-[#4B5563]">
          Words: <strong class="text-[#1F2937]">{{ buffer.wordCount() }}</strong> &middot;
          Characters: <strong class="text-[#1F2937]">{{ buffer.charCount() }}</strong>
        </div>
      </header>

      <!-- High-Contrast Text Output Display -->
      <div class="rounded-2xl border-2 border-[#30277C] bg-white p-5 shadow-sm">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold uppercase tracking-wider text-[#4B5563]">
            Composed Text Output
          </span>
          @if (feedbackMessage()) {
            <span role="status" aria-live="polite" class="text-sm font-bold text-[#116B49]">
              {{ feedbackMessage() }}
            </span>
          }
        </div>
        <div
          role="textbox"
          aria-readonly="true"
          aria-label="Typed text output"
          class="mt-2 min-h-[84px] whitespace-pre-wrap break-words rounded-xl bg-[#F5F4FA] p-4 text-2xl font-medium text-[#1F2937]"
        >
          {{ buffer.text() || 'Look at the keys below to start typing...' }}
        </div>

        <!-- Quick Utility Actions (Copy, Speak, Undo, Clear) -->
        <div class="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            appGazeTarget
            gazeTargetId="kb-copy"
            (click)="copyText()"
            [disabled]="buffer.charCount() === 0"
            class="min-h-[54px] rounded-xl bg-[#30277C] px-5 py-2 text-base font-semibold text-white hover:bg-[#241D61] disabled:opacity-50"
          >
            Copy Text
          </button>

          <button
            type="button"
            appGazeTarget
            gazeTargetId="kb-speak"
            (click)="speakText()"
            [disabled]="buffer.charCount() === 0"
            class="min-h-[54px] rounded-xl border-2 border-[#30277C] bg-white px-5 py-2 text-base font-semibold text-[#30277C] hover:bg-[#F5F4FA] disabled:opacity-50"
          >
            Read Aloud
          </button>

          <button
            type="button"
            appGazeTarget
            gazeTargetId="kb-undo"
            (click)="buffer.undo()"
            [disabled]="!buffer.canUndo()"
            class="min-h-[54px] rounded-xl border-2 border-slate-400 bg-white px-5 py-2 text-base font-semibold text-[#1F2937] hover:bg-slate-100 disabled:opacity-50"
          >
            Undo
          </button>

          <button
            type="button"
            appGazeTarget
            gazeTargetId="kb-del-word"
            (click)="buffer.deleteLastWord()"
            [disabled]="buffer.charCount() === 0"
            class="min-h-[54px] rounded-xl border-2 border-slate-400 bg-white px-5 py-2 text-base font-semibold text-[#1F2937] hover:bg-slate-100 disabled:opacity-50"
          >
            Delete Word
          </button>

          <button
            type="button"
            appGazeTarget
            gazeTargetId="kb-clear"
            (click)="clearAll()"
            [disabled]="buffer.charCount() === 0"
            class="min-h-[54px] rounded-xl border-2 border-[#B91C1C] bg-white px-5 py-2 text-base font-semibold text-[#B91C1C] hover:bg-[#FEF2F2] disabled:opacity-50"
          >
            Clear All
          </button>
        </div>
      </div>

      <!-- Assistive Quick Phrases Strip -->
      <div class="mt-4 flex flex-wrap items-center gap-2">
        <span class="mr-1 text-sm font-bold text-[#4B5563]">Quick Phrases:</span>
        @for (phrase of quickPhrases; track phrase) {
          <button
            type="button"
            appGazeTarget
            [gazeTargetId]="'kb-phrase-' + phrase"
            (click)="buffer.insertPhrase(phrase)"
            class="min-h-[50px] rounded-xl border-2 border-slate-300 bg-white px-4 py-2 text-base font-semibold text-[#1F2937] hover:border-[#30277C]"
          >
            {{ phrase }}
          </button>
        }
      </div>

      <!-- Large Ergonomic Gaze Keyboard Grid (keys >= 62px tall) -->
      <div class="mt-5 space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        @for (row of activeRows(); track $index; let rowIdx = $index) {
          <div class="grid gap-2" [style.gridTemplateColumns]="'repeat(' + row.length + ', minmax(0, 1fr))'">
            @for (key of row; track key) {
              <button
                type="button"
                appGazeTarget
                [gazeTargetId]="'kb-key-' + rowIdx + '-' + key"
                (click)="pressKey(key)"
                class="flex min-h-[64px] items-center justify-center rounded-xl border-2 border-slate-300 bg-[#F5F4FA] text-xl font-bold text-[#1F2937] shadow-xs transition hover:border-[#30277C] hover:bg-white"
              >
                {{ displayKey(key) }}
              </button>
            }
          </div>
        }

        <!-- Bottom Action Row (Shift, 123/ABC, Space, Backspace) -->
        <div class="grid grid-cols-12 gap-2 pt-1">
          <button
            type="button"
            appGazeTarget
            gazeTargetId="kb-shift"
            (click)="buffer.toggleShift()"
            class="col-span-2 min-h-[64px] rounded-xl border-2 px-3 text-base font-bold transition"
            [class.border-[#30277C]]="buffer.shiftActive()"
            [class.bg-[#30277C]]="buffer.shiftActive()"
            [class.text-white]="buffer.shiftActive()"
            [class.border-slate-300]="!buffer.shiftActive()"
            [class.bg-white]="!buffer.shiftActive()"
            [class.text-[#1F2937]]="!buffer.shiftActive()"
          >
            {{ buffer.capsLock() ? 'CAPS ON' : buffer.shiftActive() ? 'Shift ON' : 'Shift' }}
          </button>

          <button
            type="button"
            appGazeTarget
            gazeTargetId="kb-mode-toggle"
            (click)="toggleNumericMode()"
            class="col-span-2 min-h-[64px] rounded-xl border-2 border-slate-300 bg-white px-3 text-base font-bold text-[#1F2937] hover:border-[#30277C]"
          >
            {{ numericMode() ? 'ABC' : '123 / ?!' }}
          </button>

          <button
            type="button"
            appGazeTarget
            gazeTargetId="kb-space"
            (click)="buffer.space()"
            class="col-span-5 min-h-[64px] rounded-xl border-2 border-[#30277C] bg-[#F5F4FA] text-lg font-bold text-[#30277C] hover:bg-white"
          >
            SPACE
          </button>

          <button
            type="button"
            appGazeTarget
            gazeTargetId="kb-backspace"
            (click)="buffer.backspace()"
            class="col-span-3 min-h-[64px] rounded-xl border-2 border-[#B91C1C] bg-white px-3 text-base font-bold text-[#B91C1C] hover:bg-[#FEF2F2]"
          >
            &larr; Backspace
          </button>
        </div>
      </div>
    </section>
  `,
})
export class KeyboardComponent {
  readonly buffer = inject(TextBufferService);

  readonly numericMode = signal<boolean>(false);
  readonly feedbackMessage = signal<string | null>(null);

  readonly quickPhrases = ['Hello', 'Thank you', 'Yes', 'No', 'Please wait', 'I need help'];

  private readonly alphaRows = [
    ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
    ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
    ['z', 'x', 'c', 'v', 'b', 'n', 'm', '.', '?'],
  ];

  private readonly numberRows = [
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
    ['-', '/', ':', ';', '(', ')', '@', '&', '"'],
    ['.', ',', '?', '!', "'", '+', '=', '%'],
  ];

  readonly activeRows = computed(() => (this.numericMode() ? this.numberRows : this.alphaRows));

  displayKey(key: string): string {
    if (this.numericMode()) return key;
    return /^[a-z]$/.test(key) && this.buffer.isUpperCase() ? key.toUpperCase() : key;
  }

  pressKey(key: string): void {
    if (!this.numericMode() && /^[a-z]$/.test(key)) {
      this.buffer.appendChar(key);
    } else {
      this.buffer.appendRaw(key);
    }
  }

  toggleNumericMode(): void {
    this.numericMode.update((v) => !v);
  }

  async copyText(): Promise<void> {
    const content = this.buffer.text();
    if (!content) return;
    try {
      await navigator.clipboard.writeText(content);
      this.flashFeedback('Copied to clipboard.');
    } catch {
      this.flashFeedback('Clipboard unavailable in this browser context.');
    }
  }

  speakText(): void {
    const content = this.buffer.text();
    if (!content) return;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(content);
      window.speechSynthesis.speak(utterance);
      this.flashFeedback('Reading aloud...');
    } else {
      this.flashFeedback('Speech synthesis not supported in this browser.');
    }
  }

  clearAll(): void {
    this.buffer.clear();
    this.flashFeedback('Text cleared.');
  }

  private flashFeedback(msg: string): void {
    this.feedbackMessage.set(msg);
    setTimeout(() => {
      if (this.feedbackMessage() === msg) {
        this.feedbackMessage.set(null);
      }
    }, 2500);
  }
}
