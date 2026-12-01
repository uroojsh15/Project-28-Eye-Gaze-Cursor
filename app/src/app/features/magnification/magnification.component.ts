import { Component, computed, inject, signal } from '@angular/core';
import { GazeTargetDirective } from '../../core/dwell/gaze-target.directive';
import {
  MagnificationService,
  MagnifiedActionItem,
} from '../../core/magnification/magnification.service';

interface DenseCluster {
  id: string;
  title: string;
  items: MagnifiedActionItem[];
}

@Component({
  selector: 'app-magnification',
  standalone: true,
  imports: [GazeTargetDirective],
  template: `
    <section class="mx-auto max-w-6xl px-6 py-8">
      <header class="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p class="text-sm font-semibold uppercase tracking-wide text-[#30277C]">
            Screen 9 &middot; Target Magnification &amp; Enlargement (FR-13)
          </p>
          <h1 class="mt-1 text-3xl font-bold text-[#1F2937]">Magnified Target Selection</h1>
          <p class="mt-1 max-w-2xl text-base text-[#4B5563]">
            Dense toolbars are hard to select accurately with a standard webcam. Turn on
            <strong>Target Magnification</strong> and dwell on any compact cluster to expand its
            buttons into large, easy-to-hit targets.
          </p>
        </div>

        <button
          type="button"
          appGazeTarget
          gazeTargetId="mag-toggle-btn"
          (click)="mag.toggleEnabled()"
          class="min-h-[54px] rounded-xl border-2 px-6 py-3 text-base font-bold transition"
          [class.border-[#116B49]]="mag.isEnabled()"
          [class.bg-[#116B49]]="mag.isEnabled()"
          [class.text-white]="mag.isEnabled()"
          [class.border-slate-400]="!mag.isEnabled()"
          [class.bg-white]="!mag.isEnabled()"
          [class.text-[#1F2937]]="!mag.isEnabled()"
        >
          Magnification: {{ mag.isEnabled() ? 'ON' : 'OFF' }}
        </button>
      </header>

      <!-- Zoom Level Controls -->
      <div class="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div>
          <h2 class="text-lg font-bold text-[#1F2937]">
            Enlargement Scale: {{ mag.zoomFactor().toFixed(1) }}&times;
          </h2>
          <p class="text-sm text-[#4B5563]">
            Choose how large targets expand inside the magnification drawer.
          </p>
        </div>

        <div class="flex flex-wrap gap-2">
          @for (scale of zoomPresets; track scale) {
            <button
              type="button"
              appGazeTarget
              [gazeTargetId]="'mag-scale-' + scale"
              (click)="mag.setZoomFactor(scale)"
              class="min-h-[50px] min-w-[78px] rounded-xl border-2 px-4 py-2 text-base font-semibold transition"
              [class.border-[#30277C]]="mag.zoomFactor() === scale"
              [class.bg-[#30277C]]="mag.zoomFactor() === scale"
              [class.text-white]="mag.zoomFactor() === scale"
              [class.border-slate-300]="mag.zoomFactor() !== scale"
              [class.bg-white]="mag.zoomFactor() !== scale"
              [class.text-[#1F2937]]="mag.zoomFactor() !== scale"
            >
              {{ scale.toFixed(1) }}&times;
            </button>
          }
        </div>
      </div>

      <!-- Last Action Confirmation -->
      @if (lastAction()) {
        <div
          role="status"
          aria-live="polite"
          class="mb-6 rounded-xl border-2 border-[#116B49] bg-[#ECFDF5] px-5 py-3 text-base font-bold text-[#116B49]"
        >
          Selected Action: {{ lastAction() }}
        </div>
      }

      <!-- Compact Clusters (Simulated Dense UI Toolbars) -->
      <div class="grid grid-cols-1 gap-6 md:grid-cols-2">
        @for (cluster of clusters; track cluster.id) {
          <article class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <h2 class="text-xl font-bold text-[#1F2937]">{{ cluster.title }}</h2>
              @if (mag.isEnabled()) {
                <button
                  type="button"
                  appGazeTarget
                  [gazeTargetId]="'mag-open-' + cluster.id"
                  (click)="mag.openGroup(cluster.id)"
                  class="min-h-[52px] rounded-xl bg-[#30277C] px-4 py-2 text-base font-semibold text-white hover:bg-[#241D61]"
                >
                  Magnify Cluster
                </button>
              }
            </div>

            <p class="mt-2 text-sm text-[#4B5563]">
              Standard compact toolbar controls (harder for raw gaze; dwell "Magnify Cluster" to
              enlarge):
            </p>

            <!-- Compact buttons -->
            <div class="mt-4 flex flex-wrap gap-2 rounded-xl bg-[#F5F4FA] p-4">
              @for (item of cluster.items; track item.id) {
                <button
                  type="button"
                  appGazeTarget
                  [gazeTargetId]="'compact-' + item.id"
                  (click)="runAction(item, false)"
                  class="min-h-[38px] rounded-lg border border-slate-400 bg-white px-3 py-1 text-sm font-medium text-[#1F2937] hover:border-[#30277C]"
                >
                  {{ item.label }}
                </button>
              }
            </div>
          </article>
        }
      </div>

      <!-- Enlarged Target Drawer (When Magnification Cluster Is Open) -->
      @if (activeCluster(); as expanded) {
        <section
          aria-label="Magnified target panel"
          class="mt-8 rounded-2xl border-4 border-[#30277C] bg-white p-6 shadow-lg"
        >
          <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <div>
              <span class="text-xs font-bold uppercase tracking-wider text-[#30277C]">
                Magnified View ({{ mag.zoomFactor().toFixed(1) }}&times;)
              </span>
              <h2 class="text-2xl font-bold text-[#1F2937]">{{ expanded.title }}</h2>
            </div>

            <button
              type="button"
              appGazeTarget
              gazeTargetId="mag-close-panel"
              (click)="mag.closeGroup()"
              class="min-h-[56px] rounded-xl border-2 border-[#B91C1C] bg-white px-6 py-2 text-base font-bold text-[#B91C1C] hover:bg-[#FEF2F2]"
            >
              Close Magnifier
            </button>
          </div>

          <div class="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            @for (item of expanded.items; track item.id) {
              <button
                type="button"
                appGazeTarget
                [gazeTargetId]="'expanded-' + item.id"
                (click)="runAction(item, true)"
                [style.minHeight.px]="expandedHeightPx()"
                class="flex flex-col items-center justify-center rounded-2xl border-2 border-[#30277C] bg-[#F5F4FA] p-5 text-center transition hover:bg-white"
              >
                <span
                  class="font-bold text-[#1F2937]"
                  [style.fontSize.rem]="expandedFontRem()"
                >
                  {{ item.label }}
                </span>
                <span class="mt-1 text-sm text-[#4B5563]">{{ item.description }}</span>
              </button>
            }
          </div>
        </section>
      }
    </section>
  `,
})
export class MagnificationComponent {
  readonly mag = inject(MagnificationService);

