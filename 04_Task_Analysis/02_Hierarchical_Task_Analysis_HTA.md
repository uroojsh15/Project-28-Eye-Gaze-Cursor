# Hierarchical Task Analysis (HTA) — Baseline Goal Structure

> **Source Alignment:** Project 28 Section 5 & Course Guide Step 1–2. This HTA decomposes the overarching goal **"0. Use a computer without hands"** into tasks, subtasks, and execution plans. Empirical As-Is friction notes will be attached once Phase 2 Form 1 responses are synthesized.

---

## 1. HTA Decomposition Tree

```mermaid
flowchart TD
    G0["0. Use a Computer Without Hands"]

    G0 --> T1["1. Set Up System"]
    G0 --> T2["2. Position Camera & User"]
    G0 --> T3["3. Calibrate Gaze"]
    G0 --> T4["4. Move Gaze Cursor"]
    G0 --> T5["5. Select Target (Dwell)"]
    G0 --> T6["6. Navigate & Scroll"]
    G0 --> T7["7. Enter Text"]
    G0 --> T8["8. Pause or Recover"]

    T1 --> T1a["1.1 Open web app & review privacy"]
    T1 --> T1b["1.2 Grant webcam permission\n(or select Disclosed Simulation)"]

    T2 --> T2a["2.1 Center face in preview"]
    T2 --> T2b["2.2 Verify even lighting & iris dots"]
    T2 --> T2c["2.3 Confirm horizontal mirror"]

    T3 --> T3a["3.1 Fixate on 9 targets in sequence"]
    T3 --> T3b["3.2 Review residual error & quality"]
    T3 --> T3c["3.3 Retry if Poor / Continue if Good"]

    T4 --> T4a["4.1 Shift gaze to screen region"]
    T4 --> T4b["4.2 Rely on One-Euro smoothing"]

    T5 --> T5a["5.1 Hold gaze on target"]
    T5 --> T5b["5.2 Monitor radial progress ring"]
    T5 --> T5c["5.3 Look away to cancel OR confirm click"]
    T5 --> T5d["5.4 Magnify dense cluster if needed"]

    T6 --> T6a["6.1 Switch workspace/mode tabs"]
    T6 --> T6b["6.2 Scroll via buttons or auto-scroll zones"]
    T6 --> T6c["6.3 Control slides / lessons / game"]

    T7 --> T7a["7.1 Dwell on large keyboard keys or quick phrases"]
    T7 --> T7b["7.2 Correct with Backspace / Undo / Delete Word"]
    T7 --> T7c["7.3 Copy or Read Aloud composed text"]

    T8 --> T8a["8.1 Pause/Resume via button or Spacebar"]
    T8 --> T8b["8.2 Re-center face on TRACKING_LOST"]
    T8 --> T8c["8.3 Recalibrate if drift occurs"]
```

---

## 2. Tabular HTA Plan & Potential Error Points

| Task ID | Task / Subtask | Execution Plan | Known Gaze Friction / Error Risk | System Mitigation Built |
|---|---|---|---|---|
| **1** | **Set up system** (`1.1 → 1.2`) | Sequential; if camera denied, branch to Recovery or Simulation | Permission denial or camera busy in another app | Plain-language recovery panel + Retry + Disclosed Simulation |
| **2** | **Position camera & user** (`2.1 → 2.3`) | Check preview until face + green iris dots + good lighting appear | Dim room, backlighting, or glasses glare | Live luminance badge (`Good / Too Dark / Too Bright`) + iris overlay |
| **3** | **Calibrate** (`3.1 → 3.3`) | Repeat 9 targets; loop `3.1` if quality = Poor | Head movement during sampling causes drift | 450ms settle window + regularized polynomial solver + quality feedback |
| **4** | **Move cursor** (`4.1 → 4.2`) | Continuous loop while `ACTIVE_TRACKING` | Webcam micro-jitter causes shaking cursor | Adaptive One-Euro Filter + adjustable cutoff |
| **5** | **Select target** (`5.1 → 5.4`) | Hold for `dwellDurationMs`; exit early to cancel; magnify if dense | Midas Touch (accidental clicks) & small dense buttons | Radial SVG progress ring, gaze-away cancel, cooldown, Magnification Drawer |
| **6** | **Navigate & scroll** (`6.1 → 6.3`) | Choose UC-01 Browse, UC-03 Slides, UC-04 Learn, or UC-05 Game | Accidental continuous scrolling while reading | Discrete Scroll buttons default; Auto-Scroll Zones opt-in |
| **7** | **Enter text** (`7.1 → 7.3`) | Repeat key/phrase selection until sentence complete | Eye fatigue from slow letter-by-letter typing | ≥64px keys, Quick Phrases strip, Undo, Delete Word, Read Aloud |
| **8** | **Pause or recover** (`8.1 → 8.3`) | Anytime interrupt; resumes previous task without data loss | Eye strain or sudden head shift causing tracking loss | Global Pause (`Space` or dwell), 650ms `TRACKING_LOST` auto-recovery, 1-click Recalibrate |
