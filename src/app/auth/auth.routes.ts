import { Routes } from '@angular/router';

export const AUTH_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./layout/auth-layout.component').then(m => m.AuthLayoutComponent),
    children: [
      {
        path: 'login',
        loadComponent: () => import('./login/login').then(m => m.Login)
      },
      {
        path: 'sign-in',
        redirectTo: 'login',
        pathMatch: 'full'
      },
      {
        path: 'forgot-password',
        loadComponent: () => import('./forgot-password/forgot-password').then(m => m.ForgotPassword)
      },
      {
        path: 'password-reset-request',
        loadComponent: () => import('./password-reset-request/password-reset-request.component').then(m => m.PasswordResetRequestComponent)
      },
      {
        path: 'reset-password',
        loadComponent: () => import('./reset-password/reset-password').then(m => m.ResetPassword)
      },
      {
        path: 'password-reset',
        redirectTo: 'reset-password',
        pathMatch: 'full'
      }
    ]
  },
  // Routes outside auth layout
  {
    path: 'signup',
    loadComponent: () => import('./signup/signup.component').then(m => m.SignupComponent)
  },
  {
    path: 'sign-up',
    redirectTo: 'signup',
    pathMatch: 'full'
  },
  {
    path: 'verification-success',
    loadComponent: () => import('./verification-success/verification-success.component').then(m => m.VerificationSuccessComponent)
  },
  {
    path: 'verification-error',
    loadComponent: () => import('./verification-error/verification-error.component').then(m => m.VerificationErrorComponent)
  }
];