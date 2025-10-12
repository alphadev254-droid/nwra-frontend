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
  selector: 'app-dashboard-ceo',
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
        <h3>
          <mat-icon>business</mat-icon>
          CEO Dashboard
        </h3>
        <p class="welcome-text">Welcome, {{ currentUser?.firstName || currentUser?.username || 'CEO' }}!</p>
      </div>

      <!-- Loading State -->
      <div *ngIf="loading" class="loading-container flex justify-center items-center py-8">
        <mat-spinner diameter="50"></mat-spinner>
        <span class="ml-4">Loading executive dashboard...</span>
      </div>

      <div *ngIf="!loading" class="metrics-grid grid md:grid-cols-4 gap-2">
        <mat-card class="metric-card primary">
          <mat-card-content>
            <div class="metric-content">
              <div class="metric-icon">
                <mat-icon>assignment</mat-icon>
              </div>
              <div class="metric-details">
                <h2>{{ dashboardData.totalApplications | number }}</h2>
                <p>Total Applications</p>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="metric-card success">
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

        <mat-card class="metric-card accent">
          <mat-card-content>
            <div class="metric-content">
              <div class="metric-icon">
                <mat-icon>monetization_on</mat-icon>
              </div>
              <div class="metric-details">
                <h2>{{ formatCurrency(dashboardData.totalRevenue) }}</h2>
                <p>Total Revenue</p>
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
          <mat-card class="chart-card" *ngIf="monthlyTrends.length > 0">
            <mat-card-header>
              <mat-card-title>Monthly Application Trends</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <div class="chart-container">
                <canvas id="monthlyTrendsChart"></canvas>
              </div>
            </mat-card-content>
          </mat-card>

          <mat-card class="chart-card" *ngIf="yearlyTrends.length > 0">
            <mat-card-header>
              <mat-card-title>Yearly Application Trends</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <div class="chart-container">
                <canvas id="yearlyTrendsChart"></canvas>
              </div>
            </mat-card-content>
          </mat-card>

          <mat-card class="chart-card" *ngIf="revenueByType.length > 0">
            <mat-card-header>
              <mat-card-title>Revenue by Type</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <div class="chart-container">
                <canvas id="revenueByTypeChart"></canvas>
              </div>
            </mat-card-content>
          </mat-card>
        </div>
      </div>

      <div *ngIf="!loading">
        <mat-tab-group class="dashboard-tabs">
          <mat-tab label="High Value Applications">
            <div class="tab-content">
              <mat-card>
                <mat-card-header>
                  <mat-card-title>High Value Applications</mat-card-title>
                  <mat-card-subtitle>Applications requiring executive attention</mat-card-subtitle>
                </mat-card-header>
                <mat-card-content>
                  <div *ngIf="highValueApplications.length > 0; else noHighValueApps" class="table-container">
                    <table mat-table [dataSource]="highValueApplications" class="applications-table">
                      <ng-container matColumnDef="number">
                        <th mat-header-cell *matHeaderCellDef>#</th>
                        <td mat-cell *matCellDef="let app; let i = index">{{ i + 1 }}</td>
                      </ng-container>

                      <ng-container matColumnDef="applicant">
                        <th mat-header-cell *matHeaderCellDef>Applicant</th>
                        <td mat-cell *matCellDef="let app">{{ app[1] }} {{ app[2] }}</td>
                      </ng-container>

                      <ng-container matColumnDef="type">
                        <th mat-header-cell *matHeaderCellDef>License Type</th>
                        <td mat-cell *matCellDef="let app">
                          <mat-chip color="primary" selected>{{ app[3] }}</mat-chip>
                        </td>
                      </ng-container>

                      <ng-container matColumnDef="fee">
                        <th mat-header-cell *matHeaderCellDef>License Fee</th>
                        <td mat-cell *matCellDef="let app">
                          {{ app[4] ? formatCurrency(app[4]) : 'Not Set' }}
                        </td>
                      </ng-container>

                      <ng-container matColumnDef="reason">
                        <th mat-header-cell *matHeaderCellDef>High Value Reason</th>
                        <td mat-cell *matCellDef="let app">
                          <div class="high-value-reason">
                            <mat-icon *ngIf="app[5] === 'EMERGENCY'" class="text-red-500">priority_high</mat-icon>
                            <span [class.font-bold]="app[5] === 'EMERGENCY'">{{ app[7] }}</span>
                          </div>
                        </td>
                      </ng-container>

                      <ng-container matColumnDef="status">
                        <th mat-header-cell *matHeaderCellDef>Status</th>
                        <td mat-cell *matCellDef="let app">
                          <mat-chip [color]="getStatusColor(app[6])" selected>{{ app[6] }}</mat-chip>
                        </td>
                      </ng-container>

                      <tr mat-header-row *matHeaderRowDef="highValueColumns"></tr>
                      <tr mat-row *matRowDef="let row; columns: highValueColumns;"></tr>
                    </table>
                  </div>

                  <ng-template #noHighValueApps>
                    <div class="empty-state text-center py-8">
                      <mat-icon class="empty-icon text-6xl text-gray-400">star</mat-icon>
                      <h3 class="text-lg font-medium mt-2">No High Value Applications</h3>
                      <p class="text-gray-600 mt-1">No applications requiring executive attention at this time.</p>
                    </div>
                  </ng-template>
                </mat-card-content>
              </mat-card>
            </div>
          </mat-tab>

          <mat-tab label="Quick Actions">
            <div class="tab-content">
              <div class="quick-actions-grid">
                <mat-card class="action-card" (click)="navigateToApprovals()">
                  <mat-card-content>
                    <mat-icon>rule</mat-icon>
                    <h3>Executive Approvals</h3>
                    <p>Review applications requiring CEO approval</p>
                  </mat-card-content>
                </mat-card>
              </div>
            </div>
          </mat-tab>
        </mat-tab-group>
      </div>
    </div>
  `,
  styleUrls: ['./dashboard.component.scss'],
  styles: [`
    .high-value-reason {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .high-value-reason mat-icon {
      font-size: 1.25rem;
      width: 1.25rem;
      height: 1.25rem;
    }
  `]
})
export class DashboardCeoComponent implements OnInit {
  currentUser: any;
  loading: boolean = true;
  highValueApplications: any[] = [];
  yearlyTrends: any[] = [];
  monthlyTrends: any[] = [];
  revenueByType: any[] = [];
  charts: any = {};
  highValueColumns = ['number', 'applicant', 'type', 'fee', 'reason', 'status'];

  dashboardData = {
    totalApplications: 0,
    totalPermits: 0,
    totalRevenue: 0,
    totalApplicationsThisMonth: 0,
    approvedThisMonth: 0,
    totalLicenses: 0,
    activeLicenses: 0,
    expiredLicenses: 0,
    expiringIn1Month: 0,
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
        console.log('CEO Dashboard API response:', response);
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
      this.dashboardData.totalApplications = data.totalApplications || 0;
      this.dashboardData.totalPermits = data.totalPermits || 0;
      this.dashboardData.totalRevenue = data.totalRevenue || 0;
      this.dashboardData.totalApplicationsThisMonth = data.totalApplicationsThisMonth || 0;
      this.dashboardData.approvedThisMonth = data.approvedThisMonth || 0;
      this.dashboardData.totalLicenses = data.totalLicenses || 0;
      this.dashboardData.activeLicenses = data.activeLicenses || 0;
      this.dashboardData.expiredLicenses = data.expiredLicenses || 0;
      this.dashboardData.expiringIn1Month = data.expiringIn1Month || 0;
      this.dashboardData.expiringIn3Months = data.expiringIn3Months || 0;
      this.highValueApplications = data.highValueApplications || [];
      this.yearlyTrends = data.yearlyTrends || [];
      this.monthlyTrends = data.monthlyTrends || [];
      this.revenueByType = data.revenueByType || [];
    }
  }

  loadFallbackData() {
    this.dashboardData = {
      totalApplications: 0,
      totalPermits: 0,
      totalRevenue: 0,
      totalApplicationsThisMonth: 0,
      approvedThisMonth: 0,
      totalLicenses: 0,
      activeLicenses: 0,
      expiredLicenses: 0,
      expiringIn1Month: 0,
      expiringIn3Months: 0
    };
    this.highValueApplications = [];
    this.yearlyTrends = [];
    this.monthlyTrends = [];
    this.revenueByType = [];
  }

  formatCurrency(amount: number): string {
    return `MWK ${new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount)}`;
  }

  createCharts() {
    if (this.monthlyTrends.length > 0) {
      this.createMonthlyTrendsChart();
    }
    if (this.yearlyTrends.length > 0) {
      this.createYearlyTrendsChart();
    }
    if (this.revenueByType.length > 0) {
      this.createRevenueByTypeChart();
    }
  }

  createMonthlyTrendsChart() {
    const ctx = document.getElementById('monthlyTrendsChart') as HTMLCanvasElement;
    if (!ctx) return;

    const labels = this.monthlyTrends.map((item, index) => `Month ${item[0] || index + 1}`);
    const data = this.monthlyTrends.map(item => item[1]);

    this.charts.monthlyTrends = new Chart(ctx, {
      type: 'line',
      data: {
        labels: labels,
        datasets: [{
          label: 'Applications',
          data: data,
          borderColor: '#4CAF50',
          backgroundColor: 'rgba(76, 175, 80, 0.1)',
          tension: 0.4,
          fill: true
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

  createYearlyTrendsChart() {
    const ctx = document.getElementById('yearlyTrendsChart') as HTMLCanvasElement;
    if (!ctx) return;
    
    const labels = this.yearlyTrends.map(item => item[0].toString());
    const data = this.yearlyTrends.map(item => item[1]);
    
    this.charts.yearly = new Chart(ctx, {
      type: 'line',
      data: {
        labels: labels,
        datasets: [{
          label: 'Applications',
          data: data,
          borderColor: '#4CAF50',
          backgroundColor: 'rgba(76, 175, 80, 0.1)',
          tension: 0.4,
          fill: true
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

  createRevenueByTypeChart() {
    const ctx = document.getElementById('revenueByTypeChart') as HTMLCanvasElement;
    if (!ctx) return;
    
    const labels = this.revenueByType.map(item => item[0]);
    const data = this.revenueByType.map(item => item[1]);
    
    this.charts.revenue = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: labels,
        datasets: [{
          data: data,
          backgroundColor: [
            '#FF6384',
            '#36A2EB',
            '#FFCE56',
            '#4BC0C0',
            '#9966FF',
            '#FF9F40'
          ]
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            position: 'bottom'
          }
        }
      }
    });
  }

  navigateToApprovals() {
    this.router.navigate(['/admin/all-applications']);
  }

  navigateToReports() {
    this.router.navigate(['/reports']);
  }

  getStatusColor(status: string): string {
    if (!status) return 'accent';
    const upperStatus = status.toUpperCase();
    if (upperStatus.includes('APPROVED')) return 'primary';
    if (upperStatus.includes('REJECTED')) return 'warn';
    if (upperStatus.includes('PENDING') || upperStatus.includes('REVIEW')) return 'accent';
    return 'accent';
  }

  ngOnDestroy() {
    Object.values(this.charts).forEach((chart: any) => {
      if (chart) chart.destroy();
    });
  }
}