  readonly zoomPresets = [1.4, 1.8, 2.2, 2.6];
  readonly lastAction = signal<string | null>(null);

  readonly clusters: DenseCluster[] = [
    {
      id: 'browser-bar',
      title: 'Web Browser Toolbar',
      items: [
        { id: 'back', label: 'Back', group: 'browser-bar', description: 'Return to previous page' },
        { id: 'forward', label: 'Forward', group: 'browser-bar', description: 'Go forward one page' },
        { id: 'reload', label: 'Reload', group: 'browser-bar', description: 'Refresh current page' },
        { id: 'bookmark', label: 'Bookmark', group: 'browser-bar', description: 'Save current page' },
        { id: 'home', label: 'Home', group: 'browser-bar', description: 'Open start page' },
        { id: 'zoom-in', label: 'Zoom +', group: 'browser-bar', description: 'Increase page zoom' },
      ],
    },
    {
      id: 'doc-tools',
      title: 'Document Formatting Bar',
      items: [
        { id: 'bold', label: 'Bold', group: 'doc-tools', description: 'Toggle bold formatting' },
        { id: 'italic', label: 'Italic', group: 'doc-tools', description: 'Toggle italic style' },
        { id: 'bullet', label: 'Bullets', group: 'doc-tools', description: 'Insert bullet list' },
        { id: 'align-l', label: 'Align Left', group: 'doc-tools', description: 'Left align text' },
        { id: 'save', label: 'Save Doc', group: 'doc-tools', description: 'Save document locally' },
        { id: 'print', label: 'Print', group: 'doc-tools', description: 'Open print dialog' },
      ],
    },
  ];

  readonly activeCluster = computed(() => {
    const id = this.mag.activeGroupId();
    if (!id) return null;
    return this.clusters.find((c) => c.id === id) ?? null;
  });

  readonly expandedHeightPx = computed(() => Math.round(64 * this.mag.zoomFactor()));
  readonly expandedFontRem = computed(() =>
    Math.min(1.85, Math.round(0.85 * this.mag.zoomFactor() * 100) / 100),
  );

  runAction(item: MagnifiedActionItem, wasMagnified: boolean): void {
    const via = wasMagnified ? 'Magnified Target' : 'Compact Target';
    this.lastAction.set(`${item.label} (${via})`);
    if (wasMagnified) {
      this.mag.closeGroup();
    }
  }
}
