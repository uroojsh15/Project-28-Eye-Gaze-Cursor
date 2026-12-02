# Final Year HCI Project Report — Project 28: Eye-Gaze Controlled Cursor for Hands-Free Computing

**Course:** Human-Computer Interaction (BSSE Final Year)  
**Author(s):** *[Insert Student Name(s) & Roll Number(s)]*  
**Supervisor / Instructor:** *[Insert Instructor Name]*  
**Date:** *[Insert Submission Date]*  
**Repository / Workspace:** `Project-28/` (Angular 22 + TypeScript + Tailwind CSS v4 + MediaPipe)

> **Drafting Integrity Notice:** All architecture, design decisions, WCAG verifications, and automated unit-test figures in this draft are 100% real and verified from our implementation. Sections marked **`[INSERT REAL EMPIRICAL DATA]`** must be populated strictly from your genuine Phase 2 user research and Phase 6 evaluation sessions — never fabricated.

---

## 1. Introduction

### 1.1 Background and Problem
Conventional personal computing relies heavily on fine upper-limb motor control via a physical mouse and keyboard. For individuals experiencing limited hand mobility—due to congenital motor conditions, repetitive strain injury, tremor, spinal cord injury, or temporary recovery—standard pointing and typing interfaces create substantial barriers to education, communication, and independent work. While commercial infrared eye-tracking devices exist, their high hardware cost restricts everyday adoption.

### 1.2 Motivation and Objectives
This project explores whether a **standard built-in laptop webcam**, combined with thoughtful Human-Computer Interaction (HCI) engineering, can provide a reliable, accessible, and privacy-respecting hands-free computing environment.

**Primary Objectives:**
1. Estimate eye gaze locally in the browser from standard webcam video.
2. Provide an understandable, repeatable 9-point calibration and coordinate-mapping workflow.
3. Reduce raw estimation jitter using adaptive signal smoothing (One-Euro Filter).
4. Enable hands-free clicking through adjustable dwell interaction with clear visual feedback and instant gaze-away cancellation.
5. Support all five course-mandated use cases: web browsing/scrolling (`UC-01`), on-screen typing (`UC-02`), presentation slide control (`UC-03`), hands-free e-learning (`UC-04`), and simple games (`UC-05`), complemented by target magnification, pause/resume, and tracking-loss recovery.
6. Evaluate usability, task completion, errors, Fitts-style target performance, perceived usability (SUS), and eye fatigue honestly with real participants.

### 1.3 Scope and Limitations
The system is delivered as a modular, self-contained **Angular 22 web application** executing 100% locally in Chromium browsers. Because browser security sandboxes prevent web pages from moving the native operating system pointer across external desktop apps, all hands-free tasks operate within the application's integrated assistive workspace. Additional honest limitations include standard RGB webcam angular precision (~2–4°), sensitivity to dim or backlit rooms, and glare from eyeglasses.

---

## 2. Literature Review and Related Work

### 2.1 Assistive Gaze Interaction and the Midas Touch Problem
Jacob (1991) identified the foundational challenge of eye-controlled interfaces—the **Midas Touch problem**—wherein every object a user looks at for visual inspection risks triggering an unintended activation. Prior HCI literature addresses this primarily through **dwell-time selection** paired with progressive visual feedback, gaze-away cancellation, and explicit rest/pause modes (Dix et al., 2004; Benyon, 2019).

### 2.2 Webcam-Based Gaze Estimation and Smoothing
Unlike dedicated infrared corneal-reflection trackers, webcam-based approaches infer gaze from RGB facial and iris landmarks (e.g., WebGazer.js ridge regression or MediaPipe 478-point Face Landmarker with iris geometry). Raw RGB estimates exhibit noticeable fixation jitter; Casiez, Roussel, and Vogel (2012) introduced the **One-Euro Filter**, an adaptive low-pass filter that heavily smooths low-velocity fixation jitter while minimizing lag during rapid movements—making it ideal for gaze cursors.

