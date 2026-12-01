import { Component, computed, signal } from '@angular/core';
import { GazeTargetDirective } from '../../../core/dwell/gaze-target.directive';

interface QuizQuestion {
  id: number;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

@Component({
  selector: 'app-learning-platform',
  standalone: true,
  imports: [GazeTargetDirective],
  template: `
    <section class="mx-auto max-w-5xl px-6 py-8">
      <header class="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p class="text-sm font-semibold uppercase tracking-wide text-[#30277C]">
            UC-04 &middot; Hands-Free Learning Platform
          </p>
          <h1 class="mt-1 text-3xl font-bold text-[#1F2937]">
            HCI Accessibility Micro-Course &amp; Quiz
          </h1>
          <p class="mt-1 text-base text-[#4B5563]">
            Read short modules and answer quiz checks using hands-free gaze dwell selection.
          </p>
        </div>

        <div class="flex gap-2">
          <button
            type="button"
            appGazeTarget
            gazeTargetId="learn-tab-lesson"
            (click)="mode.set('lesson')"
            class="min-h-[52px] rounded-xl border-2 px-5 py-2 text-base font-bold transition"
            [class.border-[#30277C]]="mode() === 'lesson'"
            [class.bg-[#30277C]]="mode() === 'lesson'"
            [class.text-white]="mode() === 'lesson'"
            [class.border-slate-300]="mode() !== 'lesson'"
            [class.bg-white]="mode() !== 'lesson'"
            [class.text-[#1F2937]]="mode() !== 'lesson'"
          >
            Lessons (3)
          </button>

          <button
            type="button"
            appGazeTarget
            gazeTargetId="learn-tab-quiz"
            (click)="mode.set('quiz')"
            class="min-h-[52px] rounded-xl border-2 px-5 py-2 text-base font-bold transition"
            [class.border-[#30277C]]="mode() === 'quiz'"
            [class.bg-[#30277C]]="mode() === 'quiz'"
            [class.text-white]="mode() === 'quiz'"
            [class.border-slate-300]="mode() !== 'quiz'"
            [class.bg-white]="mode() !== 'quiz'"
            [class.text-[#1F2937]]="mode() !== 'quiz'"
          >
            Quiz Check ({{ score() }}/{{ questions.length }})
          </button>
        </div>
      </header>

      @if (mode() === 'lesson') {
        <div class="grid grid-cols-1 gap-4 md:grid-cols-3">
          @for (lesson of lessons; track lesson.id; let idx = $index) {
            <button
              type="button"
              appGazeTarget
              [gazeTargetId]="'learn-lesson-' + lesson.id"
              (click)="activeLessonIndex.set(idx)"
              class="min-h-[68px] rounded-2xl border-2 p-4 text-left text-base font-bold transition"
              [class.border-[#30277C]]="activeLessonIndex() === idx"
              [class.bg-[#30277C]]="activeLessonIndex() === idx"
              [class.text-white]="activeLessonIndex() === idx"
              [class.border-slate-300]="activeLessonIndex() !== idx"
              [class.bg-white]="activeLessonIndex() !== idx"
              [class.text-[#1F2937]]="activeLessonIndex() !== idx"
            >
              Module {{ idx + 1 }}: {{ lesson.title }}
            </button>
          }
        </div>

        <article class="mt-5 rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
          <h2 class="text-2xl font-bold text-[#1F2937]">{{ activeLesson().title }}</h2>
          <p class="mt-3 max-w-[68ch] text-lg leading-relaxed text-[#1F2937]">
            {{ activeLesson().body }}
          </p>
          <div class="mt-5 rounded-xl bg-[#F5F4FA] p-4">
            <strong class="text-sm uppercase text-[#30277C]">Key Takeaway:</strong>
            <p class="mt-1 text-base text-[#1F2937]">{{ activeLesson().takeaway }}</p>
          </div>

          <div class="mt-6 flex flex-wrap gap-3">
            @if (activeLessonIndex() < lessons.length - 1) {
              <button
                type="button"
                appGazeTarget
                gazeTargetId="learn-next-lesson"
                (click)="activeLessonIndex.set(activeLessonIndex() + 1)"
                class="min-h-[56px] rounded-xl bg-[#30277C] px-6 py-3 text-base font-bold text-white hover:bg-[#241D61]"
              >
                Next Module &rarr;
              </button>
            } @else {
              <button
                type="button"
                appGazeTarget
                gazeTargetId="learn-start-quiz"
                (click)="mode.set('quiz')"
                class="min-h-[56px] rounded-xl bg-[#116B49] px-6 py-3 text-base font-bold text-white hover:bg-[#0D563B]"
              >
                Start Hands-Free Quiz &rarr;
              </button>
            }
          </div>
        </article>
      } @else {
        <!-- Quiz Mode -->
        <div class="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-sm font-bold uppercase text-[#30277C]">
              Question {{ quizIndex() + 1 }} of {{ questions.length }}
            </span>
            <span class="rounded-lg bg-[#F5F4FA] px-3 py-1 text-sm font-bold text-[#1F2937]">
              Score: {{ score() }} / {{ questions.length }}
            </span>
          </div>

          <h2 class="mt-3 text-2xl font-bold text-[#1F2937]">{{ currentQuestion().prompt }}</h2>

          <div class="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            @for (opt of currentQuestion().options; track opt; let idx = $index) {
              <button
                type="button"
                appGazeTarget
                [gazeTargetId]="'quiz-opt-' + currentQuestion().id + '-' + idx"
                (click)="selectAnswer(idx)"
                class="flex min-h-[76px] items-center justify-between rounded-2xl border-2 p-5 text-left text-lg font-semibold transition"
                [class.border-[#116B49]]="selectedOption() === idx && idx === currentQuestion().correctIndex"
                [class.bg-[#ECFDF5]]="selectedOption() === idx && idx === currentQuestion().correctIndex"
                [class.text-[#116B49]]="selectedOption() === idx && idx === currentQuestion().correctIndex"
                [class.border-[#B91C1C]]="selectedOption() === idx && idx !== currentQuestion().correctIndex"
                [class.bg-[#FEF2F2]]="selectedOption() === idx && idx !== currentQuestion().correctIndex"
                [class.text-[#B91C1C]]="selectedOption() === idx && idx !== currentQuestion().correctIndex"
                [class.border-slate-300]="selectedOption() !== idx"
                [class.bg-[#F5F4FA]]="selectedOption() !== idx"
                [class.text-[#1F2937]]="selectedOption() !== idx"
              >
                <span>{{ opt }}</span>
              </button>
            }
          </div>

          @if (selectedOption() !== null) {
            <div
              role="status"
              aria-live="polite"
              class="mt-5 rounded-xl border-2 p-4"
              [class.border-[#116B49]]="isCurrentCorrect()"
              [class.bg-[#ECFDF5]]="isCurrentCorrect()"
              [class.text-[#116B49]]="isCurrentCorrect()"
              [class.border-[#B91C1C]]="!isCurrentCorrect()"
              [class.bg-[#FEF2F2]]="!isCurrentCorrect()"
              [class.text-[#B91C1C]]="!isCurrentCorrect()"
            >
              <p class="text-base font-bold">
                {{ isCurrentCorrect() ? 'Correct!' : 'Not quite — review the explanation:' }}
              </p>
              <p class="mt-1 text-base text-[#1F2937]">{{ currentQuestion().explanation }}</p>
            </div>
          }

          <div class="mt-6 flex flex-wrap gap-3">
            @if (quizIndex() < questions.length - 1) {
              <button
                type="button"
                appGazeTarget
                gazeTargetId="quiz-next-btn"
                (click)="nextQuestion()"
                [disabled]="selectedOption() === null"
                class="min-h-[56px] rounded-xl bg-[#30277C] px-6 py-3 text-base font-bold text-white hover:bg-[#241D61] disabled:opacity-50"
              >
                Next Question &rarr;
              </button>
            } @else {
              <button
                type="button"
                appGazeTarget
                gazeTargetId="quiz-restart-btn"
                (click)="restartQuiz()"
                class="min-h-[56px] rounded-xl bg-[#116B49] px-6 py-3 text-base font-bold text-white hover:bg-[#0D563B]"
              >
                Restart Quiz (Final Score: {{ score() }}/{{ questions.length }})
              </button>
            }
          </div>
        </div>
      }
    </section>
  `,
})
export class LearningPlatformComponent {
  readonly lessons = [
    {
      id: 'pour',
      title: 'WCAG 2.2 POUR Principles',
      body: 'Accessible software must be Perceivable, Operable, Understandable, and Robust. Normal body text requires at least 4.5:1 contrast, interactive controls need 3:1 contrast, and status must never rely on colour alone.',
      takeaway: 'Always pair colour cues with clear text labels, icons, or shapes.',
    },
    {
      id: 'midas',
      title: 'Preventing the Midas Touch',
      body: 'Because humans use their eyes to read and inspect interfaces, triggering an instant click wherever they look causes constant accidental actions. Dwell timing with visible progress and gaze-away cancellation lets users stay in control.',
      takeaway: 'Adjustable dwell time + Pause/Resume prevent accidental clicks and reduce eye strain.',
    },
    {
      id: 'smoothing',
      title: 'Smoothing & Target Sizing',
      body: 'Standard webcams introduce natural frame-to-frame estimation jitter. Adaptive filters like the One-Euro Filter stabilize slow fixations while staying responsive during rapid eye movements across large, well-spaced buttons.',
      takeaway: 'Combine adaptive smoothing with generous target sizing and magnification.',
    },
  ];

