import { Routes } from '@angular/router';
import { AuthGuard } from '../../shared/guards/auth.guard';

export const DASHBOARD_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./dashboard.component').then(m => m.DashboardComponent),
    canActivate: [AuthGuard]
  },
  // {
  //   path: 'applicant',
  //   loadComponent: () => import('./dashboard.applicant.component').then(m => m.DashboardApplicantComponent),
  //   canActivate: [AuthGuard]
  // },
  // {
  //   path: 'ceo',
  //   loadComponent: () => import('./dashboard.ceo.component').then(m => m.DashboardCeoComponent),
  //   canActivate: [AuthGuard]
  // },
  // {
  //   path: 'drs',
  //   loadComponent: () => import('./dashboard.drs.component').then(m => m.DashboardDrsComponent),
  //   canActivate: [AuthGuard]
  // },
  //
  // {
  //   path: 'licensing-officer',
  //   loadComponent: () => import('./dashboard.licensing-officer.component').then(m => m.DashboardLicensingOfficerComponent),
  //   canActivate: [AuthGuard]
  // },
  // {
  //   path: 'licensing-manager',
  //   loadComponent: () => import('./dashboard.licensing-manager.component').then(m => m.DashboardLicensingManagerComponent),
  //   canActivate: [AuthGuard]
  // },
  // {
  //   path: 'admin',
  //   loadComponent: () => import('./dashboard.admin.component').then(m => m.DashboardAdminComponent),
  //   canActivate: [AuthGuard]
  // },
];
