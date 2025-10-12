import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatTableModule } from '@angular/material/table';
import { MatTabsModule } from '@angular/material/tabs';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../shared/services/auth.service';
import { DashboardService } from '../../shared/services/dashboard.service';
import { Router } from '@angular/router';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-dashboard-licensing-manager',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatChipsModule,
    MatTableModule,
    MatTabsModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="dashboard-container">
      <div class="dashboard-header">
        <h1>
          <mat-icon>supervisor_account</mat-icon>
          Licensing Manager Dashboard
        </h1>
        <p class="welcome-text">Welcome, {{ currentUser?.firstName || currentUser?.username || 'Manager' }}! Team
          oversight and workflow management.</p>
      </div>

      <!-- Loading State -->
      <div *ngIf="loading" class="loading-container flex justify-center items-center py-8">
        <mat-spinner diameter="50"></mat-spinner>
        <span class="ml-4">Loading dashboard data...</span>
      </div>

      <div *ngIf="!loading" class="metrics-grid grid md:grid-cols-4 gap-2">
        <mat-card class="metric-card primary">
          <mat-card-content>
            <div class="metric-content">
              <div class="metric-icon">
                <mat-icon>assignment</mat-icon>
              </div>
              <div class="metric-details">
                <h2>{{ dashboardData.totalApplicationsThisMonth | number }}</h2>
                <p>Applications This Month</p>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="metric-card success">
          <mat-card-content>
            <div class="metric-content">
              <div class="metric-icon">
                <mat-icon>check_circle</mat-icon>
              </div>
              <div class="metric-details">
                <h2>{{ dashboardData.approvedThisMonth | number }}</h2>
                <p>Approved This Month</p>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="metric-card accent">
          <mat-card-content>
            <div class="metric-content">
              <div class="metric-icon">
                <mat-icon>verified</mat-icon>
              </div>
              <div class="metric-details">
                <h2>{{ dashboardData.totalLicenses | number }}</h2>
                <p>Total Licenses</p>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="metric-card warning">
          <mat-card-content>
            <div class="metric-content">
              <div class="metric-icon">
                <mat-icon>warning</mat-icon>
              </div>
              <div class="metric-details">
                <h2>{{ dashboardData.expiringIn3Months | number }}</h2>
                <p>Expiring in 3 Months</p>
              </div>
            </div>
          </mat-card-content>
        </mat-card>
      </div>

      <!-- Charts Section -->
      <div *ngIf="!loading" class="charts-section">
        <div class="charts-grid">
          <mat-card class="chart-card" *ngIf="officerPerformance.length > 0">
            <mat-card-header>
              <mat-card-title>Officer Performance</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <div class="chart-container">
                <canvas id="officerPerformanceChart"></canvas>
              </div>
            </mat-card-content>
          </mat-card>

          <mat-card class="chart-card" *ngIf="monthlyTrends.length > 0">
            <mat-card-header>
              <mat-card-title>Monthly Trends</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <div class="chart-container">
                <canvas id="monthlyTrendsChart"></canvas>
              </div>
            </mat-card-content>
          </mat-card>
        </div>
      </div>

      <div class="grid md:grid-cols-12">
        <div class="md:col-span-8">
        </div>
        <div class="md:col-span-4 rounded-lg border border-gray-200 dark:border-gray-700 p-3 bg-white dark:bg-gray-800">
          <h6 class="font-bold pb-3">Quick actions</h6>
          <div class="grid gap-3 grid-cols-1">
            <button mat-stroked-button
                    class="!h-auto !justify-start text-start !p-2 !border-gray-200 dark:!border-gray-700 !rounded-sm"
                    (click)="navigateToApplications()">
              <div class="flex items-center">
                <div class="flex items-start gap-2">
                  <mat-icon>assignment_turned_in</mat-icon>
                  <div>
                    <h3>Applications Management</h3>
                    <p class="text-xs text-gray-500">Manage team workflow and assignments</p>
                  </div>
                </div>
              </div>
            </button>

            <button mat-stroked-button
                    class="!h-auto !justify-start text-start !p-2 !border-gray-200 dark:!border-gray-700 !rounded-sm"
                    (click)="navigateToLicences()">
              <div class="flex items-center">
                <div class="flex items-start gap-2">
                  <mat-icon>group</mat-icon>
                  <div>
                    <h3>Licences</h3>
                    <p class="text-xs text-gray-500">Approved Licenses</p>
                  </div>
                </div>
              </div>
            </button>

            <button mat-stroked-button
                    class="!h-auto !justify-start text-start !p-2 !border-gray-200 dark:!border-gray-700 !rounded-sm"
                    (click)="navigateToReports()">
              <div class="flex items-center">
                <div class="flex items-start gap-2">
                  <mat-icon>assessment</mat-icon>
                  <div>
                    <h3>Management Reports</h3>
                    <p class="text-xs text-gray-500">Generate team and performance reports</p>
                  </div>
                </div>
              </div>
            </button>

