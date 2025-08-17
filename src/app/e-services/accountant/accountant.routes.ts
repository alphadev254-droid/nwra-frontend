import { Routes } from '@angular/router';

export const ACCOUNTANT_ROUTES: Routes = [
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full'
  },
  {
    path: 'dashboard',
    loadComponent: () => import('../dashboard/dashboard.accountant.component').then(m => m.DashboardAccountantComponent),
    data: {
      title: 'Accountant Dashboard',
      breadcrumb: [
        {
          label: 'Accountant',
          url: '/accountant'
        },
        {
          label: 'Dashboard',
          url: ''
        }
      ]
    }
  },
  {
    path: 'financial-reports',
    loadComponent: () => import('./financial-reports/financial-reports.component').then(m => m.FinancialReportsComponent),
    data: {
      title: 'Financial Reports',
      breadcrumb: [
        {
          label: 'Accountant',
          url: '/accountant'
        },
        {
          label: 'Financial Reports',
          url: ''
        }
      ]
    }
  }
];