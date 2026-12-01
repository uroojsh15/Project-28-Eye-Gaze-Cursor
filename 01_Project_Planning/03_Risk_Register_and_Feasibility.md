# Risk Register & Technical Feasibility Plan

## 1. Risk Register

| Risk ID | Category | Risk Description | Likelihood | Impact | Mitigation / Contingency |
|---|---|---|---|---|---|
| R-01 | Technical (Highest) | Standard RGB webcam gaze estimation suffers from low spatial accuracy (~2–4° visual angle) and cursor jitter | High | High | Prove tracking early (Phase 4). Design large targets (≥56–80px), apply One-Euro smoothing, include 9-point calibration + Target Magnification, and document angular/pixel accuracy honestly. |
| R-02 | Technical / Env | Lighting variation, glasses glare, eye occlusion, or head movement causes tracking loss | High | High | Add camera setup preview with face-box & lighting guidance, automatic tracking-loss detection with clear recovery banner, and one-step recalibration. Do not exclude glasses wearers during testing—record impact honestly. |
| R-03 | Technical / Scope | Browser security sandbox prevents controlling the native OS Windows/macOS cursor outside the browser tab | Certain | Medium | Scope the Angular app as a self-contained assistive workspace supporting all 5 Course Guide use cases (web reader, typing, slide controller, learning module, simple game). Document browser sandbox limitation transparently. |
| R-04 | Usability (Midas Touch) | Accidental selections occur whenever users look at buttons just to read them ("Midas Touch" problem) | High | High | Provide adjustable dwell time (default ~900–1000ms), radial progress indicator, immediate gaze-away cancellation, safe rest zones, and one-action Pause/Resume. |
| R-05 | Human / Research | Recruiting 8–10 users with limited hand movement for research and 10–15 users for evaluation may face access constraints | Medium | High | Start outreach immediately in Sprint 0 (accessibility offices, disability NGOs, rehab clinics). If limited, combine available target participants with documented secondary/expert research and explicitly state sample limitations—never fabricate data or mislabel proxies. |
| R-06 | Accessibility | AI-assisted or custom Angular UI components may fail WCAG 2.2 contrast, keyboard navigation, or screen-reader semantics | Medium | High | Validate palette upfront (adjust `#D94848` for text contrast ≥4.5:1), use semantic HTML + ARIA live regions, pair all icons with labels, and run axe, Lighthouse, and NVDA audits every sprint. |
| R-07 | Performance | Running ML gaze inference + Angular change detection at 30–60fps can cause UI lag or high CPU usage | Medium | Medium | Run `requestAnimationFrame` & MediaPipe inference outside `NgZone` (`NgZone.runOutsideAngular`), push throttled coordinates via Angular Signals, and measure real frame latency. |
| R-08 | Demo Reliability | Live demo fails due to room lighting, projector glare, or camera permission hiccups | Medium | High | Prepare a pre-recorded backup demo video (`15_Demo/`), test in similar lighting beforehand, and retain a clearly labeled Simulation Mode fallback (never passed off as live tracking). |

---

## 2. Phase 4 Technical Feasibility Protocol (MediaPipe vs. WebGazer)

Before committing to the full UI, we will build a minimal Angular feasibility spike and evaluate both candidates against the same rubric:

| Criterion | MediaPipe Face Landmarker (`@mediapipe/tasks-vision`) | WebGazer.js (`webgazer`) |
|---|---|---|
| **Tracking Approach** | 478 3D face + iris landmarks + head transformation matrix (WASM/WebGL) | Built-in ridge regression mapping eye patch features to screen `(x, y)` |
| **Calibration Control** | Full custom control over 9-point ridge/polynomial calibration in Angular `CalibrationService` | Built-in implicit click calibration + explicit calibration API |
| **Angular / TS Fit** | Official TypeScript types, modern ESM, tree-shakeable, clean service encapsulation | Legacy global/UMD packaging; heavier DOM injection (often needs wrapper isolation) |
| **License & Privacy** | Apache 2.0; 100% local on-device inference (no frames sent to server) | GPLv3 (note: stricter copyleft license); 100% local in-browser |
| **Benchmark Metrics to Measure** | Init time (ms), inference latency (ms/frame), FPS, calibration residual error (px), glasses robustness, Chrome/Edge compatibility | Same metrics under identical lighting & webcam |

**Decision Rule:** Run both (or primary MediaPipe first + WebGazer comparison) on the target laptop webcam, log objective numbers into `08_System_Architecture/02_Feasibility_Report.md`, and lock the winner behind an abstract `GazeProvider` TypeScript interface so the rest of the Angular app stays decoupled.
