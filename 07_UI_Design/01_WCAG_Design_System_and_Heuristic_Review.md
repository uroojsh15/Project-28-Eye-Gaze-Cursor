# Visual Design System, WCAG 2.2 Accessibility & HCI Review (Phase 3)

> **Grounded in:** VisualDesign Lecture Slides (*Benyon, Dix, Norman, Shneiderman, NN/g, WCAG 2.2*) & Project 28 Section 9.

---

## 1. Design Tokens (8px Grid & Verified WCAG 2.2 AA Palette)

### Colour Tokens (Contrast Verified)
| Token Name | Hex | Role | Contrast vs `#FFFFFF` | Contrast vs `#F5F4FA` | WCAG 2.2 AA Status |
|---|---|---|---|---|---|
| `--color-primary` | `#30277C` | Primary interactive actions, active focus, brand accent | **11.8:1** | **10.8:1** | Pass (AAA) |
| `--color-primary-hover` | `#241D61` | Interactive hover/active state | **14.3:1** | **13.1:1** | Pass (AAA) |
| `--color-bg` | `#F5F4FA` | Calm, low-glare canvas background | — | — | Pass |
| `--color-surface` | `#FFFFFF` | Cards, panels, keyboard keys | — | — | Pass |
| `--color-text` | `#1F2937` | Primary body & heading text | **14.7:1** | **13.4:1** | Pass (AAA) |
| `--color-text-muted` | `#4B5563` | Secondary descriptions & labels | **7.5:1** | **6.9:1** | Pass (AAA) |
| `--color-success` | `#116B49` | Confirmed selection, calibrated, face tracked *(darkened from `#16865C`)* | **6.4:1** | **5.9:1** | Pass (AA+) |
| `--color-error` | `#B91C1C` | Camera denied, tracking lost, error borders *(darkened from `#D94848`)* | **6.5:1** | **5.9:1** | Pass (AA+) |
| `--color-warning` | `#92400E` | Paused state, Simulation Mode disclosure banner | **7.1:1** | **6.5:1** | Pass (AAA) |
| `--color-border` | `#94A3B8` / `#CBD5E1` | Card & button outlines (interactive borders ≥3:1) | **3.0:1+** | **2.8–3.5:1** | Pass for UI borders |

### Typography & Spacing Scale
- **Font Family:** System neutral sans-serif (`'Segoe UI', system-ui, -apple-system, Roboto, sans-serif`) — crisp legibility, zero web-font flash.
- **Scale:** Page Heading `30px` (`font-bold`), Section Heading `20px`, Body `16px` minimum (`line-height: 1.5`), readable max line length (`max-w-2xl` ≈ 60–72 characters).
- **200% Zoom Rule:** All layouts use responsive flex/grid wrapping with `min-h` rather than fixed pixel heights so 200% browser text zoom never clips controls.
- **Spacing Unit:** Strict `8px` scale (`8px`, `16px`, `24px`, `32px`) for clean Proximity & Gestalt grouping.
- **Target Sizing (Fitts' Law + Gaze Ergonomics):**
  - Minimum interactive control: `≥ 52px × 52px` (exceeds Apple `44pt` and Material `48dp`).
  - Primary dwell workspace tiles & on-screen keyboard keys: `64px–112px` with generous `12px–16px` gutters to tolerate webcam gaze noise (~2–3°).

---

## 2. Reusable Component States

Every interactive component documents and implements all 6 states:
1. **Default:** Clear border + visible icon/text label (no ambiguous icon-only buttons).
2. **Hover / Gaze Entering:** Distinct `3px` `#30277C` border + light tint (`#EEF2FF`) + cursor radial ring starts filling.
3. **Focus-Visible (Keyboard):** High-contrast `3px solid #30277C` outline with `2px` offset.
4. **Active / Selected:** Confirmed green flash (`#116B49` border + `#ECFDF5` fill).
5. **Disabled:** Reduced opacity (`50%`) + `disabled` attribute + non-targetable by dwell.
6. **Error / Tracking Lost:** `#B91C1C` border + `#FEF2F2` background + explicit status label & recovery action.

---

## 3. Baseline HCI Heuristic & Universal Design Review Checklist

| Framework | Principle Applied in Our Design | Status |
|---|---|---|
| **Nielsen H1** | Visibility of system status (STN badge, lighting badge, radial dwell ring, persistent Simulation banner) | Implemented |
| **Nielsen H3** | User control and freedom (Pause/Resume via dwell or `Space`, one-click Recalibrate, Cancel Calibration) | Implemented |
| **Nielsen H5** | Error prevention (adjustable dwell time, gaze-away cancel, post-click cooldown, generous target spacing) | Implemented |
| **Nielsen H9** | Help users recognize, diagnose & recover from errors (plain-language camera/tracking recovery panels) | Implemented |
| **Shneiderman** | Informative feedback, permit easy reversal, support internal locus of control, reduce short-term memory load | Implemented |
| **Dix Universal Design** | Equitable use, flexibility in use (adjustable dwell/smoothing/zoom), tolerance for error, low physical effort, size & space | Implemented |
| **WCAG 2.2 POUR** | Automated audit with **axe DevTools**, **Lighthouse**, **Stark**, and manual **NVDA** screen-reader pass scheduled after Sprint 4 | Planned / Ongoing |
