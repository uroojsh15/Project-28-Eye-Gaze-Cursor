# Angular Application Setup & Run Guide

## Prerequisites
- **Node.js:** v20+ (verified on `v24.20.0`)
- **npm:** v10+ (verified on `11.19.0`)
- **Angular CLI:** v22+ (verified on `22.1.7`)
- **Browser:** Latest Google Chrome or Microsoft Edge (required for local webcam `getUserMedia` + WebGL/WASM)
- **Webcam:** Any standard 720p+ USB or integrated webcam (or use **Disclosed Simulation Mode** if no webcam is attached)

## Install & Run Locally
```powershell
cd C:\Users\urooj\.gemini\antigravity\scratch\Project-28\app
npm install
npm start
```
Then open **http://localhost:4200** in Chrome or Edge.

## Run Unit Tests & Production Build
```powershell
cd C:\Users\urooj\.gemini\antigravity\scratch\Project-28\app
npm test -- --watch=false
npm run build
```

## Notes on MediaPipe Model Loading
- The `@mediapipe/tasks-vision` WASM runtime and `face_landmarker.task` weights download once from jsDelivr / Google Storage CDN on first run and execute **100% locally** in your browser.
- Video frames are **never** uploaded or saved.
