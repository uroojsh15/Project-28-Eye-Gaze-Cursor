import { Component, ElementRef, OnDestroy, ViewChild, computed, effect, inject, signal } from '@angular/core';
import { GazeTargetDirective } from '../../core/dwell/gaze-target.directive';
import { GazeEngineService } from '../../core/gaze/gaze-engine.service';
import { SessionStateService } from '../../core/state/session-state.service';

interface Article {
  id: string;
  title: string;
  category: string;
  paragraphs: string[];
}

@Component({
  selector: 'app-browse-reader',
  standalone: true,
  imports: [GazeTargetDirective],
  template: `
    <section class="mx-auto max-w-6xl px-6 py-8">
      <header class="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p class="text-sm font-semibold uppercase tracking-wide text-[#30277C]">
            UC-01 &middot; Hands-Free Web Browsing &amp; Gaze Scroll (FR-14)
          </p>
          <h1 class="mt-1 text-3xl font-bold text-[#1F2937]">Accessible Web Reader</h1>
          <p class="mt-1 text-base text-[#4B5563]">
            Switch articles, bookmark pages, adjust reading size, and scroll using either discrete
            dwell buttons or optional continuous gaze scroll zones.
          </p>
        </div>

        <button
          type="button"
          appGazeTarget
          gazeTargetId="browse-auto-scroll-toggle"
          (click)="toggleAutoScrollZones()"
          class="min-h-[54px] rounded-xl border-2 px-5 py-2 text-base font-bold transition"
          [class.border-[#116B49]]="autoScrollZones()"
          [class.bg-[#116B49]]="autoScrollZones()"
          [class.text-white]="autoScrollZones()"
          [class.border-slate-400]="!autoScrollZones()"
          [class.bg-white]="!autoScrollZones()"
          [class.text-[#1F2937]]="!autoScrollZones()"
        >
          Auto-Scroll Zones: {{ autoScrollZones() ? 'ON' : 'OFF' }}
        </button>
      </header>

      <!-- Article Navigation Tabs (Large Dwell Targets) -->
      <nav aria-label="Sample web articles" class="mb-5 flex flex-wrap gap-3">
        @for (article of articles; track article.id) {
          <button
            type="button"
            appGazeTarget
            [gazeTargetId]="'browse-tab-' + article.id"
            (click)="selectArticle(article.id)"
            class="min-h-[54px] rounded-xl border-2 px-5 py-2 text-base font-semibold transition"
            [class.border-[#30277C]]="activeArticleId() === article.id"
            [class.bg-[#30277C]]="activeArticleId() === article.id"
            [class.text-white]="activeArticleId() === article.id"
            [class.border-slate-300]="activeArticleId() !== article.id"
            [class.bg-white]="activeArticleId() !== article.id"
            [class.text-[#1F2937]]="activeArticleId() !== article.id"
          >
            {{ article.category }}: {{ article.title }}
          </button>
        }
      </nav>

      <div class="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <!-- Main Scrollable Article Area -->
        <div class="lg:col-span-9">
          <!-- Top Gaze Auto-Scroll Zone -->
          <div
            #topScrollZone
            class="mb-2 flex min-h-[52px] items-center justify-center rounded-xl border-2 border-dashed text-sm font-bold transition"
            [class.border-[#116B49]]="activeScrollDirection() === 'up'"
            [class.bg-[#ECFDF5]]="activeScrollDirection() === 'up'"
            [class.text-[#116B49]]="activeScrollDirection() === 'up'"
            [class.border-slate-300]="activeScrollDirection() !== 'up'"
            [class.bg-white]="activeScrollDirection() !== 'up'"
            [class.text-[#4B5563]]="activeScrollDirection() !== 'up'"
          >
            @if (autoScrollZones()) {
              {{ activeScrollDirection() === 'up' ? 'Scrolling Up...' : 'Look here to Auto-Scroll Up' }}
            } @else {
              Auto-Scroll Up Zone (Turn ON above or use Scroll Up button)
            }
          </div>

          <article
            #readerBox
            (scroll)="updateScrollPercent()"
            class="max-h-[420px] overflow-y-auto rounded-2xl border-2 border-slate-200 bg-white p-7 shadow-sm"
            [style.fontSize.px]="fontSizePx()"
            [style.lineHeight]="1.65"
          >
            <div class="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
              <h2 class="text-2xl font-bold text-[#1F2937]">{{ currentArticle().title }}</h2>
              <span class="rounded-lg bg-[#F5F4FA] px-3 py-1 text-sm font-bold text-[#30277C]">
                Read Progress: {{ scrollPercent() }}%
              </span>
            </div>

            <div class="space-y-4 text-[#1F2937]">
              @for (para of currentArticle().paragraphs; track $index) {
                <p class="max-w-[68ch]">{{ para }}</p>
              }
            </div>
          </article>

          <!-- Bottom Gaze Auto-Scroll Zone -->
          <div
            #bottomScrollZone
            class="mt-2 flex min-h-[52px] items-center justify-center rounded-xl border-2 border-dashed text-sm font-bold transition"
            [class.border-[#116B49]]="activeScrollDirection() === 'down'"
            [class.bg-[#ECFDF5]]="activeScrollDirection() === 'down'"
            [class.text-[#116B49]]="activeScrollDirection() === 'down'"
            [class.border-slate-300]="activeScrollDirection() !== 'down'"
            [class.bg-white]="activeScrollDirection() !== 'down'"
            [class.text-[#4B5563]]="activeScrollDirection() !== 'down'"
          >
            @if (autoScrollZones()) {
              {{ activeScrollDirection() === 'down' ? 'Scrolling Down...' : 'Look here to Auto-Scroll Down' }}
            } @else {
              Auto-Scroll Down Zone (Turn ON above or use Scroll Down button)
            }
          </div>
        </div>

        <!-- Right Column: Discrete Dwell Scroll & Reader Controls -->
        <aside class="flex flex-col gap-3 lg:col-span-3">
          <button
            type="button"
            appGazeTarget
            gazeTargetId="browse-scroll-up"
            (click)="scrollByAmount(-190)"
            class="min-h-[64px] rounded-xl bg-[#30277C] px-4 py-3 text-lg font-bold text-white hover:bg-[#241D61]"
          >
            &uarr; Scroll Up
          </button>

          <button
            type="button"
            appGazeTarget
            gazeTargetId="browse-scroll-down"
            (click)="scrollByAmount(190)"
            class="min-h-[64px] rounded-xl bg-[#30277C] px-4 py-3 text-lg font-bold text-white hover:bg-[#241D61]"
          >
            &darr; Scroll Down
          </button>

          <button
            type="button"
            appGazeTarget
            gazeTargetId="browse-scroll-top"
            (click)="scrollToTop()"
            class="min-h-[56px] rounded-xl border-2 border-slate-400 bg-white px-4 py-2 text-base font-semibold text-[#1F2937] hover:bg-slate-100"
          >
            Jump to Top
          </button>

          <button
            type="button"
            appGazeTarget
            gazeTargetId="browse-bookmark"
            (click)="toggleBookmark()"
            class="min-h-[56px] rounded-xl border-2 px-4 py-2 text-base font-semibold transition"
            [class.border-[#116B49]]="isBookmarked()"
            [class.bg-[#ECFDF5]]="isBookmarked()"
            [class.text-[#116B49]]="isBookmarked()"
            [class.border-slate-300]="!isBookmarked()"
            [class.bg-white]="!isBookmarked()"
            [class.text-[#1F2937]]="!isBookmarked()"
          >
            {{ isBookmarked() ? 'Bookmarked' : 'Bookmark Page' }}
          </button>

          <div class="rounded-xl border border-slate-200 bg-white p-4">
            <span class="block text-sm font-bold text-[#1F2937]">Text Size: {{ fontSizePx() }}px</span>
            <div class="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                appGazeTarget
                gazeTargetId="browse-font-smaller"
                (click)="adjustFont(-2)"
                class="min-h-[50px] rounded-lg border-2 border-slate-300 bg-[#F5F4FA] text-base font-bold text-[#1F2937]"
              >
                A&minus;
              </button>
              <button
                type="button"
                appGazeTarget
                gazeTargetId="browse-font-larger"
                (click)="adjustFont(2)"
                class="min-h-[50px] rounded-lg border-2 border-slate-300 bg-[#F5F4FA] text-base font-bold text-[#1F2937]"
              >
                A+
              </button>
            </div>
          </div>
        </aside>
      </div>
    </section>
  `,
})
export class BrowseReaderComponent implements OnDestroy {
  private readonly gazeEngine = inject(GazeEngineService);
  private readonly sessionState = inject(SessionStateService);

