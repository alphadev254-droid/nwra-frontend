import { Routes } from '@angular/router';
import { AuthGuard } from '../../shared/guards/auth.guard';

export const LICENSING_MANAGER_ROUTES: Routes = [
  {
    path: 'financial-transactions',
    loadComponent: () => import('./financial-transactions/financial-transactions.component').then(m => m.FinancialTransactionsComponent),
    title: 'Financial Year Transactions'
  },
  {
    path: 'team-performance',
    loadComponent: () => import('./team-performance/team-performance.component').then(m => m.TeamPerformanceComponent),
    canActivate: [AuthGuard],
    title: 'Team Performance'
  },
  {
    path: 'management-reports',
    loadComponent: () => import('./management-reports/management-reports.component').then(m => m.ManagementReportsComponent),
    canActivate: [AuthGuard],
    title: 'Management Reports'
  }
];