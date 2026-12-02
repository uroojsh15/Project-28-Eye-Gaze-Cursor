# Project 28: Eye-Gaze Controlled Cursor for Hands-Free Computing

**Stack:** Angular (Standalone Components + Signals + TypeScript) + Tailwind CSS + MediaPipe / WebGazer (to be verified in Phase 4)  
**Workspace Root:** `C:\Users\urooj\.gemini\antigravity\scratch\Project-28`

---

## Master Progress Checklist

### Phase 1: Source Review & Planning Package
- [x] Review all 3 source documents (Project 28 Guide, HCI Development Projects Guide, VisualDesign Slides)
- [x] Create 15-folder documentation structure (`01_Project_Planning/` through `15_Demo/`)
- [x] Source Review & Scope (`01_Project_Planning/01_Source_Review_and_Scope.md`)
- [x] Jira Epics, Sprint Plan & CSV Import (`01_Project_Planning/02_Jira_Backlog_and_Sprint_Plan.md`, `jira_backlog.csv`)
- [x] Risk Register & Feasibility Plan (`01_Project_Planning/03_Risk_Register_and_Feasibility.md`)
- [x] Preliminary Requirements, User Stories, MoSCoW & Traceability Matrix (`03_Requirements/01_Requirements_and_Traceability.md`)
- [x] Modular Angular Architecture Proposal (`08_System_Architecture/01_Angular_Architecture_Proposal.md`)
- [x] Initialize Prompt Log for submission (`09_Implementation/PROMPT_LOG.md`)
- [ ] **User Review Gate:** Confirm Phase 1 plan, Angular setup, and team/timeline before coding

### Phase 2: User Research & HCI Analysis
- [x] Research plan, ethics & consent form, interview/survey protocol, raw notes template, 1-click Google Forms script (`02_User_Research/`)
- [x] Real User Research Survey collected (`n = 9`, `02_User_Research/raw_survey/research_survey_responses.csv`)
- [x] Findings, Themes, Limitations, Empathy Maps, 3 Evidence-Based Personas & Problem Statement (`02_User_Research/05–07`)
- [x] Benyon PACT Analysis, Baseline HTA, As-Is Journey (`PP-01`–`PP-06`) & Traceable To-Be Journey/Task Model (`04_Task_Analysis/`)

### Phase 3: Interaction Design, Prototyping & Visual Design System
- [x] User Flows, formal STNs & Error/Dialog Handling Specs (`05_Interaction_Design/01_User_Flows_STNs_and_Error_Dialogs.md`)
- [x] WCAG 2.2 AA Design System, verified contrast audit, component states & HCI heuristic checklist (`07_UI_Design/01_WCAG_Design_System_and_Heuristic_Review.md`)
- [x] Complete Low-Fi Paper Sketches (All 5 screens scanned & organized in `06_Prototyping/paper/`) + High-Fi Clickable Figma Prototype (`06_Prototyping/figma/FIGMA_PROTOTYPE_LINK.md`)

### Phase 4: Technical Feasibility Spike (Angular)
- [x] Initialize Angular 22 + TypeScript + Tailwind CSS v4 project (`app/`) & Git repo
- [x] Camera permission, preview, lighting/positioning guidance & denial recovery (`CameraService`)
- [x] MediaPipe Face Landmarker (`@mediapipe/tasks-vision`) + Disclosed Simulation Mode + One-Euro Smoothing + Unit Tests
- [ ] **[User Action Required]** Run on real webcam and record FPS/latency/glasses observations in `08_System_Architecture/02_Feasibility_Test_Checklist.md`

