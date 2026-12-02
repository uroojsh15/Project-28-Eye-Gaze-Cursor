# As-Is User Journey Map & Evidence-Backed Pain Points

> **Evidence Source:** Synthesized from `02_User_Research/raw_survey/research_survey_responses.csv` (`n = 9`). Every pain point ID (`PP-01`–`PP-06`) traces directly into `04_Task_Analysis/03_To_Be_Journey_and_Task_Model.md` and `03_Requirements/01_Requirements_and_Traceability.md`.

---

## 1. Evidence-Backed Pain Point Catalogue

| Pain Point ID | Observed Barrier | Evidence (`n = 9`) | Design Opportunity (To-Be) |
|---|---|---|---|
| **PP-01** | **Clicking small buttons & links** is difficult or tiring | `7 / 9 (77.8%)` (`R01, R02, R03, R04, R06, R07, R09`) | Large targets (≥56–148px) + **Target Magnification Drawer (`FR-13`)** |
| **PP-02** | **Scrolling & menu navigation** cause repetitive strain | `7 / 9 (77.8%)` scrolling; `2 / 9` menus | Large discrete **Scroll buttons + opt-in Auto-Scroll Zones (`FR-14`)** |
| **PP-03** | **Fine cursor control & touchpad fatigue** | `6 / 9 (66.7%)` cursor; `R03`: *"Using touchpad"* | Local webcam **MediaPipe gaze tracking + One-Euro smoothing (`FR-03..FR-07`)** |
| **PP-04** | **Fear of accidental selections (Midas Touch) & lack of timing control** | `8 / 9 (88.9%)` adjustable dwell; `6 / 9` countdown, cancel & pause | **Adjustable dwell (`400–2000ms`), radial SVG ring, gaze-away cancel, Pause (`FR-08..FR-11, FR-15`)** |
| **PP-05** | **Impatience with slow setup & worry over tracking reliability / eye strain** | `7 / 9 (77.8%)` want ≤2 min setup; `3 / 9` accuracy concern (`R01, R02, R05`); `1 / 9` eye strain (`R08`) | **~20s 9-point calibration, lighting badge, `TRACKING_LOST` recovery (`FR-02, FR-04, FR-16, FR-17`)** |
| **PP-06** | **Slow/tiring text entry** | `4 / 9 (44.4%)` typing difficulty; `6 / 9` already rely on voice typing | **Large-key On-Screen Keyboard + Quick Phrases + Read Aloud (`FR-12`)**; speech actions in Future Work |

---

## 2. As-Is User Journey Map (Scenario: Completing Everyday Computer Tasks With Limited Hand Mobility)

| Stage | Current User Actions (As-Is) | Observed Pain Points | Evidence-Grounded Friction / Effort | Opportunity |
|---|---|---|---|---|
| **1. Start Computer Session** | Sits at desk/laptop; arranges touchpad, keyboard, voice typing, or calls a caregiver (`3/9` need assistive/human help) | `PP-05` | High setup dependence; impatient if assistive setup exceeds 1–2 min (`7/9`) | Fast browser launch with local webcam preview & lighting check |
| **2. Point & Move Cursor** | Tries nudging laptop touchpad (`7/9`) or mouse (`5/9`) across screen | `PP-03` | `6/9` report cursor movement as difficult or tiring (`R03`: *"Using touchpad"*) | Smooth eye-gaze cursor with One-Euro jitter filtering |
| **3. Click Small Links / Menus** | Repeatedly aims at tiny browser links or toolbar icons | `PP-01`, `PP-04` | `7/9` struggle with small buttons/links; high miss-click frustration | Oversized dwell targets + Target Magnification drawer |
| **4. Read & Scroll Content** | Manually drags scrollbar or taps keys repeatedly | `PP-02` | `7/9` report scrolling as tiring; reading interrupted by manual input | Hands-free Web Reader with large scroll buttons & opt-in scroll zones |
| **5. Type Messages / Notes** | Switches to voice typing (`6/9`) or hunts small on-screen keys (`4/9`) | `PP-06` | `4/9` find typing tiring; voice fails in noisy/shared rooms | Ergonomic ≥64px dwell keyboard + Quick Phrases + Undo |
| **6. Handle Fatigue / Errors** | Stops working or asks for help when eyes/hands tire or cursor misbehaves | `PP-04`, `PP-05` | Worry about accuracy (`R01, R02, R05`) and eye comfort (`R08`) | One-action Pause (`Space`), clear `TRACKING_LOST` auto-recovery, adjustable dwell |
