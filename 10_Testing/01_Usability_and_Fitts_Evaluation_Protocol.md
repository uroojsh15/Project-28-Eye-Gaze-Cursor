# Usability & Fitts-Style Evaluation Protocol (Phase 6)

> **Course Guide Requirement:** Evaluate with **10–15 representative users** using realistic tasks covering every mandatory use case (`UC-01`–`UC-05`) and STN error/recovery paths. Measure task success, completion time, errors, Fitts-style accuracy/speed, fatigue, **real SUS scores**, and an open-ended interview. Fix top problems and re-test. **Never fabricate participant results.**

---

## 1. Session Preparation & Ethics
1. Obtain signed or verbal informed consent before starting.
2. Assign an anonymized code (`P01`–`P15`).
3. Confirm browser (Chrome/Edge), webcam position (~55–65 cm), lighting status, and whether the participant wears glasses (record honestly without excluding anyone).
4. Explain **think-aloud**: *"Please say what you are looking for, expecting, or finding confusing as you go. We are testing the software, never you."*
5. Remind the participant they can **Pause (`Space`)**, take a break, or stop anytime.

---

## 2. Standardized 10-Task Evaluation Set (Project 28 Section 14 + All 5 Use Cases)

| Task # | Task Description | Route | Linked Req / Use Case | Success Criteria |
|---|---|---|---|---|
| T1 | Start webcam, verify lighting & face preview | `/setup` | FR-01, FR-02 | Camera active & face detected |
| T2 | Complete 9-point calibration and check accuracy feedback | `/calibration` | FR-04, FR-05 | Model fitted & quality band shown |
| T3 | Move cursor and dwell-select a target; intentionally cancel one dwell mid-ring | `/workspace` | FR-06..FR-11 | 1 confirmed selection + 1 clean cancel |
| T4 | Browse web articles, switch tabs, and scroll down to the bottom | `/browse` | FR-14, **UC-01** | Switched article & reached ≥80% scroll |
| T5 | Type a short phrase (`"Hello world"`) using the on-screen keyboard | `/keyboard` | FR-12, **UC-02** | Exact phrase composed (errors/backspaces logged) |
| T6 | Advance two slides, toggle speaker notes, and open Slide Overview | `/slides` | FR-19, **UC-03** | Navigated slides hands-free |
| T7 | Open a learning module and answer two quiz questions | `/learn` | FR-19, **UC-04** | Completed quiz items hands-free |
| T8 | Magnify a compact toolbar cluster and select an enlarged action | `/magnify` | FR-13 | Opened drawer & triggered magnified action |
| T9 | Play one round of Gaze Target Challenge OR run 9-trial Fitts-style task (`/evaluate`) and export CSV | `/game`, `/evaluate` | FR-19 (**UC-05**), FR-20 | Completed trials & saved CSV file |
| T10 | Pause tracking, intentionally cover camera / look away to trigger `TRACKING_LOST`, recover, and recalibrate | Any / `/calibration` | FR-15, FR-16, FR-17 | Clean pause, recovery, and recalibration |

---

## 3. Fitts-Style Task Design & Cautious Interpretation
- Open `/evaluate`, enter Participant ID (`P01`, …), select **9 or 15 trials** varying target widths **`W ∈ {64px, 96px, 132px}`** and randomized screen distances **`D`**.
- The app calculates Shannon Index of Difficulty: $ID = \log_2(D / W + 1)$ and exports `project28_fitts_<ID>_<DATE>.csv`.
- **Report Interpretation Rule (Project 28 Section 14):** Explicitly note that unlike hand/mouse pointing, eye saccades are ballistic (nearly constant time across distance) while dwell duration creates a fixed time floor and calibration/jitter governs error rate on smaller `W = 64px` targets.

---

## 4. Per-Participant Comfort/Fatigue & Open-Ended Interview
- **Eye/Neck Comfort & Fatigue Rating (1–5):**
  - `1` = Very comfortable / no strain · `2` = Mild effort · `3` = Moderate fatigue · `4` = Tiring · `5` = Uncomfortable / needed frequent breaks
- **Post-Test Open-Ended Questions:**
  1. Which task felt easiest and which felt most frustrating?
  2. Did dwell duration feel too fast, too slow, or comfortable?
  3. Did any unintended clicks happen, and what helped you recover?
  4. What single improvement would make this system significantly better for daily use?
