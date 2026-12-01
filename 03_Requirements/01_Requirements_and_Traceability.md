# Requirements Specification, User Stories, MoSCoW & Traceability Matrix

> **Status:** Baseline extracted from Source Documents (Course Guide, Project 28 Plan, VisualDesign Slides). Evidence column will be linked to empirical findings after Phase 2 User Research is completed.

---

## 1. Functional Requirements (FR)

| ID | Requirement | MoSCoW | Source |
|---|---|---|---|
| FR-01 | Camera access request, explicit permission handling, and graceful denial flow | Must | Project 28 Guide |
| FR-02 | Camera preview, positioning/lighting guidance, and live tracking status indicator | Must | Project 28 Guide |
| FR-03 | Real-time webcam-based gaze estimation (verified MediaPipe or WebGazer) + explicitly disclosed Simulation Mode for testing | Must | Project 28 + Course Guide |
| FR-04 | Guided multi-point (e.g., 9-point) calibration workflow with accuracy feedback | Must | Project 28 + Course Guide |
| FR-05 | Coordinate mapping from estimated gaze features to usable viewport coordinates | Must | Project 28 Guide |
| FR-06 | Real-time smoothing/filtering (e.g., One-Euro Filter) to reduce cursor jitter | Must | Project 28 + Course Guide |
| FR-07 | High-visibility custom gaze cursor overlay showing active/paused/lost states | Must | Project 28 Guide |
| FR-08 | Dwell-based target selection (hands-free clicking) | Must | Project 28 + Course Guide |
| FR-09 | Adjustable dwell duration (e.g., 400ms–2000ms) | Must | Project 28 + Course Guide |
| FR-10 | Clear visual dwell progress feedback (e.g., radial progress ring + target highlight) | Must | Project 28 + Course Guide |
| FR-11 | Automatic dwell cancellation/reset when gaze leaves target before completion | Must | Project 28 Guide |
| FR-12 | Accessible on-screen keyboard and text entry workspace (UC-02) | Must | Project 28 + Course Guide |
| FR-13 | Target magnification / enlargement lens or zoom mode for dense targets | Must | Project 28 + Course Guide |
| FR-14 | Hands-free navigation and scrolling (gaze scroll zones / controls) supporting web browsing (UC-01) | Must | Project 28 + Course Guide |
| FR-15 | Pause and resume gaze selection to prevent eye fatigue and accidental clicks | Must | Project 28 Guide |
| FR-16 | One-step recalibration reachable from any active workspace | Must | Project 28 Guide |
| FR-17 | Clear, plain-language error messages and recovery paths (camera denied, tracking lost, poor calibration) | Must | Project 28 + Course Guide |
| FR-18 | Privacy-aware local persistence of user settings (dwell time, smoothing, cursor size) with clear reset/delete | Should | Project 28 Guide |
| FR-19 | Hands-free task workspaces for remaining Course Guide use cases: Presentation Slide Controller (UC-03), Learning Platform Module (UC-04), and Simple Gaze Game (UC-05) | Must | Course Guide (Checklist: every use case tested) |
| FR-20 | Built-in Fitts-style target selection test harness (varying width W & distance D) with CSV metric export | Must | Project 28 + Course Guide |
| FR-21 | Stretch features (word prediction, optional audio cues, custom user profiles, session stats) — *only after core is stable* | Could / Won't (v1) | Project 28 Guide |

---

## 2. Non-Functional Requirements (NFR)

| ID | Category | Requirement | Verification Method |
|---|---|---|---|
| NFR-01 | Accessibility (WCAG 2.2 AA) | Contrast ≥4.5:1 (normal text), ≥3:1 (large text & UI components); never colour alone; full keyboard fallback; ARIA live regions; ≥48dp targets (≥56–80px for gaze); 200% text resize without loss of content | Stark, axe DevTools, Lighthouse, NVDA |
| NFR-02 | Visual & HCI Quality | 8px grid, clear hierarchy, one primary action per screen, body ≥16px, line-height 1.5, 50–75 chars/line, consistent icon library with text labels, progressive disclosure | Nielsen Heuristics (0–4), Universal Design, VisualDesign Rubric |
| NFR-03 | Performance | Responsive gaze cursor and dwell feedback; measure and report real FPS and end-to-end frame latency (target ≥20–30 FPS on standard laptop webcam) | Chrome DevTools Performance + built-in latency logger |
| NFR-04 | Reliability | Zero unhandled crashes on camera denial, camera disconnect, face/eye occlusion, or poor calibration; deterministic STN state transitions | Unit tests + STN error-path manual/E2E tests |
| NFR-05 | Privacy | 100% local on-device video processing; zero video/image frames stored or transmitted; transparent Privacy & Data screen | Code audit + Network tab inspection |
| NFR-06 | Maintainability | Modular Angular standalone architecture with independently unit-testable services (`Camera`, `Gaze`, `Calibration`, `Mapping`, `Smoothing`, `Dwell`) | `ng test`, code review, architecture docs |
| NFR-07 | Compatibility | Verified on modern Chromium (Chrome/Edge) on Windows with standard 720p webcam; browser/OS constraints documented | Compatibility test matrix |

