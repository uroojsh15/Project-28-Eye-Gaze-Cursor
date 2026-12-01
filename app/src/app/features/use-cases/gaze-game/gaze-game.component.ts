import { Component, computed, signal } from '@angular/core';
import { GazeTargetDirective } from '../../../core/dwell/gaze-target.directive';

const TOTAL_ROUNDS = 10;

@Component({
  selector: 'app-gaze-game',
  standalone: true,
  imports: [GazeTargetDirective],
  template: `
    <section class="mx-auto max-w-5xl px-6 py-8">
      <header class="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p class="text-sm font-semibold uppercase tracking-wide text-[#30277C]">
            UC-05 &middot; Simple Gaze-Controlled Game
          </p>
          <h1 class="mt-1 text-3xl font-bold text-[#1F2937]">Gaze Target Challenge</h1>
          <p class="mt-1 text-base text-[#4B5563]">
            Practise gaze precision by dwelling on the highlighted <strong>HIT TARGET</strong> tile
            across {{ totalRounds }} rounds.
          </p>
        </div>

        <button
          type="button"
          appGazeTarget
          gazeTargetId="game-start-btn"
          (click)="startGame()"
          class="min-h-[54px] rounded-xl bg-[#30277C] px-6 py-3 text-base font-bold text-white hover:bg-[#241D61]"
        >
          {{ isPlaying() ? 'Restart Game' : 'Start New Game' }}
        </button>
      </header>

      <!-- Scoreboard -->
      <dl class="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div class="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <dt class="text-xs font-bold uppercase text-[#4B5563]">Round</dt>
          <dd class="mt-1 text-2xl font-bold text-[#30277C]">
            {{ Math.min(round(), totalRounds) }} / {{ totalRounds }}
          </dd>
        </div>
        <div class="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <dt class="text-xs font-bold uppercase text-[#4B5563]">Hits</dt>
          <dd class="mt-1 text-2xl font-bold text-[#116B49]">{{ hits() }}</dd>
        </div>
        <div class="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <dt class="text-xs font-bold uppercase text-[#4B5563]">Off-Target Clicks</dt>
          <dd class="mt-1 text-2xl font-bold text-[#B91C1C]">{{ misses() }}</dd>
        </div>
        <div class="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <dt class="text-xs font-bold uppercase text-[#4B5563]">Avg Hit Time</dt>
          <dd class="mt-1 text-2xl font-bold text-[#1F2937]">{{ avgTimeMs() }} ms</dd>
        </div>
      </dl>

      @if (finished()) {
        <div
          role="status"
          aria-live="polite"
          class="mb-6 rounded-2xl border-2 border-[#116B49] bg-[#ECFDF5] p-6 text-[#116B49]"
        >
          <h2 class="text-2xl font-bold">Round Complete!</h2>
          <p class="mt-1 text-base text-[#1F2937]">
            You hit <strong>{{ hits() }} / {{ totalRounds }}</strong> targets with
            <strong>{{ misses() }}</strong> off-target clicks and an average selection time of
            <strong>{{ avgTimeMs() }} ms</strong>.
          </p>
        </div>
      }

      <!-- 3x3 Accessible Target Grid -->
      <div class="grid grid-cols-3 gap-4">
        @for (cell of cells; track cell) {
          <button
            type="button"
            appGazeTarget
            [gazeTargetId]="'game-cell-' + cell"
            (click)="onCellSelected(cell)"
            [disabled]="!isPlaying()"
            class="flex min-h-[128px] flex-col items-center justify-center rounded-2xl border-3 p-4 text-center transition disabled:opacity-60"
            [class.border-[#116B49]]="isPlaying() && activeCell() === cell"
            [class.bg-[#116B49]]="isPlaying() && activeCell() === cell"
            [class.text-white]="isPlaying() && activeCell() === cell"
            [class.border-slate-300]="!isPlaying() || activeCell() !== cell"
            [class.bg-white]="!isPlaying() || activeCell() !== cell"
            [class.text-[#4B5563]]="!isPlaying() || activeCell() !== cell"
          >
            @if (isPlaying() && activeCell() === cell) {
              <span class="text-xl font-bold">HIT TARGET</span>
              <span class="mt-1 text-sm font-medium opacity-90">Tile {{ cell + 1 }}</span>
            } @else {
              <span class="text-base font-semibold">Tile {{ cell + 1 }}</span>
            }
          </button>
        }
      </div>
    </section>
  `,
})
export class GazeGameComponent {
  readonly Math = Math;
  readonly totalRounds = TOTAL_ROUNDS;
  readonly cells = [0, 1, 2, 3, 4, 5, 6, 7, 8];

  readonly isPlaying = signal<boolean>(false);
  readonly finished = signal<boolean>(false);
  readonly round = signal<number>(0);
  readonly activeCell = signal<number>(4);
  readonly hits = signal<number>(0);
  readonly misses = signal<number>(0);
  readonly hitTimesMs = signal<number[]>([]);

  private roundStartMs = 0;

  readonly avgTimeMs = computed(() => {
    const times = this.hitTimesMs();
    if (times.length === 0) return 0;
    return Math.round(times.reduce((a, b) => a + b, 0) / times.length);
  });

  startGame(): void {
    this.isPlaying.set(true);
    this.finished.set(false);
    this.round.set(1);
    this.hits.set(0);
    this.misses.set(0);
    this.hitTimesMs.set([]);
    this.pickNextCell(-1);
  }

  onCellSelected(cellIndex: number): void {
    if (!this.isPlaying()) return;

    if (cellIndex === this.activeCell()) {
      const elapsed = Math.round(performance.now() - this.roundStartMs);
      this.hits.update((h) => h + 1);
      this.hitTimesMs.update((list) => [...list, elapsed]);

      if (this.round() >= this.totalRounds) {
        this.isPlaying.set(false);
        this.finished.set(true);
      } else {
        this.round.update((r) => r + 1);
        this.pickNextCell(cellIndex);
      }
    } else {
      this.misses.update((m) => m + 1);
    }
  }

  private pickNextCell(exclude: number): void {
    const candidates = this.cells.filter((c) => c !== exclude);
    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    this.activeCell.set(chosen);
    this.roundStartMs = performance.now();
  }
}
