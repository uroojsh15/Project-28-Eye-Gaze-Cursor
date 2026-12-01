# PACT Analysis (Benyon — Designing Interactive Systems)

> **Source Alignment:** VisualDesign Slides Block 1 (*Benyon: PACT & envisionment*), Block 3 (*Inclusive design: plan for the full range of human abilities, not an average user*), and Final Report Section 5.1.

---

## 1. People (Who Uses the System)
- **Physical & Motor Diversity:** Users with limited upper-limb or hand mobility (chronic motor conditions, tremor, repetitive strain injury, temporary wrist/arm injury, rehabilitation recovery), plus able-bodied users in hands-free scenarios (*Curb-Cut Effect*).
- **Sensory & Visual Variability:** Users with or without prescription eyeglasses or contact lenses, varying visual acuity (requiring ≥16px body text, 200% zoom support, and high contrast ≥4.5:1), and varying sensitivity to eye fatigue.
- **Cognitive & Technical Range:** Novice to experienced computer users; interfaces must avoid technical ML jargon, show one clear primary action per screen, and provide predictable, calm visual feedback.
- **Ethical Note:** Avoid stereotypes or unsupported medical assumptions; update specific persona details only after Phase 2 real research responses are collected.

---

## 2. Activities (What Users Want to Accomplish)
- **Setup & Calibration (Infrequent, Low-Tolerance for Friction):** Grant camera access, verify face/lighting in preview, and complete a quick (<25 sec) 9-point calibration; repeat only when posture or lighting shifts.
- **Core Pointing & Selection (Continuous, Frequent):** Move cursor smoothly across viewport, dwell-click reliably on buttons/links, cancel unintended selections mid-dwell by looking away, and pause/resume freely to rest eyes.
- **Five Course-Mandated Everyday Tasks:**
  1. `UC-01` Web browsing & scrolling (reading articles, switching tabs, bookmarking)
  2. `UC-02` Text entry via on-screen keyboard (letters, numbers, quick phrases, undo, copy/read-aloud)
  3. `UC-03` Controlling presentation slides (next/previous, overview, speaker notes)
  4. `UC-04` Using an online learning platform (reading lessons, answering quiz checks)
  5. `UC-05` Playing simple gaze-controlled games (recreation & gaze precision practice)
- **Precision Assist & Recovery:** Magnifying dense toolbars (`FR-13`) and recovering seamlessly from `TRACKING_LOST` or camera denial (`FR-17`).

---

## 3. Contexts (Where & Under What Conditions)
- **Physical Environment:** Home study desks, bedrooms, university labs, lecture halls, or rehabilitation settings. Viewing distance typically ~50–70 cm from screen.
- **Lighting & Glare:** Highly variable — overhead fluorescent light, daylight windows (risk of backlighting), dim evening rooms, and screen reflections on eyeglasses.
- **Social & Privacy Context:** Shared rooms, classrooms, or personal spaces where users strongly value reassurance that webcam video is processed **100% locally** and never recorded or transmitted.
- **Interruptions & Fatigue:** Users may look away to talk, read paper notes, or rest their eyes; the system must tolerate temporary face loss and provide effortless Pause/Resume without losing work.

---

## 4. Technologies (Hardware, Software & Constraints)
- **Input Hardware:** Standard built-in or USB 720p RGB webcams (no proprietary infrared eye trackers required). Typical angular accuracy (~2–4°) dictates large target sizing (≥52–148px) and Target Magnification.
- **Processing & Software Stack:** Modern desktop Chromium browser (Chrome/Edge) running our modular **Angular 22 + TypeScript + Tailwind CSS v4** application with **MediaPipe Face Landmarker (`@mediapipe/tasks-vision`)** executing locally via bundled WebAssembly/WebGL.
- **Key Platform Constraint:** Browser security sandboxes confine cursor control to the web application workspace rather than the native OS pointer across external desktop windows (documented transparently on `/privacy`).
- **Fallback / Testing Technology:** Full keyboard operability (`Tab`, `Enter`, `Space`) plus an explicitly disclosed **Simulation Mode (Mouse Proxy)** with a persistent disclosure banner for environments without a webcam.
