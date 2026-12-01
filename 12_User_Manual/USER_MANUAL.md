# User Manual — Project 28: Eye-Gaze Controlled Cursor for Hands-Free Computing

---

## 1. Introduction and Supported Use
**GazeCursor P28** is a browser-based assistive web application that enables hands-free cursor control and everyday computing tasks—including web reading, typing, presentation slide control, e-learning, and simple games—using a standard webcam and dwell-based selection.

It is designed for users with limited hand movement, temporary upper-limb mobility constraints, or anyone exploring accessible hands-free interaction.

---

## 2. System Requirements
- **Operating System:** Windows 10/11, macOS, or Linux desktop/laptop
- **Web Browser:** Latest **Google Chrome** or **Microsoft Edge** (WebGL/WebAssembly + `getUserMedia` support)
- **Camera:** Built-in or USB 720p+ webcam positioned near eye level (~55–65 cm away)
- **Lighting:** Soft, even front-facing light (avoid bright windows directly behind your head)
- **Optional Mode:** If no webcam is attached, an explicitly labeled **Disclosed Simulation Mode (Mouse Proxy)** is available for UI exploration and testing

---

## 3. Open the Application
1. Ensure Node.js (v20+) is installed.
2. In a terminal inside `Project-28/app/`, run:
   ```powershell
   npm install
   npm start
   ```
3. Open **http://localhost:4200** in Chrome or Edge.
4. You will land on the **Welcome** screen (`/welcome`) showing the 3-step onboarding guide and local-only privacy summary.

---

## 4. Camera Permission and Setup
1. Select **Start Camera Setup & Tracking** (or navigate to **Setup** `/setup`).
2. Press **Start Real Webcam Tracking**.
3. When the browser prompts for webcam permission, select **Allow**.
4. Check the live camera preview:
   - Confirm your face is centered and green dots appear on your pupils/irises.
   - Check the **Lighting** badge (`Lighting: Good` is ideal; adjust room light if `Too Dark` or `Too Bright`).
   - Toggle **Mirror webcam horizontally** if left/right movement feels inverted.
5. **If permission is denied:** The app displays clear recovery steps. Allow camera access from the browser address bar and press **Start Real Webcam Tracking** again, or switch to **Start Disclosed Simulation**.

---

## 5. Calibration
1. Open **Calibrate** (`/calibration`) and press **Start 9-Point Calibration**.
2. Keep your head relaxed and steady while looking at each numbered circle (1 through 9) until its purple progress ring fills.
3. Press **Cancel (Esc)** at any time to stop calibration safely.
4. When finished, review the **Calibration Result** card:
   - **GOOD (≤ 65 px residual error):** Ready for comfortable hands-free use.
   - **FAIR (66–115 px):** Usable for large tiles; improve front lighting if you want higher precision.
   - **POOR (> 115 px):** Center your face, check glare on glasses, and press **Retry 9-Point Calibration**.

---

## 6. Tracking and Cursor Movement
- Once active, a high-contrast circular gaze cursor follows your estimated gaze across the screen.
- **Cursor Visual States (never colour alone):**
  - **Solid Purple Ring:** Active tracking
  - **Green Filling Arc:** Dwelling on a clickable target
  - **Dashed Amber Ring + `PAUSED` Badge:** Paused (clicks disabled)
  - **Red Ring + `TRACKING LOST` Badge:** Face/eyes temporarily not detected
  - **Dashed Ring + `SIMULATED` Badge + Top Banner:** Disclosed Simulation Mode active

---

## 7. Dwell Selection
- To click any button, tile, or keyboard key, hold your gaze steadily on it.
- The target highlights with a thick purple outline and the cursor's green radial progress ring fills smoothly.
- **Cancel Before Clicking:** Simply look away before the ring completes—the progress resets immediately to prevent unintended selections.
- **Cooldown Protection:** After a click fires (flashing green confirmation), a brief cooldown prevents accidental repeated clicks while your eyes remain on the button.

---

## 8. Dwell Settings
Open **Settings** (`/settings`) to tune comfort:
- **Dwell Duration (`400 ms – 2000 ms`):** Use presets (`500`, `750`, `900`, `1200`, `1600 ms`) or the fine slider. Longer durations reduce accidental clicks; shorter durations speed up experienced users.
- **Test Dwell Button:** Practise your chosen timing immediately on the green **Test Dwell Here** button.
- **Smoothing Filter:** Choose **One-Euro (Recommended)** for steady fixations with low lag, **EMA**, or **Raw (Off)**.
- **Cursor Diameter:** Adjust from `32 px` to `68 px` for visual comfort.
- **Reset:** Press **Reset & Clear Saved Settings** to wipe local preferences back to defaults.

