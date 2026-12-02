# Project 28: Eye-Gaze Controlled Cursor for Hands-Free Computing

**Final-Year BSSE HCI Project** · Modular **Angular 22 + TypeScript + Tailwind CSS v4 + MediaPipe Face Landmarker (`@mediapipe/tasks-vision`)** assistive web application enabling hands-free cursor control, dwell selection, browsing, typing, presentation control, e-learning, simple gaming, target magnification, and Fitts-style empirical evaluation.

---

## Quick Project Links
- **GitHub Repository:** https://github.com/uroojsh15/Project-28-Eye-Gaze-Cursor
- **Jira Board (`P28`):** https://pucit-team-ln2o7cek.atlassian.net/jira/software/projects/P28/boards/2
- **Clickable Figma Prototype:** https://www.figma.com/proto/MVXIGN2gvRaJqIEnMsCSoe/Untitled?node-id=3-298&p=f&t=QmEAEtGzWS6X24mt-1&scaling=min-zoom&content-scaling=fixed&page-id=0%3A1&starting-point-node-id=1%3A227
- **User Research Survey (Form 1):** https://docs.google.com/forms/d/e/1FAIpQLSd68gbH_O_Gkj99oGc7DncprLHeYgj7pVkp_RizPplILaq4HA/viewform?usp=header
- **Post-Evaluation SUS & Fatigue Form (Form 2):** https://docs.google.com/forms/d/e/1FAIpQLSc7VU9Ao4_6LL5mDYGYdqGGFtd2nxIWy-TJb9Eh8UsfU8QCkg/viewform?usp=header

---

## Core Capabilities Implemented
- **Local Webcam Gaze Tracking:** MediaPipe 478-point Face & Iris Landmarker running 100% locally via bundled WebAssembly/WebGL (zero frames stored or uploaded), plus an explicitly labeled **Disclosed Simulation Mode (Mouse Proxy)**.
- **9-Point Calibration & Smoothing:** Regularized 2nd-order polynomial least-squares solver (`CalibrationService`) + adaptive **One-Euro Filter** (`SmoothingService`).
- **Accessible Dwell Selection:** Adjustable duration (`400–2000 ms`), radial SVG progress ring, instant gaze-away cancellation, post-click cooldown, Pause/Resume (`Space`), and `TRACKING_LOST` auto-recovery (`SessionStateService` mapped 1:1 to our formal STN).
- **All 5 Mandatory Use Cases + Assistive Tools:**
  - `UC-01`: Accessible Web Reader & Gaze Scroll (`/browse`)
  - `UC-02`: Large-Key On-Screen Keyboard with Quick Phrases & Read Aloud (`/keyboard`)
  - `UC-03`: Hands-Free Presentation Slide Controller (`/slides`)
  - `UC-04`: Hands-Free Learning Platform & Quiz (`/learn`)
  - `UC-05`: Simple Gaze Target Challenge Game (`/game`)
  - `FR-13`: Target Magnification Drawer (`/magnify`)
  - `FR-20`: Built-in Fitts-Style Evaluation Harness with CSV Export (`/evaluate`)
- **Verified Quality:** WCAG 2.2 AA contrast tokens (`#30277C`, `#F5F4FA`, `#1F2937`, `#116B49`, `#B91C1C`), 13 lazy-loaded routes (`0` build warnings), and **25/25 passing Vitest unit tests**.

---

## Quick Start (Run Locally)
```powershell
cd app
npm install
npm start
```
Open **http://localhost:4200** in Google Chrome or Microsoft Edge.

### Run Unit Tests & Production Build
```powershell
cd app
npm test -- --watch=false
npm run build
```

---

## Repository Structure
- `app/` — Modular Angular 22 + TypeScript + Tailwind CSS application
- `01_Project_Planning/` — Source Review, Jira Backlog & CSV, Risk Register
- `02_User_Research/` — Research Plan, Informed Consent, Interview Protocol, Google Forms Script
- `03_Requirements/` — FR/NFR Specification, User Stories, MoSCoW, Traceability Matrix
- `04_Task_Analysis/` — Benyon PACT Analysis, Baseline HTA, To-Be Journey & Task Model
- `05_Interaction_Design/` — User Flows, Formal STNs & Error Recovery Dialogs
- `06_Prototyping/` — Scanned Paper Sketches (`paper/`), Google Stitch Prompts & Clickable Figma Link (`figma/`)
- `07_UI_Design/` — WCAG 2.2 AA Design System & Heuristic Review Checklist
- `08_System_Architecture/` — Angular Architecture Proposal & Feasibility Test Checklist
- `09_Implementation/` — Prompt Log (`PROMPT_LOG.md`) & Setup Guide
- `10_Testing/` — Usability/Fitts Protocol, SUS Scoring Sheet, Functional & Accessibility Test Matrix
- `11_Iteration/` — Severity-Ranked Issue Log (0–4) & Before/After Retest Template
- `12_User_Manual/` — Complete 16-Section User Manual
- `13_Final_Report/` — Final Report Master Draft (11 Sections)
- `14_Presentation/` — 31-Slide Presentation Plan & Speaker Notes
- `15_Demo/` — 14-Step Live Demo Script & Fallback Recording Plan
