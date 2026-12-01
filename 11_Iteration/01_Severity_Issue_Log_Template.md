# Iteration & Severity-Ranked Issue Log (Phase 6)

> Populate this log directly from your real heuristic review, WCAG audit, and 10–15 participant usability sessions. Prioritize severity `3` and `4` issues affecting safety, task completion, accessibility, or reliability, fix them in Angular, and document real before/after retest outcomes.

---

## Nielsen Severity Scale (VisualDesign Slides Block 5)
- **0** = Not a usability problem
- **1** = Cosmetic problem only
- **2** = Minor usability problem (low priority)
- **3** = Major usability problem (high priority — fix before submission)
- **4** = Usability catastrophe (imperative to fix immediately)

---

## Issue & Retest Tracking Table

| Issue ID | Source (Heuristic / WCAG / User Test `P##`) | Screen / Module | Observed Evidence & Description | Severity (0–4) | Planned Fix | Status | Before / After Retest Result |
|---|---|---|---|---|---|---|---|
| ISS-01 | Phase 1 WCAG Audit | Global Palette (`styles.css`) | Suggested `#D94848` error colour (~4.33:1) and `#16865C` success on `#F5F4FA` (~4.16:1) fell below strict 4.5:1 AA normal-text contrast | 3 | Darkened tokens to `#B91C1C` (6.5:1) & `#116B49` (5.9–6.4:1) and paired all states with text/shape badges | Fixed | Verified via contrast formula; re-verify with Stark & axe |
| ISS-02 | Sprint 4 Build Check | Angular Router (`app.routes.ts`) | Eager route imports pushed initial bundle to `508.47 kB` (over `500 kB` performance budget) | 2 | Converted all 13 feature screens to lazy `loadComponent` chunks | Fixed | Initial bundle dropped to `447.75 kB` (`115.27 kB` gzipped), 0 warnings |
| ISS-03 | *[Insert real user/audit finding]* | | | | | Pending | |
| ISS-04 | *[Insert real user/audit finding]* | | | | | Pending | |
| ISS-05 | *[Insert real user/audit finding]* | | | | | Pending | |

---

## Design Review Prioritization ("I Like / I Wish / What If" — Block 5)
- **I Like:** *(Record peer/participant strengths observed during prototype & system review)*
- **I Wish:** *(Record friction points & unmet expectations)*
- **What If:** *(Record candidate stretch improvements for iteration or Future Work)*
