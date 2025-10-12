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
  selector: 'app-dashboard-senior-licensing-officer',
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
        <p class="welcome-text">Welcome, {{ currentUser?.firstName || currentUser?.username || 'Senior Officer' }}! Senior application review and oversight.</p>
      </div>

      <!-- Loading State -->
      <div *ngIf="loading" class="loading-container flex justify-center items-center py-8">
        <mat-spinner diameter="50"></mat-spinner>
        <span class="ml-4">Loading dashboard data...</span>
      </div>

      <div *ngIf="!loading" class="metrics-grid grid md:grid-cols-5 gap-2">
        <mat-card class="metric-card primary">
          <mat-card-content>
            <div class="metric-content">
              <div class="metric-icon">
                <mat-icon>assignment</mat-icon>
              </div>
              <div class="metric-details">
                <h2>{{ dashboardData.totalApplicationsWorkedOn | number }}</h2>
                <p>Applications Handled</p>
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
                <h2>{{ dashboardData.fieldAssessmentApproved | number }}</h2>
                <p>Approved</p>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="metric-card warning">
          <mat-card-content>
            <div class="metric-content">
              <div class="metric-icon">
                <mat-icon>cancel</mat-icon>
              </div>
              <div class="metric-details">
                <h2>{{ dashboardData.rejected | number }}</h2>
                <p>Rejected</p>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="metric-card accent">
          <mat-card-content>
            <div class="metric-content">
              <div class="metric-icon">
                <mat-icon>replay</mat-icon>
              </div>
              <div class="metric-details">
                <h2>{{ dashboardData.referredBack | number }}</h2>
                <p>Referred Back</p>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="metric-card info">
          <mat-card-content>
            <div class="metric-content">
              <div class="metric-icon">
                <mat-icon>edit</mat-icon>
              </div>
              <div class="metric-details">
                <h2>{{ dashboardData.revisionRequested | number }}</h2>
                <p>Revision Requested</p>
              </div>
            </div>
          </mat-card-content>
        </mat-card>
      </div>

      <!-- Chart Section -->
      <div *ngIf="!loading" class="charts-section">
        <div class="charts-grid">
          <mat-card class="chart-card">
            <mat-card-header>
              <mat-card-title>Applications by Type</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <div class="chart-container">
                <canvas id="applicationsTypeChart"></canvas>
              </div>
            </mat-card-content>
          </mat-card>

          <mat-card class="chart-card">
            <mat-card-header>
              <mat-card-title>Application Status Distribution</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <div class="chart-container">
                <canvas id="statusDistributionChart"></canvas>
              </div>
            </mat-card-content>
          </mat-card>
        </div>
      </div>

      <div *ngIf="!loading">
        <mat-tab-group class="dashboard-tabs">
          <mat-tab label="Recent Applications">
            <div class="tab-content">
              <mat-card>
                <mat-card-header>
                  <mat-card-title>Recent Applications You Handled</mat-card-title>
                </mat-card-header>
                <mat-card-content>
                  <div *ngIf="recentApplications.length > 0; else noApplications" class="table-container">
                    <table mat-table [dataSource]="recentApplications" class="applications-table">
                      <ng-container matColumnDef="number">
                        <th mat-header-cell *matHeaderCellDef>#</th>
                        <td mat-cell *matCellDef="let app; let i = index">{{ i + 1 }}</td>
                      </ng-container>

                      <ng-container matColumnDef="id">
                        <th mat-header-cell *matHeaderCellDef>Application ID</th>
                        <td mat-cell *matCellDef="let app">{{ app.id?.substring(0, 8) }}</td>
                      </ng-container>

                      <ng-container matColumnDef="type">
                        <th mat-header-cell *matHeaderCellDef>Type</th>
                        <td mat-cell *matCellDef="let app">{{ app.applicationType }}</td>
                      </ng-container>

                      <ng-container matColumnDef="status">
                        <th mat-header-cell *matHeaderCellDef>Status</th>
                        <td mat-cell *matCellDef="let app">
                          <mat-chip [color]="getStatusColor(app.status)" selected>{{ app.status }}</mat-chip>
                        </td>
                      </ng-container>

                      <ng-container matColumnDef="dateSubmitted">
                        <th mat-header-cell *matHeaderCellDef>Date Submitted</th>
                        <td mat-cell *matCellDef="let app">{{ formatDate(app.dateSubmitted) }}</td>
                      </ng-container>

                      <tr mat-header-row *matHeaderRowDef="['number', 'id', 'type', 'status', 'dateSubmitted']"></tr>
                      <tr mat-row *matRowDef="let row; columns: ['number', 'id', 'type', 'status', 'dateSubmitted']"></tr>
                    </table>
                  </div>

                  <ng-template #noApplications>
                    <div class="empty-state text-center py-8">
                      <mat-icon class="empty-icon text-6xl text-gray-400">assignment</mat-icon>
                      <h3 class="text-lg font-medium mt-2">No Recent Applications</h3>
                      <p class="text-gray-600 mt-1">You haven't worked on any applications yet.</p>
                    </div>
                  </ng-template>
                </mat-card-content>
              </mat-card>
            </div>
          </mat-tab>

          <mat-tab label="Quick Actions">
            <div class="tab-content">
              <div class="quick-actions-grid">
                <mat-card class="action-card" (click)="navigateToAllApplications()">
                  <mat-card-content>
                    <mat-icon>assessment</mat-icon>
                    <h3>Senior Review</h3>
                    <p>Conduct senior technical reviews</p>
                  </mat-card-content>
                </mat-card>
              </div>
            </div>
          </mat-tab>
        </mat-tab-group>
      </div>
    </div>
  `,
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardSeniorLicensingOfficerComponent implements OnInit {
  currentUser: any;
  loading: boolean = true;
  recentApplications: any[] = [];
  applicationsByType: any = {};
  charts: any = {};

  dashboardData = {
    totalApplicationsWorkedOn: 0,
    submitted: 0,
    fieldAssessmentApproved: 0,
    rejected: 0,
    referredBack: 0,
    revisionRequested: 0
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
        console.log('Senior Licensing Officer Dashboard API response:', response);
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
      this.dashboardData.totalApplicationsWorkedOn = data.totalApplicationsWorkedOn || 0;
      this.dashboardData.submitted = data.submitted || 0;
      this.dashboardData.fieldAssessmentApproved = data.fieldAssessmentApproved || 0;
      this.dashboardData.rejected = data.rejected || 0;
      this.dashboardData.referredBack = data.referredBack || 0;
      this.dashboardData.revisionRequested = data.revisionRequested || 0;
      this.recentApplications = data.recentApplications || [];
      this.applicationsByType = data.applicationsByType || {};
    }
  }

  loadFallbackData() {
    this.dashboardData = {
      totalApplicationsWorkedOn: 0,
      submitted: 0,
      fieldAssessmentApproved: 0,
      rejected: 0,
      referredBack: 0,
      revisionRequested: 0
    };
    this.recentApplications = [];
    this.applicationsByType = {};
  }

  formatDate(dateString: string): string {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  getStatusColor(status: string): string {
    const statusLower = status?.toLowerCase() || '';
    if (statusLower.includes('approved')) return 'primary';
    if (statusLower.includes('rejected')) return 'warn';
    if (statusLower.includes('pending') || statusLower.includes('submitted')) return 'accent';
    return 'primary';
  }

  navigateToAllApplications() {
    this.router.navigate(['/admin/all-applications']);
  }

  createCharts() {
    this.createApplicationsByTypeChart();
    this.createStatusDistributionChart();
  }

  createApplicationsByTypeChart() {
    const ctx = document.getElementById('applicationsTypeChart') as HTMLCanvasElement;
    if (!ctx) return;

    const labels = Object.keys(this.applicationsByType);
    const data = Object.values(this.applicationsByType);

    if (labels.length === 0) return;

    this.charts.type = new Chart(ctx, {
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

  createStatusDistributionChart() {
    const ctx = document.getElementById('statusDistributionChart') as HTMLCanvasElement;
    if (!ctx) return;

    const statusData = {
      'Submitted': this.dashboardData.submitted,
      'Approved': this.dashboardData.fieldAssessmentApproved,
      'Rejected': this.dashboardData.rejected,
      'Referred Back': this.dashboardData.referredBack,
      'Revision Requested': this.dashboardData.revisionRequested
    };

    const labels = Object.keys(statusData);
    const data = Object.values(statusData);

    this.charts.status = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: 'Applications',
          data: data,
          backgroundColor: [
            '#4BC0C0',
            '#4CAF50',
            '#F44336',
            '#FFC107',
            '#2196F3'
          ]
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            display: false
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              stepSize: 1
            }
          }
        }
      }
    });
  }

  ngOnDestroy() {
    Object.values(this.charts).forEach((chart: any) => {
      if (chart) chart.destroy();
    });
  }
}
