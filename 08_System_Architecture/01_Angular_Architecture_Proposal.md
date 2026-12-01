# Modular Angular Technical Architecture Proposal

## 1. Selected Technology Stack (Verified Local Toolchain)
- **Verified Environment:** Node.js `v24.20.0`, npm `11.19.0`, Angular CLI `22.1.7`, Git `2.55.0`
- **Frontend Framework:** **Angular 22** (Standalone Components, Signals, TypeScript strict mode)
- **Styling & Design Tokens:** **Tailwind CSS** + CSS Custom Properties mapped to WCAG 2.2 AA tokens
- **Icons:** **Lucide Angular** or **Material Symbols** (consistent style, always paired with visible text labels)
- **Webcam Capture:** Browser `navigator.mediaDevices.getUserMedia` wrapped in `CameraService`
- **Gaze Estimation (To Be Verified in Phase 4):**
  - Primary candidate: **MediaPipe Face Landmarker (`@mediapipe/tasks-vision`)** — 3D face/iris landmarks + head pose matrix, Apache 2.0, local WASM/WebGL
  - Comparison candidate: **WebGazer.js** — evaluated in Phase 4 spike; decoupled behind `GazeProvider` interface
- **Testing & Accessibility Tooling:** Karma/Jasmine or Vitest (unit tests for pure math/state modules), axe DevTools, Lighthouse, Stark, NVDA

---

## 2. End-to-End Pipeline & Data Flow

```mermaid
flowchart LR
    A["Webcam Frame\n(CameraService)"] --> B["Gaze / Iris Estimation\n(GazeEngineService)"]
    B --> C["Calibration Transform\n(CalibrationService)"]
    C --> D["Viewport Mapping\n(CoordinateMapperService)"]
    D --> E["One-Euro Smoothing\n(SmoothingService)"]
    E --> F["Gaze Cursor Overlay\n(CursorOverlayComponent)"]
    E --> G["Hit Testing & Dwell\n(DwellService)"]
    G --> H["Action Dispatch\n(Click / Scroll / Key / Magnify)"]
    I["Session State Machine\n(STN -> SessionStateService)"] -.-> B
    I -.-> G
    J["Settings & Privacy\n(SettingsService - localStorage)"] -.-> E
    J -.-> G
```

> **Performance Design Note:** Frame capture and ML inference execute inside `NgZone.runOutsideAngular()` so 30–60fps tracking never triggers unnecessary full-tree Angular change detection. Only smoothed cursor signals and discrete state transitions update reactive UI signals.

---

## 3. Modular Angular Folder Structure (`app/src/app/`)