  @ViewChild('readerBox') readerBoxRef!: ElementRef<HTMLElement>;
  @ViewChild('topScrollZone') topScrollZoneRef!: ElementRef<HTMLElement>;
  @ViewChild('bottomScrollZone') bottomScrollZoneRef!: ElementRef<HTMLElement>;

  readonly articles: Article[] = [
    {
      id: 'hci-gaze',
      category: 'Accessibility',
      title: 'How Eye-Gaze Computing Supports Independence',
      paragraphs: [
        'Conventional computer interfaces assume steady hand control over a mouse and physical keyboard. For people experiencing limited hand mobility, tremor, spinal cord injury, or temporary recovery from upper-limb trauma, these everyday tools can create steep barriers to communication, study, and work.',
        'Webcam-based gaze interaction offers an accessible alternative by estimating where a person looks on the screen using standard built-in cameras rather than expensive proprietary infrared hardware. Although standard RGB cameras have lower spatial precision than dedicated trackers, thoughtful HCI design closes much of the usability gap.',
        'Three design techniques make webcam gaze interfaces comfortable: adaptive smoothing such as the One-Euro Filter reduces micro-jitter during fixation; generous target sizing lowers accuracy demands in accordance with Fitts-style principles; and dwell-based clicking with clear visual progress feedback helps users avoid the Midas Touch problem of unintended selections.',
        'Equally important is user control. Providing an effortless Pause and Resume control lets readers scan long text freely without triggering buttons, while clear recovery cues help users realign quickly if lighting changes or tracking is momentarily lost.',
        'Finally, transparent privacy matters deeply whenever a webcam is active. Running face and iris landmark detection strictly inside local browser memory ensures that personal video frames are never recorded or uploaded.',
      ],
    },
    {
      id: 'universal-design',
      category: 'Design',
      title: 'The Curb-Cut Effect and Universal Design',
      paragraphs: [
        'Universal Design focuses on building environments and software usable by the widest possible range of people without requiring separate stigmatizing adaptations. Its seven principles include equitable use, flexibility in use, simple and intuitive operation, perceptible information, tolerance for error, low physical effort, and appropriate size and space.',
        'The curb-cut effect describes how features originally created for people with disabilities end up benefiting everyone. Sidewalk ramps help wheelchair users first, but they also help parents pushing strollers, travellers rolling suitcases, and delivery workers.',
        'In digital interfaces, high-contrast typography, clear text labels beside icons, generous clickable targets, and hands-free controls help users with motor impairments—and also assist anyone reading in bright glare, experiencing fatigue, or working hands-free in kitchens, clinics, or lecture halls.',
        'Testing early with real users reveals friction that designers cannot guess from desk reviews alone. Combining analytic checks like WCAG 2.2 audits with empirical usability evaluations ensures that accessibility is verified rather than assumed.',
      ],
    },
    {
      id: 'fitts-gaze',
      category: 'Evaluation',
      title: 'Understanding Target Size and Fatigue in Gaze Tasks',
      paragraphs: [
        'In traditional mouse interaction, Fitts Law models movement time as a function of target distance and target width. When evaluating gaze-controlled systems, Fitts-style tasks that vary target width and distance remain valuable for comparing layouts, smoothing filters, and dwell timings.',
        'However, HCI researchers interpret gaze Fitts metrics cautiously. Eye saccades are ballistic and nearly independent of distance compared to hand movement, whereas final fixation stability, dwell duration, and calibration accuracy dominate total selection time and error rate.',
        'Because holding a gaze steady for many consecutive selections can tire the eyes, evaluations should always pair speed and accuracy metrics with perceived usability (System Usability Scale) and comfort or fatigue ratings.',
        'Iterative improvements guided by severity-ranked issue logs—such as enlarging dense buttons via magnification or tuning dwell cancellation—produce measurable gains in both task completion and user comfort.',
      ],
    },
  ];