### Phase 5: Incremental Angular Implementation
- [x] Sprint 1: Camera module + Gaze Engine interface (real tracker + disclosed simulation mode)
- [x] Sprint 2: 9-point Calibration (regularized polynomial solver + validation report) + Coordinate Mapping + Smoothing/One-Euro Filter + Custom Cursor
- [x] Sprint 3: Dwell Selection (configurable 400–2000ms, radial SVG progress ring, gaze-away cancellation, cooldown) + Pause/Resume + Recovery + Privacy-Safe Local Settings + 6 Routed Screens
- [x] Sprint 4: On-Screen Keyboard (`UC-02`) + Target Magnification (`FR-13`) + Web Reader & Gaze Scroll Zones (`UC-01`, `FR-14`) + Unit Tests
- [x] Sprint 5: Use-Case Modes — Presentation Slide Controller (`UC-03`), Hands-Free Learning Platform & Quiz (`UC-04`), Simple Gaze Game (`UC-05`)
- [x] Sprint 6: Built-in Fitts-Style Evaluation Harness (`FR-20`, CSV metric export) + Evaluation Protocol, SUS Sheet & Test Matrix (`10_Testing/`)

### Phase 6: Evaluation & Iteration
- [x] Functional test plan, SUS sheet, Fitts protocol & 25 automated unit tests (`10_Testing/`)
- [x] Real Usability & SUS Evaluation analyzed (`n = 7`: 4 webcam + 3 simulation, **Mean SUS = 76.43**, `10_Testing/02_SUS_Questionnaire_and_Scoring_Sheet.md`)
- [x] Evidence-backed Iteration Fixes implemented in Angular (`ISS-03`: default dwell `900→1200ms` + inline speed presets; `ISS-04`: inline Quick Guide; `11_Iteration/`)
- [ ] **[Recommended]** Run 3–5 more participants on updated `1200ms` build (plus `/evaluate` Fitts CSVs & Chrome Lighthouse screenshot) to complete Before/After Retest & reach `n = 10+`

### Phase 7: Final Deliverables
- [x] Iteration & Severity-Ranked Issue Log Template (`11_Iteration/01_Severity_Issue_Log_Template.md`)
- [x] Complete 16-Section User Manual (`12_User_Manual/USER_MANUAL.md`)
- [x] Final Report Master Draft — all 11 sections (`13_Final_Report/01_Final_Report_Master_Draft.md` — populate `[INSERT REAL DATA]` after Phase 2 & Phase 6)
- [x] 31-Slide Presentation Outline & Speaker Notes (`14_Presentation/01_31_Slide_Presentation_Plan.md`)
- [x] 14-Step Live Demo Script & Fallback Plan (`15_Demo/01_Live_Demo_Script_and_Fallback_Plan.md`)
- [ ] **[User Action Required]** Record Backup Demo Video (`15_Demo/backup_demo.mp4`) and finalize Figma + Jira links

---

## Documentation Folder Map
```text
Project-28/
├── app/                     # Modular Angular + TypeScript + Tailwind application (created in Phase 4)
├── 01_Project_Planning/     # Scope, Project Plan, Jira Backlog & CSV, Team Roles, Risk Register
├── 02_User_Research/        # Research Plan, Interview Protocol, Consent, Notes, Findings, Empathy Maps, Personas
├── 03_Requirements/         # SRS, FR/NFR, User Stories, Acceptance Criteria, MoSCoW, Traceability Matrix
├── 04_Task_Analysis/        # As-Is Journey, HTA, To-Be Journey, To-Be Task Model, Pain Points
├── 05_Interaction_Design/   # User Flows, STNs, Dialog Design, Error Handling
├── 06_Prototyping/          # Paper, Low-Fi, Wizard of Oz, Figma links/exports, Prototype Testing
├── 07_UI_Design/            # Design System, WCAG 2.2 Contrast Audit, Typography, Components, Rationale
├── 08_System_Architecture/  # Angular Architecture, Diagrams, Tech Selection, Data Flow, Feasibility Report
├── 09_Implementation/       # Prompt Log, Dev Log, Sprint Reports, Code Docs, Setup Guide, Known Issues
├── 10_Testing/              # Test Plan, Functional Cases, Usability Plan, Fitts Tests, SUS, Fatigue, Heuristic Review
├── 11_Iteration/            # Severity Issue Log, Before/After Improvements, Retest Results
├── 12_User_Manual/          # End-User Manual (16 sections)
├── 13_Final_Report/         # Final HCI Report (11 sections + Appendices)
├── 14_Presentation/         # 31-Slide Presentation Deck & Notes
└── 15_Demo/                 # 14-Step Demo Script & Backup Recording
```
