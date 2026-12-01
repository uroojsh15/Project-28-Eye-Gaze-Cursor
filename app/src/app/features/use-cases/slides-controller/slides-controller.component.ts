import { Component, HostListener, computed, signal } from '@angular/core';
import { GazeTargetDirective } from '../../../core/dwell/gaze-target.directive';

interface SlideItem {
  number: number;
  title: string;
  subtitle: string;
  bullets: string[];
  notes: string;
}

@Component({
  selector: 'app-slides-controller',
  standalone: true,
  imports: [GazeTargetDirective],
  template: `
    <section class="mx-auto max-w-6xl px-6 py-8">
      <header class="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p class="text-sm font-semibold uppercase tracking-wide text-[#30277C]">
            UC-03 &middot; Hands-Free Presentation Slide Controller
          </p>
          <h1 class="mt-1 text-3xl font-bold text-[#1F2937]">Gaze Slide Presenter</h1>
        </div>

        <div class="flex flex-wrap gap-2">
          <button
            type="button"
            appGazeTarget
            gazeTargetId="slides-notes-toggle"
            (click)="toggleNotes()"
            class="min-h-[52px] rounded-xl border-2 border-[#30277C] bg-white px-5 py-2 text-base font-semibold text-[#30277C] hover:bg-[#F5F4FA]"
          >
            {{ showNotes() ? 'Hide Speaker Notes' : 'Show Speaker Notes' }}
          </button>

          <button
            type="button"
            appGazeTarget
            gazeTargetId="slides-overview-toggle"
            (click)="toggleOverview()"
            class="min-h-[52px] rounded-xl border-2 border-slate-400 bg-white px-5 py-2 text-base font-semibold text-[#1F2937] hover:bg-slate-100"
          >
            {{ showOverview() ? 'Back to Slide' : 'Slide Overview' }}
          </button>
        </div>
      </header>

      @if (!showOverview()) {
        <!-- Active Slide Stage -->
        <article
          aria-live="polite"
          class="flex min-h-[360px] flex-col justify-between rounded-2xl border-2 border-[#30277C] bg-white p-8 shadow-sm sm:p-10"
        >
          <div>
            <div class="flex items-center justify-between text-sm font-bold text-[#30277C]">
              <span>Project 28 Live Presentation</span>
              <span>Slide {{ currentSlide().number }} of {{ slides.length }}</span>
            </div>

            <h2 class="mt-4 text-3xl font-bold text-[#1F2937]">{{ currentSlide().title }}</h2>
            <p class="mt-1 text-lg font-medium text-[#4B5563]">{{ currentSlide().subtitle }}</p>

            <ul class="mt-6 list-disc space-y-3 pl-6 text-xl text-[#1F2937]">
              @for (point of currentSlide().bullets; track point) {
                <li>{{ point }}</li>
              }
            </ul>
          </div>

          <!-- Progress Bar -->
          <div class="mt-8 h-2.5 w-full overflow-hidden rounded-full bg-[#F5F4FA]">
            <div
              class="h-full bg-[#30277C] transition-all duration-300"
              [style.width.%]="progressPercent()"
            ></div>
          </div>
        </article>

        <!-- Large Hands-Free Presenter Navigation Bar -->
        <div class="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <button
            type="button"
            appGazeTarget
            gazeTargetId="slides-prev"
            (click)="prev()"
            [disabled]="currentIndex() === 0"
            class="min-h-[76px] rounded-2xl border-2 border-[#30277C] bg-white px-6 py-4 text-xl font-bold text-[#30277C] hover:bg-[#F5F4FA] disabled:opacity-40"
          >
            &larr; Previous Slide
          </button>

          <button
            type="button"
            appGazeTarget
            gazeTargetId="slides-restart"
            (click)="goToSlide(0)"
            class="min-h-[76px] rounded-2xl border-2 border-slate-300 bg-white px-6 py-4 text-lg font-semibold text-[#1F2937] hover:border-[#30277C]"
          >
            Jump to Slide 1 ({{ currentIndex() + 1 }}/{{ slides.length }})
          </button>

          <button
            type="button"
            appGazeTarget
            gazeTargetId="slides-next"
            (click)="next()"
            [disabled]="currentIndex() === slides.length - 1"
            class="min-h-[76px] rounded-2xl bg-[#30277C] px-6 py-4 text-xl font-bold text-white hover:bg-[#241D61] disabled:opacity-40"
          >
            Next Slide &rarr;
          </button>
        </div>

        @if (showNotes()) {
          <aside class="mt-5 rounded-2xl border border-slate-200 bg-[#F5F4FA] p-5">
            <h3 class="text-sm font-bold uppercase tracking-wider text-[#30277C]">Speaker Notes</h3>
            <p class="mt-2 text-base text-[#1F2937]">{{ currentSlide().notes }}</p>
          </aside>
        }
      } @else {
        <!-- Slide Overview Grid -->
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          @for (slide of slides; track slide.number; let idx = $index) {
            <button
              type="button"
              appGazeTarget
              [gazeTargetId]="'slides-pick-' + slide.number"
              (click)="selectFromOverview(idx)"
              class="flex min-h-[132px] flex-col items-start justify-between rounded-2xl border-2 bg-white p-5 text-left transition hover:border-[#30277C]"
              [class.border-[#30277C]]="idx === currentIndex()"
              [class.border-slate-300]="idx !== currentIndex()"
            >
              <span class="text-xs font-bold uppercase text-[#30277C]">Slide {{ slide.number }}</span>
              <span class="mt-1 text-lg font-bold text-[#1F2937]">{{ slide.title }}</span>
              <span class="mt-2 text-sm text-[#4B5563]">{{ slide.subtitle }}</span>
            </button>
          }
        </div>
      }
    </section>
  `,
})
export class SlidesControllerComponent {
  readonly slides: SlideItem[] = [
    {
      number: 1,
      title: 'Project 28: Eye-Gaze Controlled Cursor',
      subtitle: 'Hands-Free Computing Using a Standard Webcam',
      bullets: [
        'Assistive browser application built with Angular 22, TypeScript & Tailwind CSS',
        'Enables browsing, typing, slide control, learning & games without mouse or keyboard',
        '100% local in-browser processing — zero video recorded or transmitted',
      ],
      notes: 'Introduce the accessibility problem and highlight local-first privacy right away.',
    },
    {
      number: 2,
      title: 'Gaze-to-Cursor Technical Pipeline',
      subtitle: 'Modular, Unit-Tested Angular Services',
      bullets: [
        'MediaPipe Face Landmarker extracts iris & eye-corner landmarks via local WASM',
        '9-Point regularized polynomial calibration maps raw gaze to viewport coordinates',
        'One-Euro Filter suppresses fixation jitter while preserving fast saccade response',
      ],
      notes: 'Point out that each stage is decoupled and verified by automated Vitest unit tests.',
    },
    {
      number: 3,
      title: 'Solving the Midas Touch Problem',
      subtitle: 'Predictable Dwell Selection & User Control',
      bullets: [
        'Adjustable dwell duration (400 ms – 2000 ms) with radial SVG progress ring',
        'Immediate cancellation when gaze leaves a target before completion',
        'One-step Pause/Resume (dwell or Spacebar) and post-click cooldown',
      ],
      notes: 'Demonstrate pausing and looking away mid-dwell during the live demo.',
    },
    {
      number: 4,
      title: 'Accessibility & Inclusive Design',
      subtitle: 'WCAG 2.2 AA & Universal Design Principles',
      bullets: [
        'Verified >=4.5:1 text contrast and >=3:1 UI contrast (status never colour alone)',
        'Large ergonomic dwell targets (>=56–88px) plus Target Magnification for dense bars',
        'On-screen keyboard with quick phrases, undo, and browser Read Aloud',
      ],
      notes: 'Mention how `#D94848` was darkened to `#B91C1C` to pass strict WCAG 2.2 AA contrast.',
    },
    {
      number: 5,
      title: 'Evaluation & Fitts-Style Testing',
      subtitle: 'Empirical Usability & Honest Limitations',
      bullets: [
        'Built-in Fitts-style target harness varying width (W) and distance (D) with CSV export',
        'Measures task completion, time, selection errors, fatigue ratings, and real SUS scores',
        'Honest limitations: webcam precision (~2-4 deg), lighting sensitivity, browser sandbox',
      ],
      notes: 'Emphasize that gaze Fitts metrics are interpreted cautiously compared to mouse pointing.',
    },
  ];

  readonly currentIndex = signal<number>(0);
  readonly showNotes = signal<boolean>(true);
  readonly showOverview = signal<boolean>(false);

  readonly currentSlide = computed(() => this.slides[this.currentIndex()]);
  readonly progressPercent = computed(() =>
    Math.round(((this.currentIndex() + 1) / this.slides.length) * 100),
  );

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'ArrowRight') this.next();
    if (event.key === 'ArrowLeft') this.prev();
  }

  next(): void {
    this.currentIndex.update((i) => Math.min(this.slides.length - 1, i + 1));
  }

  prev(): void {
    this.currentIndex.update((i) => Math.max(0, i - 1));
  }

  goToSlide(idx: number): void {
    this.currentIndex.set(Math.max(0, Math.min(this.slides.length - 1, idx)));
  }

  selectFromOverview(idx: number): void {
    this.goToSlide(idx);
    this.showOverview.set(false);
  }

  toggleNotes(): void {
    this.showNotes.update((v) => !v);
  }

  toggleOverview(): void {
    this.showOverview.update((v) => !v);
  }
}
