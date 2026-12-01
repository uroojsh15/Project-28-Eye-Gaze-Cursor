import { Routes } from '@angular/router';
import { CalibrationComponent } from './features/calibration/calibration.component';
import { FeasibilityWorkbenchComponent } from './features/feasibility/feasibility-workbench.component';
import { PrivacyHelpComponent } from './features/privacy/privacy-help.component';
import { SettingsComponent } from './features/settings/settings.component';
import { WelcomeComponent } from './features/welcome/welcome.component';
import { WorkspaceComponent } from './features/workspace/workspace.component';

export const routes: Routes = [
  { path: '', redirectTo: 'welcome', pathMatch: 'full' },
  { path: 'welcome', component: WelcomeComponent, title: 'Welcome — Project 28 Gaze Cursor' },
  {
    path: 'setup',
    component: FeasibilityWorkbenchComponent,
    title: 'Camera Setup — Project 28 Gaze Cursor',
  },
  {
    path: 'calibration',
    component: CalibrationComponent,
    title: '9-Point Calibration — Project 28 Gaze Cursor',
  },
  {
    path: 'workspace',
    component: WorkspaceComponent,
    title: 'Main Workspace — Project 28 Gaze Cursor',
  },
  {
    path: 'settings',
    component: SettingsComponent,
    title: 'Dwell Settings — Project 28 Gaze Cursor',
  },
  {
    path: 'privacy',
    component: PrivacyHelpComponent,
    title: 'Privacy & Help — Project 28 Gaze Cursor',
  },
  { path: '**', redirectTo: 'welcome' },
];
