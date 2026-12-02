# 31-Slide Presentation Plan & Speaker Notes (Project 28 Section 20)

> **Design Note (VisualDesign Slides):** Keep each slide uncluttered — max 3–5 short bullets, high contrast (`#30277C` / `#1F2937` on `#FFFFFF` / `#F5F4FA`), large legible fonts (≥20pt body), and real screenshots/diagrams rather than walls of text. Replace `[INSERT REAL DATA]` placeholders after Phase 2 & Phase 6 sessions.

---

| Slide # | Slide Title | Key On-Slide Content & Visuals | Speaker Note / Cue |
|---|---|---|---|
| **1** | Title & Project Overview | Project 28: Eye-Gaze Controlled Cursor for Hands-Free Computing · Team/Student Name(s) · BSSE Final-Year HCI | State the core goal in one sentence: hands-free computing via standard webcam. |
| **2** | Problem & Motivation | Conventional mouse/keyboard assume fine hand control; dedicated IR eye trackers cost \$500–\$3,000+ | Explain why an accessible, zero-extra-hardware webcam solution matters. |
| **3** | Target Users | People with limited hand mobility (chronic, injury, tremor, rehab) + curb-cut hands-free scenarios | Emphasize inclusive design without stereotypes or medical assumptions. |
| **4** | Research Methods | Online consented survey (`n = 9`: 1 direct hand-mobility user, 3 caregivers/representatives, 5 curb-cut general users) | Report participant roles transparently — never mislabel general users. |
| **5** | Research Findings | Top barriers: Small buttons (`77.8%`), Scrolling (`77.8%`), Cursor (`66.7%`); Top aid: Adjustable dwell (`88.9%`), Setup ≤2 min (`77.8%`) | Highlight usefulness scores: Gaze cursor `4.56/5`, Target magnification `4.11/5`. |
| **6** | Personas | 3 Evidence-Based Personas: 1) Daily Limited-Mobility User (`R02`), 2) Caregiver Representative (`R01/R05/R08`), 3) Curb-Cut Explorer (`R03–R09`) | Grounded strictly in `02_User_Research/07_Personas_and_Problem_Statement.md`. |
| **7** | As-Is Journey | 6-stage As-Is Journey (`PP-01`–`PP-06`): Touchpad strain (`R03`), small link misses (`77.8%`), scrolling fatigue (`77.8%`), accuracy worry (`33.3%`) | Walk through key friction points before our system. |
| **8** | Problem Statement | Limited-mobility users & caregivers need fast (<2 min), reliable hands-free cursor/click/scroll/typing without Midas Touch or strain | Tie directly back to `PP-01`–`PP-06`. |
| **9** | Requirements | FR-01..FR-20 (MoSCoW), NFRs (WCAG 2.2 AA, privacy, latency), all 5 mandatory use cases (`UC-01`–`UC-05`) | Emphasize full traceability from evidence → requirement → code → test. |
| **10** | HTA & Pain Points | `[INSERT HTA TREE: Setup → Position → Calibrate → Move → Select → Scroll → Type → Pause/Recover]` | Show where errors (Midas Touch, tracking loss, tiny targets) concentrate. |
| **11** | Proposed Solution | Self-contained Angular 22 browser workspace: webcam tracking + 9-pt calibration + dwell + keyboard + magnification | Clearly state local-only privacy and browser scope boundary. |
| **12** | To-Be Journey | `[INSERT TO-BE JOURNEY MAP]` | Show how each stage resolves an observed As-Is pain point. |
| **13** | Task Model | Streamlined To-Be subtasks with pause, cancellation, and one-step recalibration | Note reduced effort and clear error recovery at every step. |
| **14** | User Flows & STNs | Mermaid Flow + Formal STN (`IDLE → CAMERA → CALIBRATING → ACTIVE ↔ DWELL / PAUSED / TRACKING_LOST`) | Highlight Course Guide Step 4: STN maps 1:1 to `SessionStateService`. |
| **15** | Prototypes | Photos of Paper sketches, Low-Fi wireframes, Disclosed Wizard-of-Oz, and Clickable Figma prototype | Explain matching fidelity to the question (Dix) and early feedback caught. |
| **16** | Visual Design System | Verified WCAG 2.2 palette (`#30277C`, `#F5F4FA`, `#1F2937`, `#116B49`, `#B91C1C`), 8px grid, ≥16px type | Highlight darkening `#D94848` → `#B91C1C` so normal text exceeds 4.5:1 AA. |
| **17** | Accessibility | WCAG 2.2 POUR, never colour alone, ≥52–88px targets, Universal Design; **Verified Chrome Lighthouse: Accessibility 100/100, Best Practices 100/100, CLS 0** | Show `10_Testing/lighthouse/01_lighthouse_scores_100_accessibility.png` right on the slide! |
| **18** | System Architecture | Pipeline diagram: Camera → MediaPipe → Calibration → Mapper → One-Euro → Cursor & Dwell | Emphasize modular injectable Angular services and `NgZone.runOutsideAngular()`. |
| **19** | Technology Stack | Angular 22 (Standalone + Signals + TS), Tailwind CSS v4, `@mediapipe/tasks-vision` (local WASM), Vitest | Explain why Angular DI + Signals + local WASM gave clean maintainability. |
| **20** | Gaze Estimation | MediaPipe 478-point Face Landmarker (iris centers + eye corners/lids + head cues) + Disclosed Simulation | Show screenshot of green iris landmarks on live camera preview. |
| **21** | Calibration | 9-point target grid + Regularized 2nd-order polynomial least-squares fit (`CalibrationService`) | Show residual pixel error & quality band (`Good` / `Fair` / `Poor`) + Retry. |
| **22** | Dwell Interaction | Adjustable `400–2000ms` duration, radial SVG progress ring, gaze-away cancellation, cooldown, Pause | Explain how these four mechanisms jointly solve the Midas Touch problem. |
| **23** | Keyboard & Magnification | Large ≥64px dwell QWERTY keyboard (`UC-02`, quick phrases, Read Aloud) + Magnification Drawer (`FR-13`) | Show real app screenshots of `/keyboard` and `/magnify`. |
| **24** | Implementation & Quality | 13 lazy-loaded screens covering `UC-01`–`UC-05` + `FR-20`; **25/25 unit tests passing**; `447 kB` initial bundle | Mention Git commit history, Jira epics, and clean zero-warning production build. |
| **25** | Testing & Fitts-Style Evaluation | 10-task protocol (`n = 10–15`), built-in `/evaluate` Fitts harness (`W ∈ {64, 96, 132}px`), CSV export, SUS & fatigue | Remind audience: gaze Fitts metrics are interpreted cautiously vs. mouse. |
| **26** | Results | `n = 7` (`4` webcam + `3` disclosed simulation): **Mean SUS = 76.43** (Webcam `75.63`, Sim `77.50`), Confidence `5.0/5`, Timing `57%` "Too fast" | Highlight the strong timing→comfort discovery (`1/5` when too fast vs `5/5` when right). |
| **27** | Improvements & Iteration | Fixed `ISS-01` (WCAG contrast), `ISS-02` (lazy routes), `ISS-03` (raised default dwell `900→1200ms` + inline speed bar), `ISS-04` (Quick Guide for Q10) | Emphasize real evidence-driven code iteration! |
| **28** | Limitations | Browser sandbox (in-app workspace), RGB webcam angular accuracy (~2–4°), lighting/glasses glare, recruitment scope | Demonstrating honest engineering judgment earns full marks. |
| **29** | Future Work | Desktop/OS bridge (Electron/native helper), word prediction, per-user calibration profiles, multi-language (Urdu) keyboard | Tie back to Project 28 Stretch Scope. |
| **30** | Live Demo | Live walkthrough following `15_Demo/01_Live_Demo_Script_and_Fallback_Plan.md` (with backup video ready) | Clearly disclose if Simulation Mode is used at any point. |
| **31** | Conclusion & Q&A | Summary of HCI lifecycle achievements, key lessons learned, and Thank You / Questions | Invite instructor & examiner questions. |