---

## 9. On-Screen Keyboard
Open **Keyboard** (`/keyboard`) to type hands-free:
- Dwell on any large key (`A–Z`) or toggle `123 / ?!` for numbers and punctuation.
- Use **Shift**, **SPACE**, **Backspace**, **Delete Word**, **Undo**, and **Clear All**.
- Use the **Quick Phrases** row (`Hello`, `Thank you`, `Yes`, `No`, `Please wait`, `I need help`) to communicate faster with less eye strain.
- Press **Copy Text** to copy your composed message or **Read Aloud** to speak it via browser speech synthesis.

---

## 10. Magnification
Open **Workspace → Target Magnification** (`/magnify`) when interacting with compact toolbars:
1. Ensure **Magnification: ON** is enabled and select your preferred enlargement scale (`1.4×` to `2.6×`).
2. Dwell on **Magnify Cluster** beside any compact toolbar.
3. A high-contrast **Magnified View** drawer opens with large, widely spaced buttons. Dwell on your chosen action to execute it and close the drawer automatically.

---

## 11. Navigation / Scroll & Hands-Free Modes
From **Workspace** (`/workspace`), dwell on any of the six large tiles:
- **Web Reader & Scroll (`/browse`):** Switch articles, bookmark pages, resize text (`A-` / `A+`), and scroll using discrete **Scroll Up / Scroll Down / Jump to Top** buttons—or toggle **Auto-Scroll Zones: ON** to scroll smoothly by looking at the top or bottom scroll strips.
- **Presentation Slides (`/slides`):** Advance/rewind slides, toggle Speaker Notes, or open the Slide Overview grid hands-free.
- **Learning Platform (`/learn`):** Read HCI modules and answer multiple-choice quiz checks with instant feedback.
- **Simple Gaze Game (`/game`):** Practise gaze accuracy across a 10-round 3×3 target challenge.
- **Fitts Evaluation (`/evaluate`):** Run structured target-selection trials and export CSV metrics.

---

## 12. Pause and Resume
- Dwell on **Pause (Space)** in the top navigation bar—or press the keyboard **Spacebar**—to freeze gaze selection while reading or resting your eyes.
- Press **Resume (Space)** to continue active dwell selection.

---

## 13. Recalibration
- If your chair shifts, lighting changes, or the cursor drifts, open **Calibrate** from the top navigation bar at any time and run a fresh 9-point calibration. Your live camera stream stays active across screens.

---

## 14. Troubleshooting
| Problem | Likely Cause | Fix |
|---|---|---|
| Cursor jitters excessively | Smoothing off or dim/backlit lighting | Select **One-Euro** smoothing in Settings and sit facing soft light |
| Frequent accidental clicks | Dwell time too short | Increase Dwell Duration to `1200 ms` or use **Pause** while reading |
| `TRACKING LOST` alert | Face outside frame or heavy glasses glare | Center face in `/setup` preview, tilt screen slightly to reduce glare |
| Camera busy error | Zoom, Teams, or another tab is using webcam | Close the other app and click **Start Real Webcam Tracking** |
| MediaPipe model fails to load | First-run CDN blocked or offline | Verify internet connection on first load (WASM itself is bundled locally) or use Disclosed Simulation Mode |

---

## 15. Privacy and Data Handling
- **100% Local Processing:** Video frames are processed solely inside local browser memory via WebAssembly/WebGL. Zero images or video are recorded, saved, or uploaded.
- **Minimal Storage:** Only interaction settings (dwell time, smoothing, cursor size, mirror preference) are stored in browser `localStorage`. You can delete them anytime from **Settings** or **Privacy** (`/privacy`).

---

## 16. Known Limitations
- **Browser Sandbox:** Web browsers cannot move the native Windows/macOS operating system cursor outside the browser tab; all hands-free tasks operate inside this web workspace.
- **RGB Webcam Precision:** Standard webcams offer lower spatial accuracy (~2–4° visual angle) than dedicated infrared eye trackers, making large targets and magnification essential.
- **Environmental Sensitivity:** Strong backlighting, dark rooms, heavy reflective glasses glare, or rapid head movement can temporarily reduce tracking accuracy.
