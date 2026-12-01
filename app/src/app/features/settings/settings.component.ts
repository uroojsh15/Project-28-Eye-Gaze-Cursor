import { Component, inject, signal } from '@angular/core';
import { GazeTargetDirective } from '../../core/dwell/gaze-target.directive';
import { SettingsService } from '../../core/settings/settings.service';
import { SmoothingMode } from '../../core/smoothing/smoothing.service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [GazeTargetDirective],
  template: `
    <section class="mx-auto max-w-4xl px-6 py-8">
      <div class="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <p class="text-sm font-semibold uppercase tracking-wide text-[#30277C]">
          Screen 7 &middot; Dwell, Smoothing &amp; Cursor Settings
        </p>
        <h1 class="mt-1 text-3xl font-bold text-[#1F2937]">Interaction Settings</h1>
        <p class="mt-2 text-base text-[#4B5563]">
          Customize dwell timing, cursor steadiness, and visual size. Changes save locally in your
          browser only.
        </p>

        <!-- Dwell Duration -->
        <div class="mt-8 border-t border-slate-200 pt-6">
          <h2 class="text-xl font-bold text-[#1F2937]">
            Dwell Duration: {{ settings().dwellDurationMs }} ms
          </h2>
          <p class="mt-1 text-sm text-[#4B5563]">
            Longer duration reduces accidental clicks (Midas Touch); shorter duration speeds up
            selection.
          </p>

          <div class="mt-4 flex flex-wrap gap-3">
            @for (preset of dwellPresets; track preset) {
              <button
                type="button"
                appGazeTarget
                [gazeTargetId]="'dwell-preset-' + preset"
                (click)="setDwell(preset)"
                class="min-h-[52px] min-w-[96px] rounded-xl border-2 px-4 py-2 text-base font-semibold transition"
                [class.border-[#30277C]]="settings().dwellDurationMs === preset"
                [class.bg-[#30277C]]="settings().dwellDurationMs === preset"
                [class.text-white]="settings().dwellDurationMs === preset"
                [class.border-slate-300]="settings().dwellDurationMs !== preset"
                [class.bg-white]="settings().dwellDurationMs !== preset"
                [class.text-[#1F2937]]="settings().dwellDurationMs !== preset"
              >
                {{ preset }} ms
              </button>
            }
          </div>

          <label class="mt-4 block text-sm font-semibold text-[#1F2937]">
            Fine-Tune Dwell Duration (400 ms – 2000 ms)
            <input
              type="range"
              min="400"
              max="2000"
              step="50"
              [value]="settings().dwellDurationMs"
              (input)="onDwellSlider($event)"
              class="mt-2 w-full accent-[#30277C]"
            />
          </label>

          <!-- Live Dwell Test Button -->
          <div class="mt-4 flex flex-wrap items-center gap-4 rounded-xl bg-[#F5F4FA] p-4">
            <button
              type="button"
              appGazeTarget
              gazeTargetId="settings-dwell-test"
              (click)="incrementTest()"
              class="min-h-[56px] rounded-xl bg-[#116B49] px-6 py-3 text-base font-semibold text-white hover:bg-[#0D563B]"
            >
              Test Dwell Here ({{ testHits() }})
            </button>
            <span class="text-sm text-[#4B5563]">
              Hold your gaze on this button to feel your chosen {{ settings().dwellDurationMs }} ms
              timing immediately.
            </span>
          </div>
        </div>

        <!-- Smoothing Controls -->
        <div class="mt-8 border-t border-slate-200 pt-6">
          <h2 class="text-xl font-bold text-[#1F2937]">Cursor Smoothing &amp; Stability</h2>
          <div class="mt-3 flex flex-wrap gap-3">
            @for (mode of smoothingModes; track mode.value) {
              <button
                type="button"
                appGazeTarget
                [gazeTargetId]="'smooth-' + mode.value"
                (click)="setSmoothing(mode.value)"
                class="min-h-[52px] rounded-xl border-2 px-5 py-2 text-base font-semibold transition"
                [class.border-[#30277C]]="settings().smoothingMode === mode.value"
                [class.bg-[#30277C]]="settings().smoothingMode === mode.value"
                [class.text-white]="settings().smoothingMode === mode.value"
                [class.border-slate-300]="settings().smoothingMode !== mode.value"
                [class.bg-white]="settings().smoothingMode !== mode.value"
                [class.text-[#1F2937]]="settings().smoothingMode !== mode.value"
              >
                {{ mode.label }}
              </button>
            }
          </div>

          <label class="mt-4 block text-sm font-semibold text-[#1F2937]">
            Cursor Diameter: {{ settings().cursorSizePx }} px
            <input
              type="range"
              min="32"
              max="68"
              step="4"
              [value]="settings().cursorSizePx"
              (input)="onCursorSizeSlider($event)"
              class="mt-2 w-full accent-[#30277C]"
            />
          </label>
        </div>

        <!-- Reset Controls -->
        <div class="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6">
          <p class="text-sm text-[#4B5563]">
            Settings are stored locally in <code>localStorage</code> and never leave your browser.
          </p>
          <button
            type="button"
            appGazeTarget
            gazeTargetId="settings-reset-btn"
            (click)="resetDefaults()"
            class="min-h-[52px] rounded-xl border-2 border-[#B91C1C] bg-white px-5 py-2 text-base font-semibold text-[#B91C1C] hover:bg-[#FEF2F2]"
          >
            Reset &amp; Clear Saved Settings
          </button>
        </div>
      </div>
    </section>
  `,
})
export class SettingsComponent {
  private readonly settingsService = inject(SettingsService);
  readonly settings = this.settingsService.settings;
  readonly testHits = signal<number>(0);

  readonly dwellPresets = [500, 750, 900, 1200, 1600];
  readonly smoothingModes: { label: string; value: SmoothingMode }[] = [
    { label: 'One-Euro (Recommended)', value: 'one-euro' },
    { label: 'EMA Filter', value: 'ema' },
    { label: 'Raw (No Smoothing)', value: 'none' },
  ];

  setDwell(ms: number): void {
    this.settingsService.update({ dwellDurationMs: ms });
  }

  onDwellSlider(event: Event): void {
    const val = Number((event.target as HTMLInputElement).value);
    this.settingsService.update({ dwellDurationMs: val });
  }

  setSmoothing(mode: SmoothingMode): void {
    this.settingsService.update({ smoothingMode: mode });
  }

  onCursorSizeSlider(event: Event): void {
    const val = Number((event.target as HTMLInputElement).value);
    this.settingsService.update({ cursorSizePx: val });
  }

  incrementTest(): void {
    this.testHits.update((n) => n + 1);
  }

  resetDefaults(): void {
    this.settingsService.resetToDefaults();
    this.testHits.set(0);
  }
}