```text
app/src/app/
├── core/
│   ├── state/
│   │   └── session-state.service.ts      # Direct code implementation of the HCI STN state machine
│   ├── camera/
│   │   └── camera.service.ts             # getUserMedia, permissions, preview stream, lighting/face checks
│   ├── gaze/
│   │   ├── gaze-provider.interface.ts    # Swappable abstraction for real & simulated trackers
│   │   ├── mediapipe-gaze.provider.ts    # MediaPipe Face Landmarker + iris feature extractor
│   │   ├── simulated-gaze.provider.ts    # Explicitly disclosed mouse-proxy Wizard-of-Oz / test provider
│   │   └── gaze-engine.service.ts        # Active provider orchestration + latency/FPS telemetry
│   ├── calibration/
│   │   └── calibration.service.ts        # 9-point sample collection, regularized regression, residual error
│   ├── mapping/
│   │   └── coordinate-mapper.service.ts  # Clamping, dead-zone handling, viewport coordinate projection
│   ├── smoothing/
│   │   └── smoothing.service.ts          # One-Euro Filter + optional EMA (pure TS, 100% unit-testable)
│   ├── dwell/
│   │   ├── dwell.service.ts              # Target hit detection, dwell timer, progress signal, gaze-away cancel
│   │   └── gaze-target.directive.ts      # Reusable [appGazeTarget] directive for any clickable button/key
│   ├── magnification/
│   │   └── magnification.service.ts      # Target zoom / regional enlargement state
│   ├── navigation/
│   │   └── scroll-zone.service.ts        # Top/bottom gaze scroll zones with safe margins
│   ├── settings/
│   │   └── settings.service.ts           # Privacy-safe localStorage persistence + reset/wipe
│   └── evaluation/
│       └── evaluation-logger.service.ts  # Fitts-style task logger (W, D, ID, MT, errors) + CSV export
├── shared/
│   ├── components/
│   │   ├── cursor-overlay/               # High-visibility gaze cursor + radial dwell progress ring
│   │   ├── status-banner/                # Tracking status, Pause/Resume, Recalibrate, Simulation disclosure
│   │   ├── magnifier-lens/               # Enlarged target overlay
│   │   └── accessible-button/            # WCAG 2.2 AA large target button with icon + label
│   └── styles/
│       └── design-tokens.css             # Colour, spacing (8px scale), typography, radius tokens
└── features/                             # All 12 Suggested Screens + 5 Mandatory Use Cases
    ├── welcome/                          # Screen 1: Welcome / Introduction
    ├── camera-setup/                     # Screens 2–3: Permissions, Preview & Positioning Guidance
    ├── calibration/                      # Screens 4–5: 9-Point Calibration, Results & Retry
    ├── workspace/                        # Screen 6: Main Cursor Workspace + UC-01 Web Browsing & Scroll
    ├── dwell-settings/                   # Screen 7: Dwell & Smoothing Settings
    ├── keyboard/                         # Screen 8: On-Screen Keyboard (UC-02)
    ├── magnification-demo/               # Screen 9: Magnification / Target Enlargement
    ├── pause-status/                     # Screen 10: Pause / Session Status
    ├── help-troubleshooting/             # Screen 11: Help & Troubleshooting
    ├── privacy/                          # Screen 12: Privacy & Local Data Info
    ├── use-cases/
    │   ├── slides-controller/            # UC-03: Hands-Free Presentation Slides
    │   ├── learning-platform/            # UC-04: Hands-Free Learning Module & Quiz
    │   └── gaze-game/                    # UC-05: Simple Gaze-Controlled Game
    └── evaluation-fitts/                 # Built-in Fitts-Style Target Selection Evaluation Mode
```

---

## 4. STN-to-Code State Machine Alignment (Course Guide Step 4)

The `SessionStateService` implements an explicit finite state machine matching the Phase 3 STN:
- `IDLE` → `REQUESTING_CAMERA` → `CAMERA_DENIED` (recovery path) | `CAMERA_READY`
- `CAMERA_READY` → `CALIBRATING` → `CALIBRATION_REVIEW` → `ACTIVE_TRACKING` | `CALIBRATING` (retry)
- `ACTIVE_TRACKING` ↔ `DWELLING` → `SELECTION_CONFIRMED` → `ACTIVE_TRACKING`
- `ACTIVE_TRACKING` ↔ `PAUSED` (user-controlled rest state; dwell disabled)
- `ACTIVE_TRACKING` ↔ `TRACKING_LOST` (automatic fallback on missing face/eyes; auto-recovers or offers recalibration)

---

## 5. Preliminary WCAG 2.2 Contrast Audit (Suggested Palette)

| Token | Suggested Hex | On `#FFFFFF` | On `#F5F4FA` | WCAG 2.2 AA Verdict | Action |
|---|---|---|---|---|---|
| Primary | `#30277C` | ~11.8:1 | ~10.8:1 | **Pass (AAA)** | Keep as primary interactive/brand colour |
| Text | `#1F2937` | ~14.7:1 | ~13.4:1 | **Pass (AAA)** | Keep for body & headings |
| Success | `#16865C` | ~4.55:1 | ~4.16:1 | **Borderline on `#F5F4FA`** | Darken success text to `#116B49` (~6.4:1) for guaranteed AA on both surfaces |
| Error | `#D94848` | ~4.33:1 | ~3.95:1 | **Fail for normal text (<4.5:1)** | Darken error text/borders to `#B91C1C` (~6.47:1) and always pair with icon + text |
| Surface / BG | `#FFFFFF` / `#F5F4FA` | — | — | **Pass** | Pair with clear `#CBD5E1` / `#64748B` component borders (≥3:1 UI contrast) |
