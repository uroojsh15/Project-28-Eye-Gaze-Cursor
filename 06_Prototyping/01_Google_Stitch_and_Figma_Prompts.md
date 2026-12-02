# Google Stitch → Figma High-Fidelity Prototype Prompts (`06_Prototyping/`)

> **Course Guide Alignment (Step 7 & Step 8):** Document both the prompts used and the prototyping tools referenced (**Google Stitch** `stitch.withgoogle.com` + **Figma** `figma.com`).
>
> **Workflow:**
> 1. Open https://stitch.withgoogle.com (select **Web / Desktop** mode).
> 2. Paste each prompt below one by one to generate consistent, WCAG 2.2 AA screens.
> 3. Click **Copy to Figma** (or export to Figma) on each generated screen and arrange all 6 frames side by side in your Figma file.
> 4. In Figma, switch to the **Prototype** tab and wire clickable arrows between screens (`Welcome → Setup → Calibration → Workspace → Keyboard / Settings` and back via the top navigation bar).
> 5. Save your Figma share link and exported PNG screenshots inside `06_Prototyping/figma/`.

---

## Shared Style Prefix (Included in Every Prompt for Visual Consistency)
- **Theme:** Calm, uncluttered, accessible assistive desktop web application (WCAG 2.2 AA)
- **Palette:** Background `#F5F4FA`, Surface Cards `#FFFFFF`, Primary Interactive `#30277C`, Body Text `#1F2937`, Muted Text `#4B5563`, Success `#116B49`, Error `#B91C1C`, Warning `#92400E`
- **Layout:** Clean 8px grid, generous whitespace, neutral sans-serif typography (body ≥16px, clear hierarchy), large rounded buttons (≥52px tall) with visible text labels
- **Top Navigation Bar:** Brand `GazeCursor P28` on left; large rounded nav pills (`Welcome`, `Setup`, `Calibrate`, `Workspace`, `Keyboard`, `Settings`, `Evaluate`, `Privacy`); `Pause (Space)` button and status pill on right

---

## Screen 1: Welcome & Privacy Overview (`/welcome`)
```text
Design a calm, minimal, WCAG 2.2 AA accessible desktop web application welcome screen for "GazeCursor P28 — Eye-Gaze Controlled Cursor for Hands-Free Computing". Use background #F5F4FA, white cards #FFFFFF, primary brand purple #30277C, dark charcoal text #1F2937, muted text #4B5563, and neutral sans-serif typography (16px+ body). Include a clean top navigation bar with "GazeCursor P28", large navigation pills (Welcome active in #30277C, Setup, Calibrate, Workspace, Keyboard, Settings, Evaluate, Privacy), a "Pause (Space)" button, and a status badge "IDLE". Main content has: 1) A white hero card with heading "Eye-Gaze Controlled Cursor for Hands-Free Computing", a 2-line assistive subtitle, one primary large button "Start Camera Setup & Tracking" (#30277C), and one secondary outlined button "Go to Main Workspace". 2) Three equal horizontal step cards below: "Step 1: Position & Check Camera", "Step 2: Quick 9-Point Calibration", "Step 3: Select With Dwell". 3) A bottom soft-tinted privacy card titled "Privacy-First Local Processing" stating video is processed 100% locally in-browser with zero recording or uploads. Clean 8px grid, generous whitespace, no decorative clutter.
```

---

## Screen 2: Camera Setup, Preview & Telemetry (`/setup`)
```text
Design a calm, WCAG 2.2 AA desktop web screen for "Camera & Gaze Engine Setup" in the "GazeCursor P28" assistive web app using background #F5F4FA, white cards #FFFFFF, primary #30277C, text #1F2937, success #116B49, and error #B91C1C. Keep the same top navigation bar with "Setup" active and status badge "ACTIVE_TRACKING" in green (#116B49). Page header has title "Camera & Gaze Engine Setup" on the left and a large green button "Next: 9-Point Calibration →" (#116B49) on the right. Below is a 2-column layout: Left column (60% width) is a white card with "1. Live Camera & Iris Landmarks", a badge "Lighting: Good (138)", a 16:9 dark webcam preview frame showing a subtle centered face silhouette with two bright green iris tracking dots, and three large rounded action buttons below: "Start Real Webcam Tracking" (#30277C), "Start Disclosed Simulation" (outlined #30277C), and "Stop Camera & Tracking" (outlined #B91C1C). Right column (40% width) has two stacked white cards: "2. Pipeline Telemetry" with 4 metric tiles (Frame Rate: 30 FPS, Inference Latency: 14.2 ms, Step Jitter: 2.1 px, Face Detected: Yes in #116B49), and "3. Quick Filter Check" with 3 toggle buttons (One-Euro selected in #30277C, EMA, Raw Off) plus a checkbox "Mirror webcam horizontally".
```

---

