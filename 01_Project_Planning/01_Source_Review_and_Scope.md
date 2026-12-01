# Source Review, Extracted Requirements & Scope

This document consolidates requirements extracted directly from the three source documents and explicitly separates **Source-Derived Requirements** from **Our Recommendations**.

---

## 1. Source Documents Reviewed
1. **HCI Development Projects Guide for Final-Year BSSE Students** (Course Guide)
2. **Design That Works for People** (VisualDesign Lecture Slides — Blocks 1–5 + NN/g Extensions)
3. **Project 28 Guide** (*Eye-Gaze Controlled Cursor for Hands-Free Computing*)

---

## 2. Source-Derived Requirements (Mandatory / Course-Mandated)

### A. Administrative, Deadlines & Grading (from Course Guide)
- **Deadline:** November 30, 2026; **Presentations start:** December 01, 2026.
- **Maximum Marks:** 10.
- **Marking Criteria (5 pillars):**
  1. User research quality
  2. Usability of the design
  3. Technical completeness
  4. Quality of evaluation
  5. Documentation
- **Project Management:** Create a **Jira project**, add team members and the instructor, use Git version control, and demo a working increment every two weeks.
- **Mandatory Submission Package:**
  - Requirements document
  - Personas and user journeys (As-Is & To-Be)
  - Low-fi and hi-fi clickable prototypes (e.g., Figma; cite inspiration tools such as Figma / Google Stitch)
  - Working end-to-end system
  - Test plan and real evaluation results (including fixes made and retest)
  - Final report & design rationale (with Empathy Maps, Personas, Journeys, Task Models, Flows, and STNs in Appendices)
  - User manual
  - Presentation & short demo video (with backup recording)
  - **Prompts used** (explicitly required by Course Guide!)

### B. Exact HCI Lifecycle & Artefact Sequence (from Course Guide + Slides)
1. **Step 1 — Understand Users (As-Is):**
   - Interview/survey **8–10 target users** (limited hand movement) with consent and accommodations. Never invent participants; if target users cannot be recruited, explicitly document the limitation and use secondary/expert research without misrepresenting proxy users.
   - Produce: **Empathy Maps** → **2–3 Evidence-Based Personas** → **Problem Statement** → **As-Is Journey Map** → **Hierarchical Task Analysis (HTA)** + **PACT Analysis** (Benyon).
2. **Step 2 — Define Requirements:**
   - **To-Be Task Model** & **To-Be Journey Map**.
   - **User Stories**, **FR/NFRs** (accessibility, performance, privacy), **Acceptance Criteria**, **MoSCoW** prioritization, and **Traceability Matrix** (Evidence → Pain Point → Requirement → Design → Implementation → Evaluation).
   - **Critical Rule (Course Guide Final Checklist):** *Every use case must have a user story and be tested as a task.*
3. **Step 3 — Design:**
   - **User Flows** → **Dialog Design with State Transition Networks (STNs)** (including errors, cancel, undo, timeouts, confirmations) → **Paper / Low-Fi Wireframes** → **Wizard of Oz** (explicitly disclosed if simulated) → **High-Fi Clickable Prototype (Figma)**.
   - Apply **VisualDesign Slides** standards:
     - **Visual principles:** Hierarchy, Contrast & Alignment, Proximity & Gestalt, Benyon (Visibility, Consistency, Familiarity, Affordance, Feedback), Norman's 7 principles, Shneiderman's golden rules, 8px grid, F-pattern scanning, one primary action per screen, progressive disclosure.
     - **Typography:** 1–2 neutral readable font families, body ≥16px, line-height ~1.5, 50–75 chars/line, supports 200% zoom, no long all-caps/italics.
     - **Imagery/Icons:** Consistent icon set (Material Symbols or Lucide) **always paired with text labels** where needed.
     - **Accessibility (WCAG 2.2):** POUR, ≥4.5:1 normal text contrast, ≥3:1 large text & UI components, never rely on colour alone, ≥44pt/48dp target sizes (larger for gaze), Dix's 7 Universal Design principles, Curb-cut effect. Audit with **axe, Lighthouse, Stark, and NVDA** (*never assume generated code is accessible*).
     - **Design Review:** 5-min critique using Nielsen's 10 heuristics (severity 0–4) + **I Like / I Wish / What If** prioritization.
