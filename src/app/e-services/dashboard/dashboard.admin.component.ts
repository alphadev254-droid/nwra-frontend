import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatTableModule } from '@angular/material/table';
import { MatTabsModule } from '@angular/material/tabs';

import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../shared/services/auth.service';
import { DashboardService } from '../../shared/services/dashboard.service';
import { Router } from '@angular/router';
import { AdminMetricCardComponent } from './dash-components/admin-metric-card/admin-metric-card.component';

@Component({
  selector: 'app-dashboard-admin',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatChipsModule,
    MatTableModule,
    MatTabsModule,
    MatProgressBarModule,
    MatMenuModule,
    MatDividerModule,
    MatProgressSpinnerModule,
    AdminMetricCardComponent
  ],
  templateUrl:'dashboard.admin.component.html',
  styleUrl:'dashboard.admin.component.scss'
})
export class DashboardAdminComponent implements OnInit {
  currentUser: any;

  dashboardData = {
    systemTotalRevenue: 0,
    activeUsers: 0,
    systemErrors: 0,
    dataIntegrityIssues: 0,
    systemTotalPermits: 0,
    systemTotalApplications: 0,
    totalUsers: 0
  };

  constructor(
    private authService: AuthService,
    private dashboardService: DashboardService,
    private router: Router
  ) {}

  ngOnInit() {
    this.currentUser = this.authService.getCurrentUser();
    this.loadDashboardData();
  }

  loadDashboardData() {
    this.dashboardService.getRoleDashboardData().subscribe({
      next: (response) => {
        console.log('Admin Dashboard API response:', response);
        this.processDashboardData(response.data);
      },
      error: (error) => {
        console.error('Error loading dashboard data:', error);
        this.loadFallbackData();
      }
    });
  }

  processDashboardData(data: any) {
    if (data) {
      this.dashboardData.systemTotalRevenue = data.systemTotalRevenue || 0;
      this.dashboardData.activeUsers = data.activeUsers || 0;
      this.dashboardData.systemErrors = data.systemErrors || 0;
      this.dashboardData.dataIntegrityIssues = data.dataIntegrityIssues || 0;
      this.dashboardData.systemTotalPermits = data.systemTotalPermits || 0;
      this.dashboardData.systemTotalApplications = data.systemTotalApplications || 0;
      this.dashboardData.totalUsers = data.totalUsers || 0;
    }
  }

  loadFallbackData() {
    this.dashboardData = {
      systemTotalRevenue: 0,
      activeUsers: 0,
      systemErrors: 0,
      dataIntegrityIssues: 0,
      systemTotalPermits: 0,
      systemTotalApplications: 0,
      totalUsers: 0
    };
  }

  formatNumber(num: number): string {
    if (!num) return '0';
    return new Intl.NumberFormat('en-US').format(num);
  }

  formatCurrency(amount: number): string {
    return `MWK ${new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount)}`;
  }

  refreshData() {
    this.loadDashboardData();
  }

  navigateToUsers() {
    this.router.navigate(['/e-services/users']);
  }

  navigateToSystem() {
    this.router.navigate(['/e-services/system/configurations']);
  }

  navigateToApplications() {
    this.router.navigate(['/e-services/applications']);
  }

  navigateToReports() {
    this.router.navigate(['/e-services/reports']);
  }
}
