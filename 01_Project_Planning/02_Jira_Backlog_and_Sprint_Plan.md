# Jira Epics, Task Backlog & Sprint Plan

> **Jira Setup Requirement (Course Guide):** Create a Jira project, add all team members and your instructor, link Git branches/commits to Jira keys (e.g., `P28-14`), and maintain acceptance criteria on every story/task. An import-ready CSV is provided in `jira_backlog.csv`.

---

## 1. Jira Epics Overview (All 16 Epics)

| Epic ID | Epic Name | Primary Phase | Priority |
|---|---|---|---|
| E-01 | User Research | Phase 2 | Must |
| E-02 | Requirements | Phase 1–2 | Must |
| E-03 | HCI Analysis | Phase 2 | Must |
| E-04 | Interaction Design | Phase 3 | Must |
| E-05 | Prototyping | Phase 3 | Must |
| E-06 | Visual Design | Phase 3 | Must |
| E-07 | Gaze Engine | Phase 4–5 | Must |
| E-08 | Calibration | Phase 5 | Must |
| E-09 | Cursor System | Phase 5 | Must |
| E-10 | Dwell Interaction | Phase 5 | Must |
| E-11 | Navigation and Scroll | Phase 5 | Must |
| E-12 | On-screen Keyboard | Phase 5 | Must |
| E-13 | Magnification and Accessibility | Phase 5 | Must |
| E-14 | Testing and Evaluation | Phase 6 | Must |
| E-15 | Iteration and Improvements | Phase 6 | Must |
| E-16 | Documentation and Demo | Phase 7 | Must |

---

## 2. Detailed Sprint Plan (Biweekly Working Increments)

*Adjust calendar dates based on your team size and remaining semester schedule; each sprint ends with a demonstrable working increment and Git tag.*

### Sprint 0 — Planning, Research Setup & Feasibility Prep
- **Epics:** E-01, E-02
- **Deliverables:** Jira board configured with instructor added; Git repo & branch strategy (`main`, `develop`, `feature/*`); Research plan, consent form, interview/survey protocol; Preliminary requirements & traceability matrix.
- **Exit Criteria:** Planning package reviewed; ethics/consent ready for participant recruitment.

### Sprint 1 — User Research Synthesis, HCI Analysis & Interaction Design
- **Epics:** E-01, E-02, E-03, E-04
- **Deliverables:** Real interview/survey notes (8–10 users or documented secondary research); Themes; Empathy Maps; 2–3 Personas; Problem Statement; As-Is Journey; HTA; PACT; To-Be Journey & Task Model; User Flows; STNs (with error/recovery/cancel transitions); Finalized FR/NFR/User Stories/MoSCoW.
- **Exit Criteria:** Every requirement and user story traces back to research evidence and covers all 5 mandatory use cases.

### Sprint 2 — Prototyping, Visual System & Angular Feasibility Spike
- **Epics:** E-05, E-06, E-07
- **Deliverables:** Paper sketches, low-fi wireframes, Wizard-of-Oz test spec, clickable Figma prototype; WCAG 2.2 Design System & contrast audit; Heuristic design review (Nielsen 0–4 + I Like/I Wish/What If); Angular + Tailwind workspace scaffold; Camera permission/preview module; MediaPipe vs. WebGazer feasibility benchmark report.
- **Exit Criteria:** Proven real-time webcam landmark/gaze capture in Angular with measured FPS/latency and documented limitations.

### Sprint 3 — Core Gaze-to-Cursor Pipeline (Calibration, Mapping, Smoothing, Cursor, Dwell)
- **Epics:** E-07, E-08, E-09, E-10
- **Deliverables:** Swappable Gaze Engine (MediaPipe + disclosed Simulation Mode); 9-point Calibration + validation score + recalibration; Screen Coordinate Mapping; One-Euro Smoothing filter; High-visibility Gaze Cursor + tracking status banner; Dwell-click engine (adjustable 400–2000ms, radial progress ring, gaze-away cancellation); Pause/Resume & tracking-loss recovery.
- **Exit Criteria:** User can calibrate and reliably dwell-click targets hands-free; unit tests pass for mapping, smoothing, and dwell state machine.

### Sprint 4 — Text Entry, Magnification, Navigation & All 5 Use-Case Workspaces
- **Epics:** E-11, E-12, E-13
- **Deliverables:** Gaze-friendly Navigation & Scroll zones; On-Screen Keyboard (QWERTY, large ≥56px keys, backspace/space/clear/read-aloud); Target Magnification lens/zoom panel; Workspace modules for UC-01 (Web Reader/Browser), UC-03 (Presentation Slide Controller), UC-04 (Hands-Free Learning Platform), and UC-05 (Simple Gaze Game); Privacy-aware localStorage settings & Privacy info screen; WCAG 2.2 audit (axe, Lighthouse, NVDA).
- **Exit Criteria:** All 12 suggested screens + all 5 mandatory use cases function end-to-end with zero critical accessibility violations.

### Sprint 5 — Evaluation, Fitts-Style Testing & Iteration
- **Epics:** E-14, E-15
- **Deliverables:** Built-in Fitts-style test mode (varying target width W & distance D, CSV export); Functional test suite execution; Usability testing with 10–15 participants (10 tasks + Fitts tasks + SUS + fatigue + open-ended interview); Severity-ranked issue log (0–4); Top fixes implemented & retested with before/after comparison.
- **Exit Criteria:** Honest, unfabricated empirical data analyzed; top usability/accessibility issues fixed and re-verified.

### Sprint 6 — Documentation, Report, Presentation & Demo
- **Epics:** E-16
- **Deliverables:** Complete 15-folder repository; User Manual (16 sections); Final Report (11 sections + Appendices); Prompt Log; 31-slide Presentation; Rehearsed 14-step Live Demo + Backup Video Recording.
- **Exit Criteria:** All items on both the Course Guide Final Checklist and Project 28 Section 25 Checklist verified complete.

---

## 3. Git Workflow Standard
- **Branches:** `main` (release/demo-ready), `develop` (integration), `feat/<jira-id>-<short-name>`, `fix/<jira-id>-<short-name>`, `docs/<topic>`.
- **Commit Convention:** Conventional Commits linked to Jira IDs, e.g., `feat(dwell): P28-24 add radial progress ring and gaze-away cancel`.
- **Rule:** Every increment must pass `ng test` and `ng build` before merging into `develop`.
