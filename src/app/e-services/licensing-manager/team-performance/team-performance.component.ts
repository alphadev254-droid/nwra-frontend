import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { DashboardService } from '../../../shared/services/dashboard.service';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-team-performance',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatTableModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="team-performance-container">
      <div class="header">
        <h2>Team Performance</h2>
        <p>Monitor officer productivity and performance metrics</p>
      </div>

      <div *ngIf="loading" class="loading-container flex justify-center items-center py-8">
        <mat-spinner diameter="50"></mat-spinner>
        <span class="ml-4">Loading performance data...</span>
      </div>

      <div *ngIf="!loading && officerPerformance.length > 0" class="chart-section">
        <mat-card class="chart-card">
          <mat-card-header>
            <mat-card-title>Officer Performance Overview</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div class="chart-container">
              <canvas id="officerPerformanceChart"></canvas>
            </div>
          </mat-card-content>
        </mat-card>
      </div>

      <div *ngIf="!loading" class="performance-table">
        <mat-card>
          <mat-card-header>
            <mat-card-title>Officer Performance Details</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <table mat-table [dataSource]="officerPerformance" *ngIf="officerPerformance.length > 0">
              <ng-container matColumnDef="officer">
                <th mat-header-cell *matHeaderCellDef>Officer</th>
                <td mat-cell *matCellDef="let element">{{ element[0] }}</td>
              </ng-container>

              <ng-container matColumnDef="performance">
                <th mat-header-cell *matHeaderCellDef>Performance Score</th>
                <td mat-cell *matCellDef="let element">{{ element[1] }}</td>
              </ng-container>

              <ng-container matColumnDef="status">
                <th mat-header-cell *matHeaderCellDef>Status</th>
                <td mat-cell *matCellDef="let element">
                  <span class="status-badge" [class]="getPerformanceStatus(element[1])">
                    {{ getPerformanceLabel(element[1]) }}
                  </span>
                </td>
              </ng-container>

              <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
              <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
            </table>

            <div *ngIf="officerPerformance.length === 0" class="no-data">
              <mat-icon>group</mat-icon>
              <h3>No Performance Data Available</h3>
              <p>Officer performance data will appear here when available.</p>
            </div>
          </mat-card-content>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .team-performance-container { padding: 20px; max-width: 1200px; margin: 0 auto; }
    .header { margin-bottom: 30px; }
    .header h2 { margin: 0 0 10px 0; color: #333; font-size: 24px; }
    .header p { margin: 0; color: #666; font-size: 16px; }
    .chart-section { margin-bottom: 30px; }
    .chart-container { height: 400px; display: flex; align-items: center; justify-content: center; }
    .chart-container canvas { max-height: 100%; max-width: 100%; }
    .status-badge { padding: 4px 12px; border-radius: 16px; font-size: 12px; font-weight: 500; text-transform: uppercase; }
    .status-excellent { background-color: #d4edda; color: #155724; }
    .status-good { background-color: #d1ecf1; color: #0c5460; }
    .status-average { background-color: #fff3cd; color: #856404; }
    .status-poor { background-color: #f8d7da; color: #721c24; }
    .no-data { text-align: center; padding: 40px; color: #666; }
    .no-data mat-icon { font-size: 48px; width: 48px; height: 48px; margin-bottom: 16px; color: #ccc; }
  `]
})
export class TeamPerformanceComponent implements OnInit {
  loading: boolean = true;
  officerPerformance: any[] = [];
  chart: any;
  displayedColumns = ['officer', 'performance', 'status'];

  constructor(private dashboardService: DashboardService) {}

  ngOnInit() {
    this.loadPerformanceData();
  }

  loadPerformanceData() {
    this.loading = true;
    
    this.dashboardService.getRoleDashboardData().subscribe({
      next: (response) => {
        this.processPerformanceData(response.data);
        this.loading = false;
        
        setTimeout(() => {
          this.createChart();
        }, 100);
      },
      error: (error) => {
        console.error('Error loading performance data:', error);
        this.loading = false;
        this.officerPerformance = [];
      }
    });
  }

  processPerformanceData(data: any) {
    if (data && data.officerPerformance) {
      this.officerPerformance = data.officerPerformance;
    }
  }

  createChart() {
    if (this.officerPerformance.length === 0) return;
    
    const ctx = document.getElementById('officerPerformanceChart') as HTMLCanvasElement;
    if (!ctx) return;
    
    const labels = this.officerPerformance.map(item => item[0]);
    const data = this.officerPerformance.map(item => item[1]);
    
    this.chart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: 'Performance Score',
          data: data,
          backgroundColor: data.map(score => this.getPerformanceColor(score)),
          borderWidth: 1
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: {
            beginAtZero: true,
            max: 10
          }
        }
      }
    });
  }

  getPerformanceColor(score: number): string {
    if (score >= 8) return '#28a745';
    if (score >= 6) return '#17a2b8';
    if (score >= 4) return '#ffc107';
    return '#dc3545';
  }

  getPerformanceStatus(score: number): string {
    if (score >= 8) return 'status-excellent';
    if (score >= 6) return 'status-good';
    if (score >= 4) return 'status-average';
    return 'status-poor';
  }

  getPerformanceLabel(score: number): string {
    if (score >= 8) return 'Excellent';
    if (score >= 6) return 'Good';
    if (score >= 4) return 'Average';
    return 'Needs Improvement';
  }

  ngOnDestroy() {
    if (this.chart) {
      this.chart.destroy();
    }
  }
}