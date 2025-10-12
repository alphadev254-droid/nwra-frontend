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
  selector: 'app-dashboard-drs',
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
        <h2>
          <mat-icon>engineering</mat-icon>
          Director of Regulatory Services Dashboard
        </h2>
        <p class="welcome-text">Welcome, {{ currentUser?.firstName || currentUser?.username || 'Director' }}! Regulatory oversight and compliance monitoring.</p>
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

          <mat-card class="chart-card" *ngIf="regionalDistribution.length > 0">
            <mat-card-header>
              <mat-card-title>Regional Distribution</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <div class="chart-container">
                <canvas id="regionalChart"></canvas>
              </div>
            </mat-card-content>
          </mat-card>

          <mat-card class="chart-card" *ngIf="waterSourceAnalysis.length > 0">
            <mat-card-header>
              <mat-card-title>Water Source Analysis</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <div class="chart-container">
                <canvas id="waterSourceChart"></canvas>
              </div>
            </mat-card-content>
          </mat-card>
        </div>
      </div>

      <div *ngIf="!loading">
        <mat-tab-group class="dashboard-tabs">
          <mat-tab label="Quick Actions">
            <div class="tab-content">
              <div class="quick-actions-grid">
                <mat-card class="action-card" (click)="navigateToAuthorizations()">
                  <mat-card-content>
                    <mat-icon>rule</mat-icon>
                    <h3>Application Authorization</h3>
                    <p>Review applications requiring DRS authorization</p>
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
export class DashboardDrsComponent implements OnInit {
  currentUser: any;
  loading: boolean = true;
  regionalDistribution: any[] = [];
  waterSourceAnalysis: any[] = [];
  monthlyTrends: any[] = [];
  charts: any = {};

  dashboardData = {
    totalApplications: 0,
    totalApplicationsThisMonth: 0,
    approvedThisMonth: 0,
    rejectedThisMonth: 0,
    totalLicenses: 0,
    activeLicenses: 0,
    expiredLicenses: 0,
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
        console.log('DRS Dashboard API response:', response);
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
      this.dashboardData.totalApplicationsThisMonth = data.totalApplicationsThisMonth || 0;
      this.dashboardData.approvedThisMonth = data.approvedThisMonth || 0;
      this.dashboardData.rejectedThisMonth = data.rejectedThisMonth || 0;
      this.dashboardData.totalLicenses = data.totalLicenses || 0;
      this.dashboardData.activeLicenses = data.activeLicenses || 0;
      this.dashboardData.expiredLicenses = data.expiredLicenses || 0;
      this.dashboardData.expiringIn3Months = data.expiringIn3Months || 0;
      this.regionalDistribution = data.regionalDistribution || [];
      this.waterSourceAnalysis = data.waterSourceAnalysis || [];
      this.monthlyTrends = data.monthlyTrends || [];
    }
  }

  loadFallbackData() {
    this.dashboardData = {
      totalApplications: 0,
      totalApplicationsThisMonth: 0,
      approvedThisMonth: 0,
      rejectedThisMonth: 0,
      totalLicenses: 0,
      activeLicenses: 0,
      expiredLicenses: 0,
      expiringIn3Months: 0
    };
    this.regionalDistribution = [];
    this.waterSourceAnalysis = [];
    this.monthlyTrends = [];
  }

  createCharts() {
    if (this.monthlyTrends.length > 0) {
      this.createMonthlyTrendsChart();
    }
    if (this.regionalDistribution.length > 0) {
      this.createRegionalChart();
    }
    if (this.waterSourceAnalysis.length > 0) {
      this.createWaterSourceChart();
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

  createRegionalChart() {
    const ctx = document.getElementById('regionalChart') as HTMLCanvasElement;
    if (!ctx) return;
    
    const labels = this.regionalDistribution.map(item => `Region ${item[0].substring(0, 8)}`);
    const data = this.regionalDistribution.map(item => item[1]);
    
    this.charts.regional = new Chart(ctx, {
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

  createWaterSourceChart() {
    const ctx = document.getElementById('waterSourceChart') as HTMLCanvasElement;
    if (!ctx) return;
    
    const labels = this.waterSourceAnalysis.map(item => item[0]);
    const data = this.waterSourceAnalysis.map(item => item[1]);
    
    this.charts.waterSource = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: 'Applications',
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

  navigateToAuthorizations() {
    this.router.navigate(['/e-services/applications']);
  }

  ngOnDestroy() {
    Object.values(this.charts).forEach((chart: any) => {
      if (chart) chart.destroy();
    });
  }
}