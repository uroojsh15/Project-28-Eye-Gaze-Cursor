# Functional, STN Error-Path & Accessibility Test Matrix

## 1. Automated Unit Tests (Verified via `npm test -- --watch=false`)

| Suite | Module Tested | Status |
|---|---|---|
| `session-state.service.spec.ts` | STN transitions, Pause toggle, Camera Denied flag | Passing (3 tests) |
| `coordinate-mapper.service.spec.ts` | Selfie mirror, simulation bypass, viewport clamping | Passing (3 tests) |
| `smoothing.service.spec.ts` | One-Euro jitter attenuation, EMA filter, Raw bypass | Passing (3 tests) |
| `calibration.service.spec.ts` | Min-sample guard, 9-point polynomial fit recovery, clear | Passing (3 tests) |
| `dwell.service.spec.ts` | Dwell completion, gaze-away cancel, pause block, cooldown | Passing (4 tests) |
| `settings.service.spec.ts` | Ergonomic bounds clamping, localStorage persist & wipe | Passing (2 tests) |
| `text-buffer.service.spec.ts` | Auto-cap, shift/caps, backspace, delete word, phrases, undo | Passing (3 tests) |
| `magnification.service.spec.ts` | Scale clamping, group open/close, toggle disable | Passing (1 test) |
| `evaluation-logger.service.spec.ts` | Shannon ID math, width aggregation, CSV export | Passing (2 tests) |
| `app.spec.ts` | Root Angular application shell creation | Passing (1 test) |

---

## 2. Manual End-to-End & STN Error-Path Test Cases (Run on Real Machine)

| Test ID | Scenario / STN Transition | Expected Result | Pass / Fail |
|---|---|---|---|
| FT-01 | Deny webcam permission on `/setup` | Transitions to `CAMERA_DENIED`; shows clear recovery instructions + Simulation fallback; no crash | |
| FT-02 | Grant webcam permission & cover lens for >650ms | Transitions `ACTIVE_TRACKING` → `TRACKING_LOST`; cancels active dwell; auto-recovers when uncovered | |
| FT-03 | Run 9-point calibration on `/calibration` & cancel mid-way | Returns cleanly to `ACTIVE_TRACKING`; no orphaned timers | |
| FT-04 | Complete 9-point calibration & check error report | Displays mean residual px, quality band, and Retry/Continue buttons | |
| FT-05 | Dwell 50% on a button then look away | Radial progress ring clears immediately; zero click dispatched | |
| FT-06 | Change dwell time to 1200ms in `/settings`, reload browser | `localStorage` retains 1200ms; clicking Reset wipes storage back to 900ms | |
| FT-07 | Toggle Simulation Mode | Persistent `[SIMULATION MODE]` amber banner stays visible across all routes | |
| FT-08 | Verify all 5 mandatory use cases (`/browse`, `/keyboard`, `/slides`, `/learn`, `/game`) | Every use case completes end-to-end via dwell without physical mouse | |
| FT-09 | Complete 9 trials on `/evaluate` and click Download CSV | Valid `.csv` file downloads with `ID`, `W`, `D`, `selection_time_ms`, and `error_clicks` | |

---

## 3. WCAG 2.2 AA Accessibility Audit Checklist (VisualDesign Slides Block 3)

- [x] **Lighthouse Accessibility Audit** (Chrome DevTools on `http://localhost:4200/setup`): **Accessibility = 100/100**, **Best Practices = 100/100**, **SEO = 90/100**, **CLS = 0** (`10_Testing/lighthouse/01_lighthouse_scores_100_accessibility.png`; dev-server Performance = 54 affected by unminified dev bundle & Chrome extensions)
- [ ] **axe DevTools** scan reports 0 Critical / 0 Serious violations
- [ ] **Keyboard-only navigation (`Tab`, `Enter`, `Space`)** reaches every control with visible focus outline
- [ ] **200% Browser Zoom** produces no clipped buttons or horizontal text overflow
- [ ] **NVDA Screen Reader pass** reads status banners, STN badge (`aria-live`), and button labels cleanly
- [ ] **Network Tab Privacy Check** confirms 0 webcam frames transmitted over the network
