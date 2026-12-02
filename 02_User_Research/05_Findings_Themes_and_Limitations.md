# User Research Findings, Themes & Limitations (`n = 9`)

> **Source Data:** `02_User_Research/raw_survey/research_survey_responses.csv` (9 real consented responses collected on December 1, 2026; 100% consent verified). No responses were altered or fabricated.

---

## 1. Participant Breakdown (Honest Role Disclosure)

| Respondent Role | Count | Share | Participant Codes |
|---|---|---|---|
| **Direct limited hand/arm mobility** (*"I have difficulty using my hands or arms"*) | 1 | 11.1% | `R02` |
| **Caregiver / Representative** (*"I am answering on behalf of someone with limited hand mobility"*) | 3 | 33.3% | `R01`, `R05`, `R08` |
| **General hands-free technology user** (*"I am a general computer user interested in hands-free technology"*) | 5 | 55.6% | `R03`, `R04`, `R06`, `R07`, `R09` |
| **Total** | **9** | **100%** | `R01`–`R09` |

- **Computer Usage Frequency:** `7 / 9 (77.8%)` use a computer **every day**; `2 / 9 (22.2%)` use a computer **a few times a week** (`R05`, `R08` — both mobility-impaired representatives).
- **Current Input Methods Used:** Laptop touchpad (`7/9`), Physical keyboard (`7/9`), Voice typing (`6/9`), Mouse (`5/9`), On-screen keyboard (`4/9`), Assistive device or help from another person (`3/9`).

---

## 2. Quantitative Summary of Findings

### A. Most Difficult or Tiring Tasks
| Task | Respondents Reporting Difficulty | Percentage |
|---|---|---|
| **Clicking small buttons or links** | 7 / 9 | **77.8%** |
| **Scrolling** | 7 / 9 | **77.8%** |
| **Moving or controlling the cursor** | 6 / 9 | **66.7%** |
| **Typing** | 4 / 9 | **44.4%** |
| **Navigating menus or windows** | 2 / 9 | **22.2%** |

### B. Perceived Usefulness of Core Gaze Features (1–5 Scale)
| Proposed Feature | Mean Score | Individual Scores (`R01`–`R09`) |
|---|---|---|
| **Eye-gaze cursor control** | **4.56 / 5** | `4, 5, 5, 4, 5, 3, 5, 5, 5` |
| **Gaze-based selection (dwell)** | **4.11 / 5** | `3, 4, 3, 4, 4, 4, 5, 5, 5` |
| **Enlarging buttons / target magnification** | **4.11 / 5** | `5, 5, 3, 4, 3, 5, 5, 2, 5` |
| **Gaze on-screen keyboard** | **3.78 / 5** | `4, 5, 1, 4, 2, 5, 5, 3, 5` |

### C. Most Requested Gaze-Selection Aids
| Feature | Respondents | Percentage |
|---|---|---|
| **Adjustable selection time** | **8 / 9** | **88.9%** |
| **Visible countdown before selection** | 6 / 9 | 66.7% |
| **Way to cancel by looking away** | 6 / 9 | 66.7% |
| **A pause button** | 6 / 9 | 66.7% |
| **Larger buttons** | 3 / 9 | 33.3% |

### D. Acceptable Setup / Calibration Time & Concerns
- **Setup Tolerance:** `4 / 9 (44.4%)` want **less than 1 minute**; `3 / 9 (33.3%)` accept **1–2 minutes** → **`77.8%` expect setup/calibration under 2 minutes**. Only `1` accepts 3–5 min (`R05`) and `1` says *"It depends on how well the system works"* (`R03`).
- **Primary Webcam Concerns:** **Accuracy or reliability** (`3 / 9` — specifically `R01`, `R02`, `R05`, who are mobility-impaired/caregiver respondents!), **Eye strain or comfort** (`1 / 9` — `R08`), **No concerns** (`5 / 9` — general users).
- **Direct Open-Ended Inputs:** `R03` identified *"Using touchpad"* as their main difficulty and suggested *"Integrating speech based Actions."*

---

## 3. Synthesized Key Themes (Evidence-Backed)

1. **Theme 1 — Precision & Scrolling Are the Top Daily Barriers (`PP-01`, `PP-02`):** `77.8%` struggle with clicking small buttons/links and scrolling, and `66.7%` struggle with cursor movement. This directly validates large target sizing (≥56–148px), Target Magnification (`FR-13`), and accessible scrolling (`FR-14`).
2. **Theme 2 — User Control Over Dwell Timing Prevents Midas Touch (`PP-03`):** Nearly every respondent (`88.9%`) wants adjustable selection duration, backed by `66.7%` wanting a visible countdown ring, gaze-away cancellation, and a Pause button.
3. **Theme 3 — Setup Must Be Fast (<2 Minutes) (`PP-04`):** `77.8%` will lose patience if initial calibration takes over 2 minutes, directly supporting our ~15–20 second 9-point calibration workflow.
4. **Theme 4 — Target-Mobility Users Worry About Reliability & Eye Comfort (`PP-05`):** Every single accuracy/reliability and eye-strain concern came from the mobility-impaired user (`R02`) and caregiver representatives (`R01`, `R05`, `R08`), reinforcing why honest error feedback (`TRACKING_LOST`), smoothing (One-Euro), and Pause controls are essential.
5. **Theme 5 — Multimodal Interest (`PP-06`):** `6 / 9` already use voice typing and `R03` requested speech-based actions — noted as an evidence-backed Future Work extension.

---

## 4. Honest Research Limitations
- Out of `n = 9` total survey participants, **`1` respondent (`R02`) directly experiences hand/arm difficulty** and **`3` (`R01`, `R05`, `R08`) responded as caregivers/representatives** on behalf of someone with limited hand mobility (`4 / 9` mobility-related perspectives). The remaining **`5` (`R03`, `R04`, `R06`, `R07`, `R09`) are general computer users** interested in hands-free interaction and are explicitly reported as secondary/curb-cut perspectives rather than motor-impaired target users.
- Because data was collected via an online survey, open-ended qualitative elaboration was brief (2 free-text responses). Direct contextual observation of motor-impaired users remains a valuable direction for future clinical follow-up.
