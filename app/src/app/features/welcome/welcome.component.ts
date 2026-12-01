import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { GazeTargetDirective } from '../../core/dwell/gaze-target.directive';
import { GazeEngineService } from '../../core/gaze/gaze-engine.service';
import { SessionStateService } from '../../core/state/session-state.service';

@Component({
  selector: 'app-welcome',
  standalone: true,
  imports: [RouterLink, GazeTargetDirective],
  template: `
    <section class="mx-auto max-w-5xl px-6 py-8">
      <div class="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <p class="text-sm font-semibold uppercase tracking-wide text-[#30277C]">
          Project 28 &middot; Assistive HCI System
        </p>
        <h1 class="mt-2 text-3xl font-bold text-[#1F2937]">
          Eye-Gaze Controlled Cursor for Hands-Free Computing
        </h1>
        <p class="mt-3 max-w-2xl text-base text-[#4B5563]">
          Control an on-screen cursor and perform everyday computing tasks using a standard webcam
          and hands-free dwell selection—without relying on a physical mouse or keyboard.
        </p>

        <!-- Primary Action (One clear primary CTA per NN/g guidance) -->
        <div class="mt-6 flex flex-wrap gap-4">
          <a
            routerLink="/setup"
            appGazeTarget
            gazeTargetId="welcome-start-setup"
            class="inline-flex min-h-[56px] items-center justify-center rounded-xl bg-[#30277C] px-6 py-3 text-base font-semibold text-white no-underline transition hover:bg-[#241D61]"
          >
            Start Camera Setup &amp; Tracking
          </a>

          <a
            routerLink="/workspace"
            appGazeTarget
            gazeTargetId="welcome-open-workspace"
            class="inline-flex min-h-[56px] items-center justify-center rounded-xl border-2 border-[#30277C] bg-white px-6 py-3 text-base font-semibold text-[#30277C] no-underline transition hover:bg-[#F5F4FA]"
          >
            Go to Main Workspace
          </a>
        </div>
      </div>

      <!-- 3-Step Onboarding Overview -->
      <div class="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        <article class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <span class="inline-block rounded-lg bg-[#F5F4FA] px-3 py-1 text-sm font-bold text-[#30277C]">
            Step 1
          </span>
          <h2 class="mt-3 text-lg font-bold text-[#1F2937]">Position &amp; Check Camera</h2>
          <p class="mt-2 text-base text-[#4B5563]">
            Grant local camera access, check even front lighting, and confirm your eyes are clearly
            detected in the preview.
          </p>
        </article>

        <article class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <span class="inline-block rounded-lg bg-[#F5F4FA] px-3 py-1 text-sm font-bold text-[#30277C]">
            Step 2
          </span>
          <h2 class="mt-3 text-lg font-bold text-[#1F2937]">Quick 9-Point Calibration</h2>
          <p class="mt-2 text-base text-[#4B5563]">
            Look at 9 on-screen targets in sequence so the system learns how your gaze maps across
            the screen.
          </p>
        </article>

        <article class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <span class="inline-block rounded-lg bg-[#F5F4FA] px-3 py-1 text-sm font-bold text-[#30277C]">
            Step 3
          </span>
          <h2 class="mt-3 text-lg font-bold text-[#1F2937]">Select With Dwell</h2>
          <p class="mt-2 text-base text-[#4B5563]">
            Hold your gaze on any large button until the progress ring fills. Look away to cancel at
            any time, or press Pause to rest.
          </p>
        </article>
      </div>

      <!-- Privacy & Transparency Summary -->
      <div class="mt-6 rounded-2xl border border-slate-200 bg-[#F5F4FA] p-6">
        <h2 class="text-lg font-bold text-[#1F2937]">Privacy-First Local Processing</h2>
        <p class="mt-1 max-w-3xl text-base text-[#4B5563]">
          All webcam processing runs <strong>100% locally</strong> in your browser. Zero images or
          videos are recorded or sent over the network. Current session state:
          <strong class="text-[#30277C]">{{ sessionState.state() }}</strong>
          ({{ gazeEngine.telemetry().providerName }}).
        </p>
      </div>
    </section>
  `,
})
export class WelcomeComponent {
  readonly sessionState = inject(SessionStateService);
  readonly gazeEngine = inject(GazeEngineService);
}
