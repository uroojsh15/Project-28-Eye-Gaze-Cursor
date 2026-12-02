# System Usability Scale (SUS) & Comfort Evaluation Results (`n = 7`)

> **Source Data:** `10_Testing/raw_evaluation/usability_evaluation_responses.csv` (7 real participant evaluations collected on December 1, 2026: **4 real webcam gaze tracking** + **3 explicitly disclosed prototype simulation**). All calculations verified directly from raw item scores.

---

## 1. Exact SUS Calculation Method (Brooke, 1996)
- Odd items (`Q1, Q3, Q5, Q7, Q9`): `response - 1`
- Even items (`Q2, Q4, Q6, Q8, Q10`): `5 - response`
- **Participant SUS** = `(Sum of all 10 item contributions) × 2.5`

---

## 2. Actual Participant Responses & Verified SUS Scores

| ID | Tracking Mode | Q1 | Q2 | Q3 | Q4 | Q5 | Q6 | Q7 | Q8 | Q9 | Q10 | Raw Sum | **SUS Score** | Comfort (1–5) | Timing Feel | Accidental Clicks |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **P01** | Webcam gaze tracking | 4 | 1 | 3 | 3 | 4 | 1 | 5 | 5 | 5 | 4 | 27 | **67.5** | 4 | Too fast | No |
| **P02** | Webcam gaze tracking | 4 | 1 | 5 | 1 | 4 | 1 | 5 | 3 | 5 | 5 | 32 | **80.0** | 1 | Too fast | No |
| **P03** | Webcam gaze tracking | 5 | 2 | 4 | 3 | 4 | 2 | 5 | 3 | 5 | 2 | 31 | **77.5** | 5 | About right | Yes, once |
| **P04** | Prototype simulation | 5 | 1 | 5 | 2 | 5 | 2 | 5 | 3 | 5 | 4 | 33 | **82.5** | 1 | Too fast | No |
| **P05** | Prototype simulation | 5 | 2 | 5 | 1 | 5 | 3 | 5 | 2 | 5 | 3 | 34 | **85.0** | 5 | About right | Not sure |
| **P06** | Prototype simulation | 5 | 2 | 3 | 2 | 3 | 2 | 4 | 3 | 5 | 5 | 26 | **65.0** | 1 | Too fast | No |
| **P07** | Webcam gaze tracking | 4 | 2 | 5 | 3 | 5 | 2 | 5 | 3 | 5 | 3 | 31 | **77.5** | 5 | About right | Yes, once |
| **Mean** | **All (`n = 7`)** | **4.57** | **1.57** | **4.29** | **2.14** | **4.29** | **1.86** | **4.86** | **3.14** | **5.00** | **3.71** | **30.57** | **76.43** | **3.14** | **57% Too fast** | **29% Yes, once** |

---

## 3. Subgroup & Diagnostic Breakdown (Honest Reporting)

| Metric | Value | Interpretation |
|---|---|---|
| **Overall Mean SUS (`n = 7`)** | **76.43** (`SD = 7.48`, range `65.0–85.0`) | **Good (Grade B)** — exceeds the standard 68.0 usability benchmark |
| **Real Webcam Gaze Tracking SUS (`n = 4`: P01, P02, P03, P07)** | **75.63** | Strong usability under live webcam conditions |
| **Disclosed Prototype Simulation SUS (`n = 3`: P04, P05, P06)** | **77.50** | Transparently separated from real webcam results |
| **Strengths (Highest SUS Items)** | `Q9` Confidence = **5.00/5**, `Q7` Quick learnability = **4.86/5**, `Q1` Frequent use = **4.57/5**, `Q2` Low complexity = **1.57/5** | Users felt confident and found the interface clear and uncluttered |
| **Key Weaknesses (Driving Iteration)** | `Q10` *"Needed to learn a lot before getting going"* = **3.71/5**; `Q8` *"Cumbersome"* = **3.14/5**; Timing = **4/7 (`57.1%`) "Too fast"** | Strongest direct link: **3 of 4 `"Too fast"` evaluators rated Comfort = `1/5`**, whereas **3 of 3 `"About right"` evaluators rated Comfort = `5/5`**! |
| **Accidental Selections** | `4/7` No · `2/7` Yes, once (both webcam: `P03`, `P07`) · `1/7` Not sure (`P05`) | Supports increasing default dwell duration & cooldown |

---

## 4. Honest Evaluation Limitations & Next Retest Target
- Current evaluation sample is **`n = 7`** (`4` live webcam + `3` disclosed simulation), below the Course Guide's 10–15 target. After applying our evidence-backed **Iteration Fixes (`ISS-03` & `ISS-04`: raising default dwell to `1200 ms`, cooldown to `800 ms`, adding inline speed presets & first-time cue)**, running **3–8 additional participants** (plus exporting Fitts CSVs from `/evaluate`) will both meet the `n = 10–15` target and provide direct before/after retest data!
