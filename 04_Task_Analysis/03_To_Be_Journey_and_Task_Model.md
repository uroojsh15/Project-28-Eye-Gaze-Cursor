# To-Be User Journey Map & To-Be Task Model

> **Traceability Note:** Course Guide Step 2 requires tracing proposed To-Be improvements directly to observed As-Is pain points. Once your Phase 2 Form 1 responses are synthesized into `04_Task_Analysis/04_As_Is_Journey.md`, link each pain-point ID (`PP-01`, `PP-02`, …) into the column below.

---

## 1. To-Be User Journey Map (Target Hands-Free Experience)

| Stage | User Goal | User Action in GazeCursor P28 | Screen / Route | System Feedback & Accessibility Aid | Recovery / Safety Net | Linked As-Is Pain Point *(Phase 2)* |
|---|---|---|---|---|---|---|
| **1. Onboarding** | Understand system & trust webcam privacy | Reviews 3-step guide & local-only privacy promise | `/welcome`, `/privacy` | Calm WCAG 2.2 AA layout, plain-language local-processing guarantee | Can test via Disclosed Simulation without webcam | `PP-05` |
| **2. Camera Setup** | Start webcam cleanly & position face | Grants permission; checks live preview, iris dots & lighting badge | `/setup` | Green iris overlay, FPS/latency telemetry, `Lighting: Good/Dark/Bright` badge | Denial recovery card + Retry + Simulation switch | `PP-03`, `PP-05` |
| **3. Calibration** | Align gaze accurately to screen | Looks at 9 numbered pulsing targets (~20 sec total) | `/calibration` | Filling progress ring per target; post-fit quality band (`Good/Fair/Poor`) + mean error px | Cancel (`Esc`) anytime; 1-click Retry Calibration | `PP-05` (<2 min setup) |
| **4. Navigation & Selection** | Open tasks & click reliably without accidental hits | Moves smoothed cursor; dwells on large workspace tiles | `/workspace` | High-contrast cursor + green radial SVG dwell ring + outline highlight | Look away mid-ring to cancel; post-click cooldown | `PP-01`, `PP-03`, `PP-04` |
| **5. Core Daily Tasks** | Browse/scroll, type, control slides, learn, or play | Uses `/browse` (`UC-01`), `/keyboard` (`UC-02`), `/slides` (`UC-03`), `/learn` (`UC-04`), `/game` (`UC-05`) | Feature routes | ≥64px keys, Quick Phrases, Read Aloud, discrete & opt-in scroll zones, non-colour-only quiz feedback | Undo, Delete Word, Backspace, Bookmark, Restart | `PP-02`, `PP-06` |
| **6. Dense Controls** | Hit small toolbar items without strain | Toggles Magnification & dwells **Magnify Cluster** | `/magnify` | Opens high-contrast 1.4×–2.6× Magnified Drawer with large buttons | Closes cleanly after selection or Close button | `PP-01` (77.8% small targets) |
| **7. Rest & Adaptation** | Avoid eye fatigue & recover from drift | Presses **Pause (`Space`)** to rest; tunes dwell `400–2000ms` or recalibrates | Top bar, `/settings` | Dashed amber `PAUSED` cursor; `TRACKING_LOST` red banner + auto-recovery | Local settings persist in `localStorage` with 1-click Reset | `PP-04`, `PP-05` |

---

## 2. Streamlined To-Be Task Model (Goal → Reduced Steps)

Compared to fragmented manual workarounds, the To-Be task model standardizes every hands-free task into a short, repeatable **4-step interaction loop**:

1. **Orient:** Confirm `ACTIVE_TRACKING` status pill (if `TRACKING_LOST`, re-center face; if tired, press **Pause**).
2. **Acquire:** Look toward a generously sized target (≥56–148px); if facing a dense toolbar, trigger **Magnify Cluster** first.
3. **Confirm or Cancel:** Watch the radial progress ring fill for `dwellDurationMs` — stay to confirm (green flash) or look away to cancel cleanly.
4. **Reverse if Needed:** Use visible **Undo / Backspace / Previous Slide / Jump to Top** controls without leaving hands-free mode.
