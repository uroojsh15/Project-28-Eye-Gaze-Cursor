import { Component, inject, signal } from '@angular/core';
import { GazeTargetDirective } from '../../core/dwell/gaze-target.directive';
import { SettingsService } from '../../core/settings/settings.service';

@Component({
  selector: 'app-privacy-help',
  standalone: true,
  imports: [GazeTargetDirective],
  template: `
    <section class="mx-auto max-w-5xl px-6 py-8">
      <div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <!-- Screen 12: Privacy & Data Transparency -->
        <article class="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
          <p class="text-sm font-semibold uppercase tracking-wide text-[#30277C]">
            Screen 12 &middot; Privacy &amp; Data Handling
          </p>
          <h1 class="mt-1 text-2xl font-bold text-[#1F2937]">Your Webcam Data Stays Private</h1>
          <ul class="mt-4 list-disc space-y-2 pl-5 text-base text-[#4B5563]">
            <li>
              <strong>100% Local Video Processing:</strong> Camera frames are analysed locally in
              browser memory via WebAssembly/WebGL. Zero images or video leave your device.
            </li>
            <li>
              <strong>No Cloud Storage or Tracking:</strong> No user accounts, analytics trackers,
              or remote servers receive gaze coordinates.
            </li>
            <li>
              <strong>Minimal Local Preferences:</strong> Only your dwell speed, smoothing, and
              cursor size are saved in browser <code>localStorage</code>.
            </li>
            <li>
              <strong>Transparent Simulation Disclosure:</strong> Whenever Mouse Proxy Simulation
              Mode is active, a persistent banner clearly labels it as simulated.
            </li>
          </ul>

          <div class="mt-6">
            <button
              type="button"
              appGazeTarget
              gazeTargetId="privacy-wipe-btn"
              (click)="wipeData()"
              class="min-h-[52px] rounded-xl border-2 border-[#B91C1C] bg-white px-5 py-2 text-base font-semibold text-[#B91C1C] hover:bg-[#FEF2F2]"
            >
              Delete All Saved Local Settings
            </button>
            @if (wipedMessage()) {
              <p role="status" class="mt-2 text-sm font-semibold text-[#116B49]">
                {{ wipedMessage() }}
              </p>
            }
          </div>
        </article>

        <!-- Screen 11: Help & Troubleshooting -->
        <article class="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
          <p class="text-sm font-semibold uppercase tracking-wide text-[#30277C]">
            Screen 11 &middot; Help &amp; Troubleshooting
          </p>
          <h2 class="mt-1 text-2xl font-bold text-[#1F2937]">Common Issues &amp; Quick Fixes</h2>
          <dl class="mt-4 space-y-4 text-base">
            <div>
              <dt class="font-bold text-[#1F2937]">Cursor jumps or feels jittery</dt>
              <dd class="text-[#4B5563]">
                Switch smoothing to <strong>One-Euro</strong> in Dwell Settings, sit ~55–65 cm from
                the webcam, and ensure soft light shines on your face (not behind you).
              </dd>
            </div>
            <div>
              <dt class="font-bold text-[#1F2937]">Accidental clicks when reading</dt>
              <dd class="text-[#4B5563]">
                Increase Dwell Duration to <strong>1200 ms</strong> or press
                <strong>Pause (Space)</strong> while reading long sections.
              </dd>
            </div>
            <div>
              <dt class="font-bold text-[#1F2937]">Tracking Lost alert appears</dt>
              <dd class="text-[#4B5563]">
                Re-center your head in front of the camera and reduce glare on glasses. Tracking
                resumes automatically once your face returns.
              </dd>
            </div>
            <div>
              <dt class="font-bold text-[#1F2937]">Known System Limitations</dt>
              <dd class="text-[#4B5563]">
                Browser security sandboxes cursor control to this web workspace rather than native
                operating system windows. Webcam gaze accuracy depends on lighting, resolution, and
                head stability.
              </dd>
            </div>
          </dl>
        </article>
      </div>
    </section>
  `,
})
export class PrivacyHelpComponent {
  private readonly settingsService = inject(SettingsService);
  readonly wipedMessage = signal<string | null>(null);

  wipeData(): void {
    this.settingsService.resetToDefaults();
    this.wipedMessage.set('All saved local preferences have been deleted and reset to defaults.');
  }
}