  readonly questions: QuizQuestion[] = [
    {
      id: 1,
      prompt: 'What minimum contrast ratio does WCAG 2.2 AA require for normal body text?',
      options: ['2.0 : 1', '3.0 : 1', '4.5 : 1', '1.5 : 1'],
      correctIndex: 2,
      explanation: 'WCAG 2.2 AA requires at least 4.5:1 for normal text and 3:1 for large text and UI components.',
    },
    {
      id: 2,
      prompt: 'Which interaction problem happens when looking at a button accidentally clicks it?',
      options: ['Curb-Cut Effect', 'Midas Touch Problem', 'Gulf of Execution', 'F-Pattern Scanning'],
      correctIndex: 1,
      explanation: 'The Midas Touch problem occurs when eye gaze triggers unintended selections while reading.',
    },
    {
      id: 3,
      prompt: 'Why is the One-Euro Filter well suited for gaze-controlled cursors?',
      options: [
        'It uploads frames to a cloud server',
        'It smooths jitter during fixation while keeping low lag on fast eye jumps',
        'It disables calibration completely',
        'It shrinks all target buttons',
      ],
      correctIndex: 1,
      explanation: 'The One-Euro Filter adapts its cutoff frequency based on cursor velocity.',
    },
    {
      id: 4,
      prompt: 'How should privacy be handled in webcam-based gaze tracking?',
      options: [
        'Store raw webcam videos on a remote server',
        'Hide when the camera is running',
        'Process frames locally in-browser and explain data handling clearly',
        'Share face landmarks publicly',
      ],
      correctIndex: 2,
      explanation: 'Privacy-first assistive tools minimize data collection and process video strictly on-device.',
    },
  ];