### 2.3 Accessibility, Visual Design, and Evaluation Standards
Our design grounds every UI decision in **WCAG 2.2 AA** (W3C, 2023 — POUR principles, ≥4.5:1 normal text contrast, ≥3:1 UI component contrast, non-colour-only cues), **Universal Design** (Dix et al., 2004), **Nielsen's 10 Usability Heuristics**, **Shneiderman's Eight Golden Rules**, and **Fitts-style empirical evaluation** paired with the **System Usability Scale (SUS)** (Brooke, 1996).

### 2.4 Research Gap Addressed
Existing browser gaze demos frequently expose raw, jittery pointers without holistic error recovery, privacy transparency, or accessible target ergonomics. Project 28 bridges this gap by uniting an end-to-end HCI lifecycle (STNs, WCAG 2.2 AA, iterative testing) with a modular, unit-tested Angular pipeline supporting realistic everyday tasks.

---

## 3. User Research and HCI Analysis

- **3.1 Method & Ethics:** Online semi-structured survey (`02_User_Research/raw_survey/research_survey_responses.csv`) with explicit informed consent (`100%` consented, `n = 9`, anonymized `R01`–`R09`).
- **3.2 Participants & Honest Role Disclosure:** Out of **`n = 9`** respondents, **`1` (`11.1%`, `R02`)** directly experiences difficulty using hands or arms, **`3` (`33.3%`, `R01, R05, R08`)** responded on behalf of someone with limited hand mobility, and **`5` (`55.6%`, `R03, R04, R06, R07, R09`)** are general computer users interested in hands-free technology (explicitly reported as curb-cut/secondary perspectives rather than motor-impaired users). `7/9 (77.8%)` use a computer daily and `2/9` a few times a week.
- **3.3 Key Findings & Themes (`02_User_Research/05_Findings_Themes_and_Limitations.md`):**
  - Top difficult/tiring tasks: **Clicking small buttons/links (`7/9 = 77.8%`)**, **Scrolling (`7/9 = 77.8%`)**, **Moving/controlling the cursor (`6/9 = 66.7%`)**, and **Typing (`4/9 = 44.4%`)**.
  - Feature usefulness (1–5 scale): **Gaze cursor `4.56`**, **Gaze selection `4.11`**, **Target enlargement `4.11`**, **On-screen keyboard `3.78`**.
  - Most requested selection aids: **Adjustable selection time (`8/9 = 88.9%`)**, **Visible countdown (`6/9 = 66.7%`)**, **Cancel by looking away (`6/9 = 66.7%`)**, **Pause button (`6/9 = 66.7%`)**, and **Larger buttons (`3/9 = 33.3%`)**.
  - Setup tolerance: **`7/9 (77.8%)`** expect setup/calibration in **≤ 2 minutes** (`4/9` under 1 min). Primary concerns — **accuracy/reliability (`3/9`)** and **eye strain (`1/9`)** — were voiced specifically by mobility-impaired/caregiver respondents (`R01, R02, R05, R08`). `R03` requested *"Integrating speech based Actions."*
- **3.4 Empathy Maps & Personas:** Two evidence-backed Empathy Maps (`02_User_Research/06_Empathy_Maps.md`) and three evidence-based Personas (`02_User_Research/07_Personas_and_Problem_Statement.md`: Daily Limited-Mobility User, Caregiver/Representative, and Curb-Cut Hands-Free Explorer).
- **3.5 Problem Statement:** People with limited hand or arm mobility (and their caregivers) need a fast-to-set-up, reliable, webcam-based way to move a cursor, click small targets, scroll, and type hands-free, because standard mice, touchpads, and keyboards make clicking small links (`77.8%`), scrolling (`77.8%`), and cursor control (`66.7%`) tiring or inaccessible, while existing workarounds lack adjustable dwell, countdown, gaze-away cancellation, and pause controls.
- **3.6 As-Is Journey, HTA & Pain Points:** Six traceable pain points (`PP-01`–`PP-06`) documented in `04_Task_Analysis/04_As_Is_Journey_and_Pain_Points.md`, decomposed in `04_Task_Analysis/02_Hierarchical_Task_Analysis_HTA.md`, and mapped to our To-Be model (`04_Task_Analysis/03_To_Be_Journey_and_Task_Model.md`).

