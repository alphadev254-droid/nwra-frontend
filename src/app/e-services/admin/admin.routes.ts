import { Routes } from '@angular/router';

export const ADMIN_ROUTES: Routes = [
  {
    path: '',
    redirectTo: 'all-applications',
    pathMatch: 'full'
  },
  {
    path: 'all-applications',
    loadComponent: () => import('./all-applications/all-applications.component').then(m => m.AllApplicationsComponent),
    data: {
      title: 'All Applications',
      breadcrumb: [
        {
          label: 'Admin',
          url: '/admin'
        },
        {
          label: 'All Applications',
          url: ''
        }
      ]
    }
  },
  {
    path: 'license-pricing',
    loadComponent: () => import('./license-pricing/license-pricing.component').then(m => m.LicensePricingComponent),
    data: {
      title: 'License Pricing',
      breadcrumb: [
        {
          label: 'Admin',
          url: '/admin'
        },
        {
          label: 'License Pricing',
          url: ''
        }
      ]
    }
  },
  {
    path: 'financial-transactions',
    loadComponent: () => import('./financial-transactions/financial-transactions.component').then(m => m.FinancialTransactionsComponent),
    data: {
      title: 'Financial Transactions',
      breadcrumb: [
        {
          label: 'Admin',
          url: '/admin'
        },
        {
          label: 'Financial Transactions',
          url: ''
        }
      ]
    }
  }
];