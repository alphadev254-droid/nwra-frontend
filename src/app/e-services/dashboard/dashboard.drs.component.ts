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

      <div *ngIf="!loading" class="metrics-grid grid md:grid-cols-2 gap-2">
        <mat-card class="metric-card primary">
          <mat-card-content>
            <div class="metric-content">
              <div class="metric-icon">
                <mat-icon>pending</mat-icon>
              </div>
              <div class="metric-details">
                <h2>{{ dashboardData.pendingTechnicalReview | number }}</h2>
                <p>Pending DRS Authorization</p>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="metric-card accent">
          <mat-card-content>
            <div class="metric-content">
              <div class="metric-icon">
                <mat-icon>location_on</mat-icon>
              </div>
              <div class="metric-details">
                <h2>{{ getTotalRegionalApplications() | number }}</h2>
                <p>Regional Applications</p>
              </div>
            </div>
          </mat-card-content>
        </mat-card>
      </div>

      <!-- Charts Section -->
      <div *ngIf="!loading" class="charts-section">
        <div class="charts-grid">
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
  charts: any = {};
  
  dashboardData = {
    pendingTechnicalReview: 0,
    technicalReviewCompleted: 0,
    environmentalAssessments: 0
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
      this.dashboardData.pendingTechnicalReview = data.pendingTechnicalReview || 0;
      this.dashboardData.technicalReviewCompleted = data.technicalReviewCompleted || 0;
      this.dashboardData.environmentalAssessments = data.environmentalAssessments || 0;
      this.regionalDistribution = data.regionalDistribution || [];
      this.waterSourceAnalysis = data.waterSourceAnalysis || [];
    }
  }

  loadFallbackData() {
    this.dashboardData = {
      pendingTechnicalReview: 0,
      technicalReviewCompleted: 0,
      environmentalAssessments: 0
    };
    this.regionalDistribution = [];
    this.waterSourceAnalysis = [];
  }

  getTotalRegionalApplications(): number {
    return this.regionalDistribution.reduce((total, item) => total + (item[1] || 0), 0);
  }

  createCharts() {
    if (this.regionalDistribution.length > 0) {
      this.createRegionalChart();
    }
    if (this.waterSourceAnalysis.length > 0) {
      this.createWaterSourceChart();
    }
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
    this.router.navigate(['/admin/all-applications']);
  }

  ngOnDestroy() {
    Object.values(this.charts).forEach((chart: any) => {
      if (chart) chart.destroy();
    });
  }
}