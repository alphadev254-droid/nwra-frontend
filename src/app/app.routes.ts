import { Routes } from '@angular/router';
import { AuthGuard } from './shared/guards/auth.guard';
import { CanAccessGuard } from './shared/guards/can-access.guard';
import {CustomMapComponent} from './components/ui/custom-map/custom-map.component';

export const routes: Routes = [
  {
    path: '',
    loadChildren: () => import('./landing/landing.routes').then(m => m.LANDING_ROUTES)
  },

  // E-Services Routes (Portal functionality with Layout) - Auth Protected
  {
    path: 'e-services',
    loadComponent: () => import('./e-services/layout/layout').then(m => m.Layout),
    canActivate: [AuthGuard],
    children: [
      // {
      //   path: '',
      //   loadComponent: () => import('./e-services/dashboard/dashboard').then(m => m.Dashboard),
      //   canActivate: [AuthGuard]
      // },
      {
        path: '',
        loadChildren: () => import('./e-services/dashboard/dashboard.routes').then(m => m.DASHBOARD_ROUTES)
      },
      {path: 'home', loadChildren: () => import('./e-services/home/home.routes').then(m => m.HOME_ROUTES)},
      {
        path: 'users',
        loadChildren: () => import('./e-services/user/users.routes').then(m => m.USERS_ROUTES),
        canActivate: [AuthGuard, CanAccessGuard]
      },
      {
        path: 'licenses',
        loadComponent: () => import('./e-services/licenses/my-licenses.component').then(m => m.MyLicensesComponent),
        canActivate: [AuthGuard]
      },
      {
        path: 'applications',
        loadComponent: () => import('./e-services/admin/all-applications/all-applications.component').then(m => m.AllApplicationsComponent),
        data: {
          title: 'Applications',
          breadcrumb: [
            {
              label: 'Applications',
              url: ''
            }
          ]
        }
      },
      {
        path: 'applications/history',
        loadComponent: () => import('./e-services/admin/application-history/application-history.component').then(m => m.ApplicationHistoryComponent),
        data: {
          title: 'Application History',
          breadcrumb: [
            {
              label: 'Applications',
              url: '/applications'
            },
            {
              label: 'History',
              url: ''
            }
          ]
        }
      },
      {
        path: 'approvals/new-approvals',
        loadComponent: () => import('./e-services/new-approvals/new-approvals.component').then(m => m.NewApprovalsComponent),
        canActivate: [AuthGuard]
      },
      {
        path: 'account',
        loadChildren: () => import('./e-services/account/account.routes').then(m => m.ACCOUNT_ROUTES),
        canActivate: [AuthGuard, CanAccessGuard]
      },
      { path: 'reports', loadChildren: () => import('./e-services/reports/reports.routes').then(m => m.REPORTS_ROUTES), canActivate: [AuthGuard] },
      { path: 'system',
        loadChildren: () => import('./e-services/system/system-routes').then(m => m.SYSTEM_ROUTES)
        , canActivate: [AuthGuard, CanAccessGuard]
      },
      {
        path: 'licensing-officer',
        loadComponent: () => import('./e-services/licensing-officer/licensing-officer-dashboard.component').then(m => m.LicensingOfficerDashboardComponent),
        canActivate: [AuthGuard, CanAccessGuard]
      },
      {
        path: 'accountant',
        loadChildren: () => import('./e-services/accountant/accountant.routes').then(m => m.ACCOUNTANT_ROUTES),
        canActivate: [AuthGuard, CanAccessGuard]
      },
      {
        path: 'licensing-manager',
        loadChildren: () => import('./e-services/licensing-manager/licensing-manager.routes').then(m => m.LICENSING_MANAGER_ROUTES),
        canActivate: [AuthGuard, CanAccessGuard]
      },
      {
        path: 'approvals/new-approvals',
        loadComponent: () => import('./e-services/new-approvals/new-approvals.component').then(m => m.NewApprovalsComponent),
        canActivate: [AuthGuard]
      },
      { path: 'my-applications', loadChildren: () => import('./e-services/my-applications/my-applications.routes').then(m => m.MY_APPLICATIONS_ROUTES) },
      {
        path: 'payment-return',
        loadComponent: () => import('./e-services/payment-return/payment-return.component').then(m => m.PaymentReturnComponent),
        data: {
          title: 'Payment Result',
          breadcrumb: [
            {
              label: 'Payment Result',
              url: ''
            }
          ]
        }
      },

    ]
  },

  // Documentation Routes (Standalone with its own layout)
  {
    path: 'documentation',
    loadComponent: () => import('./documentation/documentation.component').then(m => m.DocumentationComponent)
  },

  // Authentication Routes
  {
    path: 'auth',
    loadChildren: () => import('./auth/auth.routes').then(m => m.AUTH_ROUTES)
  },
  {
    path: 'coordinates/map',
    component: CustomMapComponent,
    data: {
      title: 'Water resources',
      breadcrumb: [
        {
          label: 'Water sources',
          url: ''
        }
      ]
    },
  },

  // Legacy route for dashboard (redirect to e-services)
  // {
  //   path: 'dashboard',
  //   redirectTo: 'e-services/dashboard',
  //   pathMatch: 'full'
  // },

  {
    path: '**',
    redirectTo: '/'
  }
];
