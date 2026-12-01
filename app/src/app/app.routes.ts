import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'welcome', pathMatch: 'full' },
  {
    path: 'welcome',
    loadComponent: () =>
      import('./features/welcome/welcome.component').then((m) => m.WelcomeComponent),
    title: 'Welcome — Project 28 Gaze Cursor',
  },
  {
    path: 'setup',
    loadComponent: () =>
      import('./features/feasibility/feasibility-workbench.component').then(
        (m) => m.FeasibilityWorkbenchComponent,
      ),
    title: 'Camera Setup — Project 28 Gaze Cursor',
  },
  {
    path: 'calibration',
    loadComponent: () =>
      import('./features/calibration/calibration.component').then((m) => m.CalibrationComponent),
    title: '9-Point Calibration — Project 28 Gaze Cursor',
  },
  {
    path: 'workspace',
    loadComponent: () =>
      import('./features/workspace/workspace.component').then((m) => m.WorkspaceComponent),
    title: 'Main Workspace — Project 28 Gaze Cursor',
  },
  {
    path: 'browse',
    loadComponent: () =>
      import('./features/browse/browse-reader.component').then((m) => m.BrowseReaderComponent),
    title: 'Web Reader & Scroll (UC-01) — Project 28 Gaze Cursor',
  },
  {
    path: 'keyboard',
    loadComponent: () =>
      import('./features/keyboard/keyboard.component').then((m) => m.KeyboardComponent),
    title: 'On-Screen Keyboard (UC-02) — Project 28 Gaze Cursor',
  },
  {
    path: 'slides',
    loadComponent: () =>
      import('./features/use-cases/slides-controller/slides-controller.component').then(
        (m) => m.SlidesControllerComponent,
      ),
    title: 'Presentation Slides (UC-03) — Project 28 Gaze Cursor',
  },
  {
    path: 'learn',
    loadComponent: () =>
      import('./features/use-cases/learning-platform/learning-platform.component').then(
        (m) => m.LearningPlatformComponent,
      ),
    title: 'Learning Platform (UC-04) — Project 28 Gaze Cursor',
  },
  {
    path: 'game',
    loadComponent: () =>
      import('./features/use-cases/gaze-game/gaze-game.component').then(
        (m) => m.GazeGameComponent,
      ),
    title: 'Gaze Game (UC-05) — Project 28 Gaze Cursor',
  },
  {
    path: 'magnify',
    loadComponent: () =>
      import('./features/magnification/magnification.component').then(
        (m) => m.MagnificationComponent,
      ),
    title: 'Target Magnification — Project 28 Gaze Cursor',
  },
  {
    path: 'settings',
    loadComponent: () =>
      import('./features/settings/settings.component').then((m) => m.SettingsComponent),
    title: 'Dwell Settings — Project 28 Gaze Cursor',
  },
  {
    path: 'evaluate',
    loadComponent: () =>
      import('./features/evaluation-fitts/fitts-evaluation.component').then(
        (m) => m.FittsEvaluationComponent,
      ),
    title: 'Fitts Evaluation — Project 28 Gaze Cursor',
  },
  {
    path: 'privacy',
    loadComponent: () =>
      import('./features/privacy/privacy-help.component').then((m) => m.PrivacyHelpComponent),
    title: 'Privacy & Help — Project 28 Gaze Cursor',
  },
  { path: '**', redirectTo: 'welcome' },
];
