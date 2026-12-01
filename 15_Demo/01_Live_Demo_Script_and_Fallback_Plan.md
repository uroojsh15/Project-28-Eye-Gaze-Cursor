# Live Demo Script & Backup Plan (Project 28 Section 21)

> **Golden Rule:** Prepare a pre-recorded backup demo video (`15_Demo/backup_demo.mp4`) before presentation day. If any live step uses Simulation Mode due to room lighting or projector glare, **explicitly announce and show the `[SIMULATION MODE]` disclosure banner**—never present simulated gaze as live webcam tracking.

---

## Pre-Demo Checklist (10 Minutes Before Presenting)
- [ ] Run `npm start` inside `Project-28/app/` and open `http://localhost:4200` in Chrome/Edge
- [ ] Close Zoom/Teams/OBS camera hooks so the webcam is free
- [ ] Position laptop at ~60 cm with even lighting on presenter's face
- [ ] Have Chrome DevTools Network tab ready (optional proof of zero video uploads)
- [ ] Keep `15_Demo/backup_demo.mp4` queued in a media player as instant fallback

---

## 14-Step Live Demo Script (~5–7 Minutes)

| Step | Screen / Route | Action to Perform | Talking Point |
|---|---|---|---|
| **1. Launch system** | `/welcome` | Open `http://localhost:4200` | Introduce Project 28: Angular 22 hands-free assistive cursor using a standard webcam |
| **2. Explain interface & privacy** | `/welcome` → `/privacy` | Point out calm WCAG 2.2 AA layout & local-only privacy card | Highlight 100% local in-browser WASM processing and zero video storage/upload |
| **3. Show camera preview** | `/setup` | Click **Start Real Webcam Tracking**; show iris landmarks & lighting badge | Show live green iris dots, FPS/latency telemetry, and lighting guidance |
| **4. Complete calibration** | `/calibration` | Run 9-point calibration; display residual error & quality band | Explain regularized 2nd-order polynomial regression mapping gaze to screen coordinates |
| **5. Demonstrate gaze cursor** | `/workspace` | Move gaze naturally across the launcher tiles | Show high-contrast cursor responding smoothly across viewport |
| **6. Show smoothing** | `/setup` or `/settings` | Briefly compare **Raw (Off)** vs **One-Euro Filter** | Explain how One-Euro eliminates fixation jitter while keeping fast eye jumps responsive |
| **7. Select target with dwell** | `/workspace` | Dwell on a tile until radial green ring completes; also look away mid-ring on another tile | Demonstrate both successful dwell selection and instant gaze-away cancellation (solving Midas Touch) |
| **8. Demonstrate navigation & scroll** | `/browse` | Dwell-select an article tab, scroll down via button and/or Auto-Scroll Zone | Covers **UC-01** (hands-free web reading & scrolling) |
| **9. Type a phrase using keyboard** | `/keyboard` | Dwell-type `"Hi"` + Quick Phrase `"Thank you"` and trigger **Read Aloud** | Covers **UC-02** (accessible large-key typing with fatigue-reducing phrases & speech) |
| **10. Magnify a target** | `/magnify` | Dwell **Magnify Cluster** on compact toolbar, then select an enlarged action | Demonstrates **FR-13** solving webcam precision limits on dense controls |
| **11. Adjust dwell settings** | `/settings` | Change dwell duration (e.g., `900ms` → `1200ms`) and verify on **Test Dwell Here** | Shows user customizability & `localStorage` persistence |
| **12. Pause and resume** | Top bar (`Space`) | Dwell **Pause** (show amber dashed cursor + `PAUSED` badge), then **Resume** | Shows user control & rest state to reduce eye fatigue |
| **13. Demonstrate recovery & extra use cases** | `/slides`, `/evaluate` | Briefly cover camera (>650ms) to trigger `TRACKING_LOST` then uncover for auto-recovery; briefly show **Slides (`UC-03`)** & **Fitts CSV Export (`FR-20`)** | Proves resilient STN error handling and empirical evaluation tooling |
| **14. Explain limitations honestly** | `/privacy` | Conclude with transparent limitations | Browser sandbox (in-app workspace only), RGB webcam accuracy vs. IR trackers, lighting/glasses sensitivity |

---

## Backup Recording Guide
Record a crisp 4–5 minute 1080p screen capture with microphone narration following Steps 1–14 above, save as `15_Demo/backup_demo.mp4`, and verify audio + playback on the presentation machine.
