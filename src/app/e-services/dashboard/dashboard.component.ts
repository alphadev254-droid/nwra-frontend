import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../shared/services/auth.service';
import { Router } from '@angular/router';
import {DashboardApplicantComponent} from './dashboard.applicant.component';
import {DashboardAdminComponent} from './dashboard.admin.component';
import {DashboardDrsComponent} from './dashboard.drs.component';
import {DashboardCeoComponent} from './dashboard.ceo.component';
import {DashboardLicensingManagerComponent} from './dashboard.licensing-manager.component';
import {DashboardLicensingOfficerComponent} from './dashboard.licensing-officer.component';
import {DashboardAccountantComponent} from './dashboard.accountant.component';
import {DashboardSeniorLicensingOfficerComponent} from './dashboard.senior-licensing-officer.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, DashboardApplicantComponent, DashboardAdminComponent, DashboardDrsComponent, DashboardCeoComponent, DashboardLicensingManagerComponent, DashboardLicensingOfficerComponent, DashboardAccountantComponent, DashboardSeniorLicensingOfficerComponent],
  template: `
    @if (userRole == 'applicant') {
      <app-dashboard-applicant/>
    }
    @else if (userRole == 'ceo') {
      <app-dashboard-ceo/>
    }@else if (userRole == 'drs') {
      <app-dashboard-drs/>
    }@else if (userRole == 'admin') {
      <app-dashboard-admin/>
    }@else if (userRole == 'licensing_manager') {
      <app-dashboard-licensing-manager/>
    }@else if (userRole == 'licensing_officer') {
      <app-dashboard-licensing-officer/>
    }@else if (userRole == 'senior_licensing_officer') {
      <app-dashboard-senior-licensing-officer/>
    }@else if (userRole == 'accountant') {
      <app-dashboard-accountant/>
    }

  `
})
export class DashboardComponent implements OnInit {
  protected userRole: string;
  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    const currentUser = this.authService.getCurrentUser();
    this.userRole = currentUser?.sysUserGroup?.name?.toLowerCase() || 'applicant';

    // Route to role-specific dashboard
    // switch (userRole) {
    //   case 'ceo':
    //     this.router.navigate(['/ceo']);
    //     break;
    //   case 'drs':
    //   case 'director of regulatory services':
    //     this.router.navigate(['/drs']);
    //     break;
    //   case 'accountant':
    //     this.router.navigate(['/accountant']);
    //     break;
    //   case 'licensing officer':
    //   case 'licensing_officer':
    //     this.router.navigate(['/licensing-officer']);
    //     break;
    //   case 'licensing manager':
    //   case 'licensing_manager':
    //     this.router.navigate(['/licensing-manager']);
    //     break;
    //   case 'admin':
    //   case 'administrator':
    //     this.router.navigate(['/admin']);
    //     break;
    //   default:
    //     this.router.navigate(['/applicant']);
    //     break;
    // }
  }
}