<!--            <button mat-stroked-button-->
<!--                    class="!h-auto !justify-start text-start !p-2 !border-gray-200 dark:!border-gray-700 !rounded-sm"-->
<!--                    (click)="navigateToFinancialReports()">-->
<!--              <div class="flex items-center">-->
<!--                <div class="flex items-start gap-2">-->
<!--                  <mat-icon>calendar_today</mat-icon>-->
<!--                  <div>-->
<!--                    <h3>Financial Reports</h3>-->
<!--                    <p class="text-xs text-gray-500">Review and approve pending financial years</p>-->
<!--                  </div>-->
<!--                </div>-->
<!--              </div>-->
<!--            </button>-->


          </div>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardLicensingManagerComponent implements OnInit {
  currentUser: any;
  loading: boolean = true;
  officerPerformance: any[] = [];
  monthlyTrends: any[] = [];
  charts: any = {};

  dashboardData = {
    totalApplicationsThisMonth: 0,
    approvedThisMonth: 0,
    rejectedThisMonth: 0,
    pendingManagerApproval: 0,
    totalLicenses: 0,
    activeLicenses: 0,
    expiredLicenses: 0,
    expiringIn1Month: 0,
    expiringIn2Months: 0,
    expiringIn3Months: 0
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
    this.loading = true;

    this.dashboardService.getRoleDashboardData().subscribe({
      next: (response) => {
        console.log('Licensing Manager Dashboard API response:', response);
        this.processDashboardData(response.data);
        this.loading = false;

        setTimeout(() => {
          this.createCharts();
        }, 100);
      },
      error: (error) => {
        console.error('Error loading dashboard data:', error);
        this.loadFallbackData();
        this.loading = false;
      }
    });
  }

  processDashboardData(data: any) {
    if (data) {
      this.dashboardData.totalApplicationsThisMonth = data.totalApplicationsThisMonth || 0;
      this.dashboardData.approvedThisMonth = data.approvedThisMonth || 0;
      this.dashboardData.rejectedThisMonth = data.rejectedThisMonth || 0;
      this.dashboardData.pendingManagerApproval = data.pendingManagerApproval || 0;
      this.dashboardData.totalLicenses = data.totalLicenses || 0;
      this.dashboardData.activeLicenses = data.activeLicenses || 0;
      this.dashboardData.expiredLicenses = data.expiredLicenses || 0;
      this.dashboardData.expiringIn1Month = data.expiringIn1Month || 0;
      this.dashboardData.expiringIn2Months = data.expiringIn2Months || 0;
      this.dashboardData.expiringIn3Months = data.expiringIn3Months || 0;
      this.officerPerformance = data.officerPerformance || [];
      this.monthlyTrends = data.monthlyTrends || [];
    }
  }

  loadFallbackData() {
    this.dashboardData = {
      totalApplicationsThisMonth: 0,
      approvedThisMonth: 0,
      rejectedThisMonth: 0,
      pendingManagerApproval: 0,
      totalLicenses: 0,
      activeLicenses: 0,
      expiredLicenses: 0,
      expiringIn1Month: 0,
      expiringIn2Months: 0,
      expiringIn3Months: 0
    };
    this.officerPerformance = [];
    this.monthlyTrends = [];
  }

  createCharts() {
    if (this.officerPerformance.length > 0) {
      this.createOfficerPerformanceChart();
    }
    if (this.monthlyTrends.length > 0) {
      this.createMonthlyTrendsChart();
    }
  }

  createOfficerPerformanceChart() {
    const ctx = document.getElementById('officerPerformanceChart') as HTMLCanvasElement;
    if (!ctx) return;

    const labels = this.officerPerformance.map(item => item[0]);
    const data = this.officerPerformance.map(item => item[1]);

    this.charts.performance = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: 'Performance Score',
          data: data,
          backgroundColor: '#36A2EB',
          borderColor: '#1E88E5',
          borderWidth: 1
        }]
      },
      options: {
        responsive: true,
        scales: {
          y: {
            beginAtZero: true
          }
        }
      }
    });
  }

  createMonthlyTrendsChart() {
    const ctx = document.getElementById('monthlyTrendsChart') as HTMLCanvasElement;
    if (!ctx) return;

    const labels = this.monthlyTrends.map((item, index) => `Month ${index + 1}`);
    const data = this.monthlyTrends.map(item => item[0]);

    this.charts.trends = new Chart(ctx, {
      type: 'line',
      data: {
        labels: labels,
        datasets: [{
          label: 'Applications',
          data: data,
          borderColor: '#FF6384',
          backgroundColor: 'rgba(255, 99, 132, 0.2)',
          tension: 0.4
        }]
      },
      options: {
        responsive: true,
        scales: {
          y: {
            beginAtZero: true
          }
        }
      }
    });
  }

  navigateToApplications() {
    this.router.navigate(['/e-services/applications']);
  }

  navigateToLicences() {
    this.router.navigate(['/e-services/licenses']);
  }

  navigateToFinancialReports() {
    this.router.navigate(['/e-services/accountant/financial-reports']);
  }

  navigateToReports() {
    this.router.navigate(['/e-services/licensing-manager/management-reports']);
  }

  ngOnDestroy() {
    Object.values(this.charts).forEach((chart: any) => {
      if (chart) chart.destroy();
    });
  }
}