---

## 4. Requirements Specification

- **4.1 Functional & Non-Functional Requirements:** Full catalogue of `FR-01`–`FR-21` and `NFR-01`–`NFR-07` documented in `03_Requirements/01_Requirements_and_Traceability.md`.
- **4.2 User Stories & Mandatory Use Cases:** Ten traceable user stories (`US-01`–`US-10`) covering every mandatory use case (`UC-01` Web Browsing, `UC-02` On-Screen Keyboard, `UC-03` Presentation Slides, `UC-04` Learning Platform, `UC-05` Simple Game) plus Setup, Calibration, Dwell, Magnification, and Pause/Recovery.
- **4.3 MoSCoW Prioritization & Traceability Matrix:** Prioritized Must/Should/Could/Won't scope with end-to-end traceability from user pain points through Angular modules to evaluation tasks (`03_Requirements/01_Requirements_and_Traceability.md`).

---

## 5. HCI Design

- **5.1 PACT & Context of Use (Benyon):** People (diverse motor abilities, glasses wearers, varying tech familiarity), Activities (browse, type, present, learn, play), Contexts (home/study desks, variable indoor lighting), Technologies (standard laptop webcams, Chrome/Edge, local WASM).
- **5.2 User Flows & State Transition Networks (STNs):** Formal STN covering `IDLE`, `REQUESTING_CAMERA`, `CAMERA_DENIED`, `CAMERA_READY`, `CALIBRATING`, `ACTIVE_TRACKING` (`DWELLING`/`COOLDOWN`), `PAUSED`, and `TRACKING_LOST` (`05_Interaction_Design/01_User_Flows_STNs_and_Error_Dialogs.md`).
- **5.3 Prototyping Progression:** Paper sketches (`06_Prototyping/paper/`) → Disclosed Wizard-of-Oz Simulation Mode (embedded in the Angular app) → High-fi Clickable Figma Prototype (generated with **Google Stitch** `stitch.withgoogle.com` and wired in **Figma** `figma.com`: https://www.figma.com/proto/MVXIGN2gvRaJqIEnMsCSoe/Untitled?node-id=3-298&p=f&t=QmEAEtGzWS6X24mt-1&scaling=min-zoom&content-scaling=fixed&page-id=0%3A1&starting-point-node-id=1%3A227).
- **5.4 Visual Design System & WCAG 2.2 AA Verification:** Calm 8px grid, ≥16px body text (`line-height: 1.5`), generous `52–148px` targets, icons paired with text labels. During contrast validation, the suggested `#D94848` error hex (~4.33:1) and `#16865C` success on `#F5F4FA` (~4.16:1) were darkened to `#B91C1C` (6.5:1) and `#116B49` (5.9–6.4:1) to satisfy strict WCAG 2.2 AA normal-text contrast (`07_UI_Design/01_WCAG_Design_System_and_Heuristic_Review.md`).

---

## 6. Architecture and Implementation

### 6.1 Modular Angular 22 Architecture
The application is implemented in **Angular 22** (Standalone Components, Signals, TypeScript strict mode) with **Tailwind CSS v4** and **13 lazy-loaded feature routes** (`447.75 kB` initial / `115.27 kB` gzipped, zero build warnings).

**Data-Flow Pipeline:**  
`CameraService` (persistent background `<video>` stream + brightness check) → `GazeEngineService` (`NgZone.runOutsideAngular()` 30–60fps loop; `MediaPipeGazeProvider` via locally bundled `/wasm` OR explicitly disclosed `SimulatedGazeProvider`) → `CalibrationService` (9-point regularized 2nd-order polynomial least-squares solver) → `CoordinateMapperService` (viewport projection & clamping) → `SmoothingService` (One-Euro Filter / EMA / Raw) → `CursorOverlayComponent` (SVG radial dwell arc + non-colour-only state badges) & `DwellService` + `[appGazeTarget]` (hit detection, gaze-away cancel, post-click cooldown).

### 6.2 STN-to-Code Mapping & Privacy
`SessionStateService` implements the formal STN directly as a reactive TypeScript state machine. `SettingsService` stores only interaction preferences in `localStorage` with one-click deletion; zero webcam images or frames are stored or uploaded.

### 6.3 Implemented Workspaces & Automated Verification
All 12 suggested screens plus all 5 mandatory use cases (`/welcome`, `/setup`, `/calibration`, `/workspace`, `/browse`, `/keyboard`, `/slides`, `/learn`, `/game`, `/magnify`, `/settings`, `/evaluate`, `/privacy`) are implemented and backed by **25 passing Vitest unit tests across 10 suites**.

*(Insert real application screenshots from your running build here.)*

---

## 7. Testing and Evaluation

- **7.1 Functional & Accessibility Verification:** **25/25 automated Vitest unit tests** passing across 10 suites (`SessionState`, `Calibration`, `CoordinateMapper`, `Smoothing`, `Dwell`, `Settings`, `TextBuffer`, `Magnification`, `EvaluationLogger`, `App`), zero build warnings (`447 kB` initial / 13 lazy chunks), and **Chrome Lighthouse Audit verified Accessibility = 100/100, Best Practices = 100/100, SEO = 90/100, Cumulative Layout Shift (CLS) = 0** (`10_Testing/lighthouse/01_lighthouse_scores_100_accessibility.png`, `02_lighthouse_metrics_cls0.png`). *(Note: dev-server Performance scored 54 due to unminified development mode and active Chrome extensions.)*
- **7.2 Empirical Evaluation Setup (`n = 7`):** Seven real participants (`P01`–`P07`) evaluated the system (`10_Testing/raw_evaluation/usability_evaluation_responses.csv`): **`4` under live webcam gaze tracking** (`P01, P02, P03, P07`) and **`3` under explicitly disclosed prototype simulation** (`P04, P05, P06`).
- **7.3 Verified SUS Scores & Comfort Results (`10_Testing/02_SUS_Questionnaire_and_Scoring_Sheet.md`):**
  - **Overall Mean SUS (`n = 7`):** **`76.43 / 100`** (`SD = 7.48`, range `65.0–85.0` — **Good / Grade B**, above the 68.0 benchmark).
  - **Real Webcam Gaze Tracking SUS (`n = 4`):** **`75.63`** (`P01=67.5`, `P02=80.0`, `P03=77.5`, `P07=77.5`).
  - **Disclosed Prototype Simulation SUS (`n = 3`):** **`77.50`** (`P04=82.5`, `P05=85.0`, `P06=65.0`).
  - **Highest-Scoring Dimensions:** User confidence (`Q9 = 5.00/5`), quick learnability (`Q7 = 4.86/5`), willingness to use frequently (`Q1 = 4.57/5`), and low complexity (`Q2 = 1.57/5`).
  - **Key Diagnostic Findings:** **`4/7 (57.1%)`** felt the initial `900 ms` dwell timing was **"Too fast"** (`P01, P02, P04, P06`), and `3` of those `4` rated Comfort **`1/5`**, whereas all `3` participants who felt timing was **"About right"** (`P03, P05, P07`) rated Comfort **`5/5`** (overall Comfort mean `3.14/5`). `2/4` webcam users (`P03, P07`) reported a single accidental click (`"Yes, once"`), and `Q10` (*"needed to learn a lot before getting going"*) averaged `3.71/5`.
- **7.4 Fitts-Style Evaluation Harness & Limitation Note:** Built-in `/evaluate` Fitts harness (`W ∈ {64, 96, 132}px`, Shannon $ID = \log_2(D / W + 1)$, CSV export) is verified and ready (`[INSERT EXPORTED FITTS CSV SUMMARY TABLE IF ADDITIONAL SESSIONS ARE RECORDED]`). Current evaluation sample (`n = 7`) is transparently reported as slightly below the 10–15 target and is positioned for follow-up retesting of Iteration Fixes `ISS-03` & `ISS-04`.

---

## 8. Iterative Improvements

Every major finding was logged with Nielsen severity (`0–4`) in `11_Iteration/01_Severity_Issue_Log_Template.md` and fixed directly in code:
1. **`ISS-01` (Severity 3 — WCAG Contrast):** Darkened `#D94848` → `#B91C1C` (6.5:1) and `#16865C` → `#116B49` (5.9–6.4:1) and paired all cursor/status indicators with shape and text labels.
2. **`ISS-02` (Severity 2 — Startup Performance):** Converted all 13 screens to lazy-loaded Angular routes, dropping initial bundle size from `508.47 kB` to `447.75 kB` (`0` warnings).
3. **`ISS-03` (Severity 3 — Dwell Timing "Too Fast" for 57% of Evaluators):** Raised default `dwellDurationMs` in `SettingsService` from `900 ms` → **`1200 ms`** and `dwellCooldownMs` from `650 ms` → **`800 ms`**, and added a 1-dwell **Dwell Speed Selector (`Fast 800ms` / `Comfortable 1200ms` / `Relaxed 1600ms`)** directly on `/workspace`.
4. **`ISS-04` (Severity 3 — Onboarding Learning Curve on SUS `Q10 = 3.71/5`):** Added a concise inline 3-step **"Quick Guide"** banner directly above `/workspace` tiles (*Look → Hold green ring → Look away to cancel / Space to pause*).
5. **`ISS-05` (Severity 2 — Single Accidental Webcam Clicks for `P03, P07`):** Mitigated by `ISS-03` (`1200 ms` default dwell + `800 ms` cooldown). *(Add before/after retest table here after retesting with 3–5 users.)*

---

## 9. Conclusion and Future Work
Project 28 demonstrates that a standards-compliant, privacy-first webcam gaze interface can enable meaningful hands-free computing across browsing, typing, presenting, learning, and gaming when engineered around human perception and error tolerance. Future work includes optional OS-level pointer integration (via a local Electron/native accessibility bridge), context-aware word prediction for faster typing, personalized calibration profiles, and bilingual (Urdu/English) on-screen keyboard layouts.

---

## 10. References
1. Benyon, D. (2019). *Designing User Experience: A Guide to HCI, UX and Interaction Design* (4th ed.). Pearson.
2. Brooke, J. (1996). SUS: A "Quick and Dirty" Usability Scale. In *Usability Evaluation in Industry* (pp. 189–194). Taylor & Francis.
3. Casiez, G., Roussel, N., & Vogel, D. (2012). 1€ Filter: A Simple Speed-Based Low-Pass Filter for Noisy Input in Interactive Systems. *Proceedings of CHI 2012*, 2527–2530.
4. Dix, A., Finlay, J., Abowd, G. D., & Beale, R. (2004). *Human-Computer Interaction* (3rd ed.). Pearson Prentice Hall.
5. Jacob, R. J. K. (1991). The Use of Eye Movements in Human-Computer Interaction Techniques: What You Look At Is What You Get. *ACM Transactions on Information Systems*, 9(2), 152–169.
6. Nielsen, J. (1994/2024). *10 Usability Heuristics for User Interface Design*. Nielsen Norman Group (nngroup.com).
7. W3C. (2023). *Web Content Accessibility Guidelines (WCAG) 2.2*. World Wide Web Consortium.
8. Google MediaPipe. *Face Landmarker Task Guide (`@mediapipe/tasks-vision`)*. ai.google.dev/edge/mediapipe.

---

## 11. Appendices Checklist (Attach All Supporting Evidence)
- **Appendix A:** Consent Form & Interview/Survey Protocol (`02_User_Research/`)
- **Appendix B:** Anonymized Research Notes & Empathy Maps (`02_User_Research/`)
- **Appendix C:** Personas, As-Is/To-Be Journeys & HTA (`02_User_Research/`, `04_Task_Analysis/`)
- **Appendix D:** User Flows, STNs & Wireframes/Figma Screens (`05_Interaction_Design/`, `06_Prototyping/`)
- **Appendix E:** Prompts Used Log (`09_Implementation/PROMPT_LOG.md`)
- **Appendix F:** Usability Protocol, Raw Fitts CSVs, SUS Sheets & Accessibility Audits (`10_Testing/`)
- **Appendix G:** User Manual (`12_User_Manual/USER_MANUAL.md`)
