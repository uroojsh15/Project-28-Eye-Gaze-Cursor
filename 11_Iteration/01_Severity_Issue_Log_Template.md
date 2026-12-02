# Iteration & Severity-Ranked Issue Log (Phase 6)

> Grounded directly in our WCAG audit, Angular build checks, and **`n = 7` empirical usability evaluations (`P01`–`P07`)**. High-severity issues (`ISS-01`, `ISS-03`, `ISS-04`) were fixed directly in the Angular 22 codebase.

---

## Nielsen Severity Scale (VisualDesign Slides Block 5)
- **0** = Not a usability problem · **1** = Cosmetic · **2** = Minor · **3** = Major (high priority) · **4** = Usability catastrophe

---

## Issue & Retest Tracking Table

| Issue ID | Source | Screen / Module | Observed Evidence & Description | Severity (0–4) | Implemented Fix | Status | Verification / Retest |
|---|---|---|---|---|---|---|---|
| **ISS-01** | Phase 1 WCAG Audit | Global Palette (`styles.css`) | Suggested `#D94848` (~4.33:1) and `#16865C` on `#F5F4FA` (~4.16:1) fell below strict 4.5:1 AA normal-text contrast | **3** | Darkened tokens to `#B91C1C` (6.5:1) & `#116B49` (5.9–6.4:1) and enforced text/shape + colour redundancy | **Fixed** | Verified via contrast formula; ready for Lighthouse confirmation |
| **ISS-02** | Sprint 4 Build Check | Angular Router (`app.routes.ts`) | Eager route imports pushed initial bundle to `508.47 kB` (over `500 kB` budget) | **2** | Converted all 13 feature screens to lazy `loadComponent` chunks | **Fixed** | Initial bundle dropped to `447.75 kB` (`115.27 kB` gzipped), 0 warnings |
| **ISS-03** | Evaluation `P01, P02, P04, P06` (`4/7 = 57.1%`) | `SettingsService`, `WorkspaceComponent` | Selection timing felt **"Too fast"** for 4/7 evaluators, strongly correlating with low Comfort (`1/5` for `P02, P04, P06` vs `5/5` for all `"About right"` users) | **3** | Raised default `dwellDurationMs` from `900 ms` → **`1200 ms`** and `dwellCooldownMs` from `650 ms` → **`800 ms`**; added 1-dwell **Speed Preset Strip (`800 / 1200 / 1600 ms`)** right on `/workspace` | **Fixed in Code** | Unit tests & build verified; **retest with next 3–5 users** to measure Comfort & Timing improvement |
| **ISS-04** | Evaluation SUS Q10 (`mean = 3.71/5`) & Q8 (`3.14/5`) | `WorkspaceComponent`, `WelcomeComponent` | First-time users felt they needed to learn too much before getting started (`Q10` scores of `4–5` from `P01, P02, P04, P06`) | **3** | Added a concise 3-step **"How to Click" Quick Cue Strip** directly above `/workspace` tiles (*Look → Hold 1.2s green ring → Look away to cancel / Space to pause*) | **Fixed in Code** | Ready for retest with new participants |
| **ISS-05** | Evaluation `P03`, `P07` (`2/4` webcam users) | `DwellService`, `SettingsService` | Two webcam evaluators experienced a single accidental selection (`"Yes, once"`) | **2** | Mitigated via `ISS-03` (`1200 ms` default dwell + `800 ms` post-click cooldown) | **Mitigated** | Verify accidental-click drop during retest |

---

## Design Review Synthesis ("I Like / I Wish / What If" — Block 5)
- **I Like:** High user confidence (`SUS Q9 = 5.00/5`), rapid perceived learnability (`SUS Q7 = 4.86/5`), strong overall SUS (`76.43`), and clean visual hierarchy.
- **I Wish:** Default selection timing felt too rushed (`57.1%` *"Too fast"*) and first-time onboarding required slightly too much upfront orientation (`Q10 = 3.71/5`) — both now addressed in code (`ISS-03`, `ISS-04`).
- **What If:** Add optional voice/speech actions (`R03` survey request) and custom user calibration profiles in future releases.
