# Interaction Design Artefacts: User Flows, STNs & Error Dialogs (Phase 3)

> **Source Alignment:** Course Guide Step 3 (*User flows → Dialog design with STNs → Wireframes*) & Project 28 Section 7. Every state below maps directly to `SessionStateService` and `DwellService` in our Angular 22 implementation.

---

## 1. Core End-to-End User Flow (Setup → Calibration → Hands-Free Use)

```mermaid
flowchart TD
    Start([Launch App]) --> Welcome["Screen 1: Welcome & Privacy Summary"]
    Welcome --> Choice{"Choose Tracking Mode"}
    Choice -->|Real Webcam| Perm["Screen 2: Request Camera Permission"]
    Choice -->|No Webcam / Prototype Test| Sim["Enable Disclosed Simulation Mode\n(Persistent Banner)"]

    Perm -->|Granted| Preview["Screen 3: Camera Preview,\nLighting & Iris Check"]
    Perm -->|Denied / Not Found| ErrCam["Error Recovery Panel\n(Retry or Switch to Simulation)"]
    ErrCam -->|Retry| Perm
    ErrCam -->|Switch| Sim

    Preview --> CalStart["Screen 4: 9-Point Calibration"]
    Sim --> Workspace["Screen 6: Main Cursor & Dwell Workspace"]

    CalStart --> CalRes["Screen 5: Calibration Quality Review\n(Mean Error px & Quality Band)"]
    CalRes -->|Acceptable / Continue| Workspace
    CalRes -->|Poor / Retry| CalStart

    Workspace --> Action{"Hands-Free Task"}
    Action --> Browse["UC-01: Web Browsing & Scroll"]
    Action --> Type["UC-02: On-Screen Keyboard"]
    Action --> Slides["UC-03: Presentation Slides"]
    Action --> Learn["UC-04: Learning Platform"]
    Action --> Game["UC-05: Simple Gaze Game"]
    Action --> Mag["Target Magnification"]
    Action --> Tune["Dwell & Smoothing Settings"]
```

---

## 2. Formal State Transition Network (STN) — Session & Dwell Lifecycle

```mermaid
stateDiagram-v2
    [*] --> IDLE
    IDLE --> REQUESTING_CAMERA : click_start_camera
    IDLE --> ACTIVE_TRACKING : click_start_simulation [banner=ON]

    REQUESTING_CAMERA --> CAMERA_READY : permission_granted
    REQUESTING_CAMERA --> CAMERA_DENIED : permission_denied
    REQUESTING_CAMERA --> ERROR : device_missing_or_busy

    CAMERA_DENIED --> REQUESTING_CAMERA : click_retry_camera
    CAMERA_DENIED --> ACTIVE_TRACKING : switch_to_simulation [banner=ON]
    ERROR --> REQUESTING_CAMERA : click_retry_camera

    CAMERA_READY --> CALIBRATING : click_start_calibration
    CAMERA_READY --> ACTIVE_TRACKING : skip_or_quick_test

    CALIBRATING --> CALIBRATION_REVIEW : all_9_points_sampled
    CALIBRATING --> CAMERA_READY : cancel_calibration
    CALIBRATION_REVIEW --> CALIBRATING : retry_calibration
    CALIBRATION_REVIEW --> ACTIVE_TRACKING : accept_calibration

    state ACTIVE_TRACKING {
        [*] --> HOVER_NONE
        HOVER_NONE --> DWELLING : gaze_enters_target
        DWELLING --> HOVER_NONE : gaze_exits_before_duration [reset_ring]
        DWELLING --> COOLDOWN : elapsed >= dwellDurationMs [dispatch_click + flash]
        COOLDOWN --> HOVER_NONE : cooldown_elapsed_or_exit
    }

    ACTIVE_TRACKING --> PAUSED : pause_button_or_Space [disable_dwell]
    PAUSED --> ACTIVE_TRACKING : resume_button_or_Space

    ACTIVE_TRACKING --> TRACKING_LOST : no_face_for_650ms [cancel_dwell]
    TRACKING_LOST --> ACTIVE_TRACKING : face_reacquired
    TRACKING_LOST --> CALIBRATING : click_recalibrate
    TRACKING_LOST --> PAUSED : pause_button_or_Space

    ACTIVE_TRACKING --> CALIBRATING : click_recalibrate
    ACTIVE_TRACKING --> IDLE : stop_camera
```

---

## 3. Dialog & Interaction Rules (Dwell, Feedback & Cancellation)

| Interaction Event | Visual Feedback | Behavioural Rule | Accessibility Safeguard |
|---|---|---|---|
| **Gaze enters `[appGazeTarget]`** | Target border switches to `#30277C` (3px) + soft tint; radial SVG ring begins filling around cursor | Dwell timer starts from `0%` to `100%` over `dwellDurationMs` (default `900ms`, range `400–2000ms`) | Never colour alone: target border thickness + radial ring sweep + subtle scale/label change |
| **Gaze leaves before 100%** | Radial ring clears immediately; target returns to default style | Selection is cancelled cleanly; zero partial credit carried over | Prevents Midas Touch when reading across buttons |
| **Dwell reaches 100%** | Brief high-contrast confirmation flash (`#116B49` success border + "Selected" pulse) | Native `.click()` / Angular action dispatches once; enters `600ms` post-click cooldown | Prevents unintended repeated clicks while resting eyes on the same button |
| **Pause triggered** | Cursor ring turns dashed amber (`#92400E`) with `PAUSED` badge; top button switches to **Resume** | All dwell selection immediately halts; user can read screen freely without fatigue | Accessible via gaze dwell on Pause button OR `Space` key fallback |
| **Tracking lost (>650ms)** | Red (`#B91C1C`) alert banner + cursor `TRACKING LOST` badge | Active dwell cancels immediately; auto-resumes seamlessly when face returns | Plain-language guidance ("Center face, check front lighting") + Recalibrate button |

---

## 4. Error Handling Matrix

| Error Condition | Detection Trigger | User-Facing Message | Recovery Path(s) |
|---|---|---|---|
| **Camera Permission Denied** | `NotAllowedError` / `PermissionDeniedError` | Plain-language browser permission instructions | 1. **Retry Camera** button  2. **Switch to Disclosed Simulation Mode** |
| **Camera Missing / Busy** | `NotFoundError` / `NotReadableError` | Explains camera missing or used by Zoom/Teams | Close competing app + **Retry**, or **Simulation Mode** |
| **Tracking Lost** | No face landmarks for `650ms` | "Face or eyes not detected. Center your face with even front lighting." | Auto-recovery on return, **Recalibrate**, or **Check Setup** |
| **Poor Calibration** | Mean residual error > `110px` (or < 6 valid points) | "Calibration accuracy is low (~X px). Improve lighting or hold head steady and retry." | **Retry Calibration** (primary action) or **Continue Anyway** (secondary) |
| **Accidental Selection** | User triggers wrong navigation/key | Clear **Undo / Backspace / Clear** controls on every action workspace | Adjustable Dwell Slider (increase to 1200–1600ms) + **Pause** |