  readonly activeArticleId = signal<string>('hci-gaze');
  readonly bookmarkedIds = signal<Set<string>>(new Set());
  readonly fontSizePx = signal<number>(18);
  readonly scrollPercent = signal<number>(0);
  readonly autoScrollZones = signal<boolean>(false);
  readonly activeScrollDirection = signal<'up' | 'down' | null>(null);

  readonly currentArticle = computed(
    () => this.articles.find((a) => a.id === this.activeArticleId()) ?? this.articles[0],
  );
  readonly isBookmarked = computed(() => this.bookmarkedIds().has(this.activeArticleId()));

  private scrollTimer: ReturnType<typeof setInterval> | null = null;

  constructor() {
    // Check whether gaze cursor rests inside top or bottom auto-scroll strip
    effect(() => {
      const pos = this.gazeEngine.smoothedCursor();
      if (!this.autoScrollZones() || !this.sessionState.isTrackingActive()) {
        this.setAutoScroll(null);
        return;
      }

      const topRect = this.topScrollZoneRef?.nativeElement?.getBoundingClientRect();
      const botRect = this.bottomScrollZoneRef?.nativeElement?.getBoundingClientRect();

      if (topRect && this.pointInRect(pos.x, pos.y, topRect)) {
        this.setAutoScroll('up');
      } else if (botRect && this.pointInRect(pos.x, pos.y, botRect)) {
        this.setAutoScroll('down');
      } else {
        this.setAutoScroll(null);
      }
    });
  }