  readonly mode = signal<'lesson' | 'quiz'>('lesson');
  readonly activeLessonIndex = signal<number>(0);
  readonly quizIndex = signal<number>(0);
  readonly answers = signal<Record<number, number>>({});

  readonly activeLesson = computed(() => this.lessons[this.activeLessonIndex()]);
  readonly currentQuestion = computed(() => this.questions[this.quizIndex()]);
  readonly selectedOption = computed<number | null>(() => {
    const val = this.answers()[this.currentQuestion().id];
    return val === undefined ? null : val;
  });
  readonly isCurrentCorrect = computed(
    () => this.selectedOption() === this.currentQuestion().correctIndex,
  );
  readonly score = computed(() =>
    this.questions.reduce(
      (acc, q) => acc + (this.answers()[q.id] === q.correctIndex ? 1 : 0),
      0,
    ),
  );

  selectAnswer(optionIndex: number): void {
    const qId = this.currentQuestion().id;
    if (this.answers()[qId] !== undefined) return; // Lock first answer per attempt
    this.answers.update((prev) => ({ ...prev, [qId]: optionIndex }));
  }

  nextQuestion(): void {
    this.quizIndex.update((i) => Math.min(this.questions.length - 1, i + 1));
  }

  restartQuiz(): void {
    this.answers.set({});
    this.quizIndex.set(0);
  }
}
