# Phase 4 Technical Feasibility Benchmark Sheet

Run the Angular Feasibility Workbench on your actual machine/webcam and fill in the real measured numbers below. **Never fabricate metrics.**

---

## 1. Test Environment
- **OS & Browser:** *(e.g., Windows 11, Chrome 1xx / Edge 1xx)*
- **Webcam Hardware:** *(e.g., Integrated 720p laptop webcam)*
- **Viewing Distance:** *(e.g., ~55–65 cm from screen)*
- **Lighting Condition(s) Tested:** *(e.g., indoor overhead + window light, dim room)*
- **Glasses / Contacts Tested:** *(Yes / No — note any glare impact without excluding users)*

---

## 2. Measured Performance (MediaPipe Face Landmarker)

| Metric | Raw (No Smoothing) | EMA Smoothing | One-Euro Smoothing |
|---|---|---|---|
| **Measured FPS** | | | |
| **Inference Latency (ms)** | | | |
| **Average Step Jitter (px)** | | | |
| **Reachability (Targets A–D hit?)** | | | |
| **Tracking-Loss Recovery Time** | | | |

---

## 3. Error & Recovery Verification
- [ ] Camera permission **Denied** shows clear plain-language error and stays crash-free
- [ ] Camera unplugged / blocked transitions to `TRACKING_LOST` within ~650ms and recovers when face returns
- [ ] Pause (`Space` or button) freezes cursor immediately
- [ ] Disclosed Simulation Mode displays persistent `[SIMULATION MODE]` banner at all times
- [ ] Network tab confirms zero webcam video frames are uploaded to external servers

---

## 4. Known Limitations Observed (Document Honestly for Final Report)
- *(Example: Before 9-point calibration, vertical iris range is narrower than horizontal range and depends on camera mounting height.)*
- *(Record any real glasses glare, low-light drop in FPS, or edge-of-screen drift observed on your laptop.)*