## Screen 3: 9-Point Calibration & Accuracy Result (`/calibration`)
```text
Design a calm, accessible desktop web screen for "9-Point Gaze Calibration" in the "GazeCursor P28" assistive app using background #F5F4FA, surface #FFFFFF, primary #30277C, text #1F2937, success #116B49, and error #B91C1C. Show a clean full-screen calibration stage with a top instruction bar reading "Point 5 of 9 (Center) — Look steadily at the pulsing circle" and a red outlined "Cancel (Esc)" button on the right. Across the clean open light canvas (#F5F4FA), display subtle positions of a 3x3 calibration grid with Point 5 in the center highlighted as a large crisp white circular target with a thick filling #30277C radial progress ring around a centered #30277C dot labeled "5". In the bottom corner include a compact preview card of the post-calibration result banner styled in soft green (#ECFDF5 with #116B49 border) showing "Calibration Result: GOOD — Mean Residual Error: ~42 px — Valid Samples: 126" with "Retry Calibration" and "Continue to Workspace" buttons. Ultra-minimal, zero distraction.
```

---

## Screen 4: Main Cursor & Dwell Selection Workspace (`/workspace`)
```text
Design a calm, high-contrast WCAG 2.2 AA desktop web screen for "Hands-Free Dwell Launcher" in the "GazeCursor P28" assistive app using background #F5F4FA, white cards #FFFFFF, primary #30277C, text #1F2937, and success #116B49. Keep the same top navigation bar with "Workspace" active, "Pause (Space)" button, and green "ACTIVE_TRACKING" badge. Header reads "Hands-Free Dwell Launcher" with subtitle "Hold your gaze on any large tile for 900 ms to select. Look away to cancel." and two top-right buttons: "Adjust Dwell (900ms)" and "Recalibrate". Main content is a spacious 3x2 grid of 6 large accessible clickable cards (minimum 140px tall, generous spacing, 2px borders): 1) "Web Reader & Scroll (UC-01)", 2) "On-Screen Keyboard (UC-02)" highlighted with a thick 4px #30277C dwell focus outline and a floating circular gaze cursor showing a 65% filled green (#116B49) radial SVG dwell progress ring, 3) "Target Magnification (FR-13)", 4) "Presentation Slides (UC-03)", 5) "Learning Platform (UC-04)", 6) "Simple Gaze Game (UC-05)". Below the grid is a compact white "Dwell Selection Log" card with green confirmation pills and "Undo Last" / "Clear Log" buttons.
```

---

## Screen 5: Hands-Free On-Screen Keyboard (`/keyboard`)
```text
Design an accessible, high-contrast WCAG 2.2 AA desktop web screen for "Hands-Free Gaze Typing (UC-02)" in "GazeCursor P28" using background #F5F4FA, surface #FFFFFF, primary #30277C, text #1F2937, and error #B91C1C. Keep the consistent top navigation bar with "Keyboard" active. Below the title "Hands-Free Gaze Typing", show a white output card with a thick #30277C border containing a large light-tinted text box reading "Hello, thank you for your help" in 24px text, word/character count, and five large utility buttons underneath: "Copy Text" (#30277C), "Read Aloud" (outlined #30277C), "Undo", "Delete Word", and "Clear All" (outlined #B91C1C). Below that is a horizontal strip of large rounded "Quick Phrases" chips ("Hello", "Thank you", "Yes", "No", "Please wait", "I need help"). The bottom half is a spacious white keyboard card with large ergonomic square dwell keys (64px+ tall, generous gaps, #F5F4FA fill, dark bold labels) in QWERTY rows (Q-P, A-L, Z-M . ?) and a large bottom row with "Shift", "123 / ?!", wide "SPACE" bar in #30277C tint, and "← Backspace" outlined in #B91C1C.
```

---

## Screen 6: Dwell Settings & Target Magnification (`/settings` & `/magnify`)
```text
Design a calm, accessible WCAG 2.2 AA desktop web screen for "Interaction Settings & Magnification" in "GazeCursor P28" using background #F5F4FA, surface #FFFFFF, primary #30277C, text #1F2937, success #116B49, and error #B91C1C. Keep the consistent top navigation bar with "Settings" active. Main centered white card contains clearly separated sections using an 8px grid: 1) "Dwell Duration: 900 ms" with 5 large preset buttons (500 ms, 750 ms, 900 ms selected in #30277C, 1200 ms, 1600 ms), a smooth range slider (400 ms - 2000 ms), and a highlighted test box with a large green button "Test Dwell Here (3)" (#116B49). 2) "Cursor Smoothing & Stability" with 3 large buttons (One-Euro Recommended selected in #30277C, EMA Filter, Raw Off) and a "Cursor Diameter: 42 px" slider. 3) "Target Magnification Scale" presets (1.4x, 1.8x selected, 2.2x, 2.6x) showing a small preview of enlarged toolbar buttons. 4) Footer note stating preferences save locally in browser storage only, paired with a red outlined "Reset & Clear Saved Settings" button.
```
