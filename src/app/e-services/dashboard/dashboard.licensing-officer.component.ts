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
  selector: 'app-dashboard-licensing-officer',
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
        <p class="welcome-text">Welcome, {{ currentUser?.firstName || currentUser?.username || 'Officer' }}! Application review and processing.</p>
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
                <h2>{{ dashboardData.totalApplicationsWorkedOn | number }}</h2>
                <p>Applications Handled</p>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="metric-card warning">
          <mat-card-content>
            <div class="metric-content">
              <div class="metric-icon">
                <mat-icon>pending</mat-icon>
              </div>
              <div class="metric-details">
                <h2>{{ dashboardData.submitted | number }}</h2>
                <p>Submitted</p>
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
                <p>Field Assessment Approved</p>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="metric-card accent">
          <mat-card-content>
            <div class="metric-content">
              <div class="metric-icon">
                <mat-icon>schedule</mat-icon>
              </div>
              <div class="metric-details">
                <h2>{{ getTotalApplicationsByType() | number }}</h2>
                <p>Total Applications</p>
              </div>
            </div>
          </mat-card-content>
        </mat-card>
      </div>

      <!-- Chart Section -->
      <div *ngIf="!loading" class="chart-section">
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
      </div>

      <div *ngIf="!loading">
        <mat-tab-group class="dashboard-tabs">
          <mat-tab label="Quick Actions">
            <div class="tab-content">
              <div class="quick-actions-grid">
                <mat-card class="action-card" (click)="navigateToAllApplications()">
                  <mat-card-content>
                    <mat-icon>assessment</mat-icon>
                    <h3>Technical Assessment</h3>
                    <p>Conduct technical reviews</p>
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
export class DashboardLicensingOfficerComponent implements OnInit {
  currentUser: any;
  loading: boolean = true;
  recentApplications: any[] = [];
  applicationsByType: any = {};
  charts: any = {};
  
  dashboardData = {
    totalApplicationsWorkedOn: 0,
    submitted: 0,
    fieldAssessmentApproved: 0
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
        console.log('Licensing Officer Dashboard API response:', response);
        this.processDashboardData(response.data);
        this.loading = false;
        
        setTimeout(() => {
          this.createChart();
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
      this.recentApplications = data.recentApplications || [];
      this.applicationsByType = data.applicationsByType || {};
    }
  }

  loadFallbackData() {
    this.dashboardData = {
      totalApplicationsWorkedOn: 0,
      submitted: 0,
      fieldAssessmentApproved: 0
    };
    this.recentApplications = [];
    this.applicationsByType = {};
  }

  getTotalApplicationsByType(): number {
    const values = Object.values(this.applicationsByType) as number[];
    return values.reduce((total, count) => total + (count || 0), 0);
  }

  navigateToTasks() {
    this.router.navigate(['/licensing-officer']);
  }

  navigateToAllApplications() {
    this.router.navigate(['/admin/all-applications']);
  }

  createChart() {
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

  ngOnDestroy() {
    Object.values(this.charts).forEach((chart: any) => {
      if (chart) chart.destroy();
    });
  }
}