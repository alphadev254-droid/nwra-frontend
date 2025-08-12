import { Routes } from '@angular/router';
import { AuthGuard } from './shared/guards/auth.guard';
import { CanAccessGuard } from './shared/guards/can-access.guard';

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
        loadComponent: () => import('./e-services/licenses/licenses').then(m => m.Licenses),
        canActivate: [AuthGuard]
      },
      {
        path: 'applications',
        loadComponent: () => import('./e-services/applications/all-applications.component').then(m => m.AllApplicationsComponent),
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
        path: 'account',
        loadChildren: () => import('./e-services/account/account.routes').then(m => m.ACCOUNT_ROUTES),
        canActivate: [AuthGuard, CanAccessGuard]
      },
      { path: 'reports', loadChildren: () => import('./e-services/reports/reports.routes').then(m => m.REPORTS_ROUTES), canActivate: [AuthGuard] },

      {
        path: 'applications',
        loadComponent: () => import('./e-services/applications/applications').then(m => m.Applications),
        canActivate: [AuthGuard]
      },
      { path: 'system',
        loadChildren: () => import('./e-services/system/system-routes').then(m => m.SYSTEM_ROUTES)
        , canActivate: [AuthGuard, CanAccessGuard]
      },
      { path: 'my-applications', loadChildren: () => import('./e-services/my-applications/my-applications.routes').then(m => m.MY_APPLICATIONS_ROUTES) },

    ]
  },

  // Authentication Routes
  {
    path: 'auth',
    loadComponent: () => import('./auth/layout/auth-layout.component').then(m => m.AuthLayoutComponent),
    children: [
      {
        path: 'login',
        loadComponent: () => import('./auth/login/login').then(m => m.Login)
      },
      {
        path: 'sign-in',
        redirectTo: 'login',
        pathMatch: 'full'
      },
      {
        path: 'forgot-password',
        loadComponent: () => import('./auth/forgot-password/forgot-password').then(m => m.ForgotPassword)
      },
      {
        path: 'reset-password',
        loadComponent: () => import('./auth/reset-password/reset-password').then(m => m.ResetPassword)
      }
    ]
  },

  // Signup Route (separate from auth layout)
  {
    path: 'auth/signup',
    loadComponent: () => import('./auth/signup/signup.component').then(m => m.SignupComponent)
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
