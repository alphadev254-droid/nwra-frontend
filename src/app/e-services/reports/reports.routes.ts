import { Routes } from '@angular/router';

export const REPORTS_ROUTES: Routes = [
  {
    path: '',
    redirectTo: 'water-permits',
    pathMatch: 'full'
  },
  {
    path: 'water-permits',
    loadComponent: () => import('./water-permits/water-permits.component').then(m => m.WaterPermitsComponent)
  },
  {
    path: 'water-permits-distribution',
    loadComponent: () => import('./water-permits-distribution/water-permits-distribution.component').then(m => m.WaterPermitsDistributionComponent)
  },
  {
    path: 'water-allocation-level',
    loadComponent: () => import('./water-allocation-level/water-allocation-level.component').then(m => m.WaterAllocationLevelComponent)
  },
  {
    path: 'water-use-distribution',
    loadComponent: () => import('./water-use-distribution/water-use-distribution.component').then(m => m.WaterUseDistributionComponent)
  },
  {
    path: 'water-discharge-distribution',
    loadComponent: () => import('./water-discharge-distribution/water-discharge-distribution.component').then(m => m.WaterDischargeDistributionComponent)
  },
  {
    path: 'water-licence-debt-distribution',
    loadComponent: () => import('./water-licence-debt-distribution/water-licence-debt-distribution.component').then(m => m.WaterLicenceDebtDistributionComponent)
  },
  {
    path: 'water-licence-revenue-distribution',
    loadComponent: () => import('./water-licence-revenue-distribution/water-licence-revenue-distribution.component').then(m => m.WaterLicenceRevenueDistributionComponent)
  },
  {
    path: 'largest-water-users',
    loadComponent: () => import('./largest-water-users/largest-water-users.component').then(m => m.LargestWaterUsersComponent)
  },
  {
    path: 'largest-water-discharge',
    loadComponent: () => import('./largest-water-discharge/largest-water-discharge.component').then(m => m.LargestWaterDischargeComponent)
  },
  {
    path: 'largest-debt-holders',
    loadComponent: () => import('./largest-debt-holders/largest-debt-holders.component').then(m => m.LargestDebtHoldersComponent)
  },
  {
    path: 'largest-revenue-licences',
    loadComponent: () => import('./largest-revenue-licences/largest-revenue-licences.component').then(m => m.LargestRevenueLicencesComponent)
  }
];