  ngOnDestroy(): void {
    this.setAutoScroll(null);
  }

  selectArticle(id: string): void {
    this.activeArticleId.set(id);
    this.scrollToTop();
  }

  scrollByAmount(deltaY: number): void {
    const el = this.readerBoxRef?.nativeElement;
    if (!el) return;
    el.scrollBy({ top: deltaY, behavior: 'smooth' });
    setTimeout(() => this.updateScrollPercent(), 220);
  }

  scrollToTop(): void {
    const el = this.readerBoxRef?.nativeElement;
    if (!el) return;
    el.scrollTo({ top: 0, behavior: 'smooth' });
    this.scrollPercent.set(0);
  }

  updateScrollPercent(): void {
    const el = this.readerBoxRef?.nativeElement;
    if (!el) return;
    const maxScroll = el.scrollHeight - el.clientHeight;
    if (maxScroll <= 0) {
      this.scrollPercent.set(100);
      return;
    }
    this.scrollPercent.set(Math.min(100, Math.max(0, Math.round((el.scrollTop / maxScroll) * 100))));
  }

  toggleBookmark(): void {
    const id = this.activeArticleId();
    this.bookmarkedIds.update((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  adjustFont(delta: number): void {
    this.fontSizePx.update((s) => Math.min(28, Math.max(16, s + delta)));
  }

  toggleAutoScrollZones(): void {
    this.autoScrollZones.update((v) => !v);
    if (!this.autoScrollZones()) {
      this.setAutoScroll(null);
    }
  }

  private setAutoScroll(dir: 'up' | 'down' | null): void {
    if (this.activeScrollDirection() === dir) return;
    this.activeScrollDirection.set(dir);

    if (this.scrollTimer !== null) {
      clearInterval(this.scrollTimer);
      this.scrollTimer = null;
    }

    if (dir) {
      this.scrollTimer = setInterval(() => {
        const el = this.readerBoxRef?.nativeElement;
        if (!el) return;
        el.scrollTop += dir === 'down' ? 10 : -10;
        this.updateScrollPercent();
      }, 45);
    }
  }

  private pointInRect(x: number, y: number, r: DOMRect): boolean {
    return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  }
}