4. **Step 4 — Architecture & Stack:**
   - System diagram (front end, camera/gaze sensor pipeline, data/local storage) and **STN mapped directly to a code state machine**.
5. **Step 5 — Iterative Build (Core Project 28 Features):**
   - Webcam-based gaze estimation (WebGazer or MediaPipe face & iris landmarks).
   - Calibration & recalibration + coordinate mapping.
   - Smoothing/filtering to reduce jitter.
   - Visible cursor + tracking status.
   - Dwell-based clicking with adjustable duration, visual progress feedback, and gaze-away cancellation.
   - On-screen keyboard & text entry.
   - Target magnification/enlargement.
   - Navigation/scrolling, pause/resume, tracking-loss recovery, privacy-aware local settings.
6. **Step 6 — Evaluation & Iteration:**
   - **Course Guide requirement:** Test with **10–15 representative users** using realistic tasks derived from HTA/use cases and STN error paths.
   - **Project 28 requirement:** Include **Fitts-style target selection tasks** (varying target size & distance, interpreted cautiously for gaze).
   - **Metrics:** Task success rate, task completion time, selection error / unintended click rate, cursor accuracy/distance error, dwell success, calibration time, recovery time, comfort/fatigue rating, **SUS (real responses & calculations)**, think-aloud + open-ended interview.
   - Fix top severity-ranked issues and **retest**.

### C. Five Mandatory Project 28 Use Cases (from Course Guide)
Because the Course Guide checklist states *"Every use case has a user story and was tested as a task"*, all five must be supported inside the system and covered in user stories and evaluation:
1. **UC-01:** Browsing the web (structured content/links/scrolling) without a mouse.
2. **UC-02:** Typing with an on-screen keyboard.
3. **UC-03:** Controlling presentation slides (next/previous/overview hands-free).
4. **UC-04:** Using a learning platform hands-free (navigating modules, reading, answering a quiz).
5. **UC-05:** Playing simple games (gaze-friendly target/memory or Fitts-like mini-game).

---

## 3. Our Recommendations (Distinct from Source Requirements)

| Area | Recommendation | Rationale |
|---|---|---|
| **Frontend Framework** | **Angular (Standalone Components + Signals + TypeScript) + Tailwind CSS** | User-specified ("keep angular"). Angular DI cleanly isolates each pipeline stage into independently unit-testable services, and Signals handle high-frequency gaze frames cleanly. |
| **Primary Gaze Engine** | **MediaPipe Face Landmarker (`@mediapipe/tasks-vision`)** evaluated first against **WebGazer.js** | MediaPipe runs locally via WebAssembly/WebGL with iris landmarks + head-pose matrix, clear Apache 2.0 license, and deterministic output. Both will be benchmarked in Phase 4 before final lock-in. |
| **Smoothing Algorithm** | **One-Euro Filter** (configurable fallback to Exponential Moving Average) | Standard in HCI pointing research: eliminates micro-jitter during fixation while preserving low latency during fast saccades. |
| **System Scope Boundary** | **Self-Contained Browser Workspace App** | Standard browsers sandbox cursor control for security; building a full hands-free workspace containing all 12 screens + interactive demos for all 5 use cases satisfies 100% of the rubric cleanly without native OS privilege failures. (Limitation documented transparently.) |
| **Colour Palette Adjustment** | Validate `#30277C`, `#F5F4FA`, `#FFFFFF`, `#1F2937`, `#16865C`, `#D94848` via WCAG 2.2 contrast formulas | Preliminary check shows `#D94848` on `#FFFFFF` is ~4.33:1 (just below 4.5:1 for normal text). Recommend darkening error text to `#B91C1C` (6.47:1) while keeping `#D94848` only for large/decorative elements if needed. |
| **Built-in Evaluation Harness** | Embed an opt-in **Fitts-Style & Task Telemetry Mode** with CSV export | Eliminates manual stopwatch errors during 10–15 user tests and guarantees honest, verifiable evaluation data. |
| **Disclosed Simulation Mode** | Add an explicit **"Simulated Gaze (Mouse Proxy — Not Real Tracking)"** toggle with a persistent banner | Satisfies Wizard-of-Oz testing and deterministic automated testing while strictly obeying the honesty rule. |