---

## 3. Baseline User Stories (Covering All 5 Mandatory Course Use Cases)

- **US-01 (Setup & Privacy):** As a user with limited hand mobility, I want clear camera setup guidance and local-only processing assurances, so that I can start hands-free tracking safely and confidently. *(FR-01, FR-02, FR-17, NFR-05)*
- **US-02 (Calibration):** As a user, I want a short, understandable calibration process with accuracy feedback and easy recalibration, so that the cursor tracks where I look. *(FR-04, FR-05, FR-16)*
- **US-03 (Smooth Cursor & Dwell):** As a user, I want a steady gaze cursor with adjustable dwell time, clear progress feedback, and gaze-away cancellation, so that I can click accurately without accidental selections. *(FR-06, FR-07, FR-08, FR-09, FR-10, FR-11)*
- **US-04 (UC-01 Web Browsing):** As a user, I want to navigate links and scroll articles hands-free using gaze controls, so that I can browse web content without a mouse. *(FR-14)*
- **US-05 (UC-02 Typing):** As a user, I want an accessible on-screen keyboard with large dwell targets, so that I can compose and edit text hands-free. *(FR-12)*
- **US-06 (UC-03 Presentation Slides):** As a presenter/student, I want to advance, rewind, and jump between presentation slides using gaze dwell, so that I can deliver presentations hands-free. *(FR-19)*
- **US-07 (UC-04 Learning Platform):** As a student, I want to open lessons, read content, and select quiz answers hands-free, so that I can use an e-learning platform independently. *(FR-19)*
- **US-08 (UC-05 Simple Game):** As a user, I want to play a simple gaze-controlled game, so that I can practise gaze precision and enjoy accessible recreation. *(FR-19)*
- **US-09 (Magnification):** As a user selecting small or clustered items, I want to magnify targets on screen, so that selection requires less eye strain and causes fewer errors. *(FR-13)*
- **US-10 (Pause & Recovery):** As a user, I want to pause/resume gaze clicking and recover quickly if tracking is lost, so that I stay in control and avoid fatigue. *(FR-15, FR-17, FR-18)*

---

## 4. Traceability Matrix (Skeleton — To Be Populated Across Phases)

| Req ID | Research Evidence / Pain Point *(Phase 2)* | User Story | STN State / Design Artefact *(Phase 3)* | Angular Module *(Phase 5)* | Test Case / Evaluation Task *(Phase 6)* |
|---|---|---|---|---|---|
| FR-01, FR-02 | *Pending Phase 2* | US-01 | S1 Setup, S2 Preview, E1 CameraDenied | `CameraService`, `SetupComponent` | Task 1: Start & position camera; FT-01 |
| FR-03..FR-05 | *Pending Phase 2* | US-02 | S3 Calibrating, S4 CalResult | `GazeEngineService`, `CalibrationService`, `CoordinateMapperService` | Task 2: Complete calibration; FT-02 |
| FR-06, FR-07 | *Pending Phase 2* | US-03 | S5 ActiveTracking | `SmoothingService`, `CursorOverlayComponent` | Task 3: Move cursor to target; FT-03 |
| FR-08..FR-11 | *Pending Phase 2* | US-03 | S6 Dwelling, S7 Selected | `DwellService`, `DwellDirective` | Task 4: Dwell select & cancel; FT-04 |
| FR-14 | *Pending Phase 2* | US-04 (UC-01) | S5 ActiveTracking (Browse) | `NavigationScrollService`, `BrowseWorkspaceComponent` | Task 5 & 6: Navigate & scroll; FT-05 |
| FR-12 | *Pending Phase 2* | US-05 (UC-02) | S8 KeyboardMode | `KeyboardComponent`, `TextBufferService` | Task 7: Type short phrase; FT-06 |
| FR-13 | *Pending Phase 2* | US-09 | S9 Magnified | `MagnificationService`, `MagnifierOverlayComponent` | Task 8: Magnify target; FT-07 |
| FR-15..FR-18 | *Pending Phase 2* | US-10 | S10 Paused, E2 TrackingLost | `SessionStateService`, `SettingsService` | Task 9 & 10: Pause/resume & recover; FT-08 |
| FR-19 | *Pending Phase 2* | US-06..08 (UC-03..05) | S5 Sub-modes (Slides/Learn/Game) | `SlidesModeComponent`, `LearningModeComponent`, `GazeGameComponent` | Use-case tasks UC-03, UC-04, UC-05 |
| FR-20 | *Pending Phase 2* | Evaluation | S11 EvaluationHarness | `FittsTestComponent`, `EvaluationLoggerService` | Fitts-style evaluation protocol |
