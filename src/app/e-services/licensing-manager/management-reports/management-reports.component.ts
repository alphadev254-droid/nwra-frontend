import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ApiService } from '../../../shared/services/api.service';
import { NotificationService } from '../../../shared/services/notification.service';

@Component({
  selector: 'app-management-reports',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="management-reports-container">
      <div class="header">
        <h2>Management Reports</h2>
        <p>Generate and download team and performance reports</p>
      </div>

      <div class="reports-grid">
        <mat-card class="report-card" *ngFor="let report of reports" (click)="downloadReport(report)">
          <mat-card-content>
            <div class="report-content">
              <div class="report-icon">
                <mat-icon>{{ report.icon }}</mat-icon>
              </div>
              <div class="report-details">
                <h3>{{ report.title }}</h3>
                <p>{{ report.description }}</p>
              </div>
              <div class="download-icon">
                <mat-icon>download</mat-icon>
              </div>
            </div>
          </mat-card-content>
        </mat-card>
      </div>

      <div *ngIf="downloading" class="loading-overlay">
        <mat-spinner diameter="50"></mat-spinner>
        <p>Generating report...</p>
      </div>
    </div>
  `,
  styles: [`
    .management-reports-container {
      padding: 20px;
      max-width: 1200px;
      margin: 0 auto;
    }

    .header {
      margin-bottom: 30px;
    }

    .header h2 {
      margin: 0 0 10px 0;
      color: #333;
      font-size: 24px;
    }

    .header p {
      margin: 0;
      color: #666;
      font-size: 16px;
    }

    .reports-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
      gap: 20px;
    }

    .report-card {
      cursor: pointer;
      transition: transform 0.2s ease, box-shadow 0.2s ease;
    }

    .report-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 20px rgba(0,0,0,0.15);
    }

    .report-content {
      display: flex;
      align-items: center;
      gap: 15px;
      padding: 10px;
    }

    .report-icon {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 50px;
      height: 50px;
      background: #f5f5f5;
      border-radius: 50%;
      flex-shrink: 0;
    }

    .report-icon mat-icon {
      font-size: 24px;
      color: #1976d2;
    }

    .report-details {
      flex: 1;
    }

    .report-details h3 {
      margin: 0 0 5px 0;
      font-size: 16px;
      font-weight: 600;
      color: #333;
    }

    .report-details p {
      margin: 0;
      font-size: 14px;
      color: #666;
      line-height: 1.4;
    }

    .download-icon {
      flex-shrink: 0;
    }

    .download-icon mat-icon {
      color: #4caf50;
      font-size: 20px;
    }

    .loading-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0,0,0,0.5);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      z-index: 1000;
      color: white;
    }

    .loading-overlay p {
      margin-top: 20px;
      font-size: 16px;
    }

    @media (max-width: 768px) {
      .reports-grid {
        grid-template-columns: 1fr;
      }
      
      .report-content {
        gap: 10px;
      }
    }
  `]
})
export class ManagementReportsComponent implements OnInit {
  downloading = false;
  
  reports = [
    {
      id: 'water-allocation-level',
      title: 'Water Allocation Level',
      description: 'Current water allocation levels across regions',
      icon: 'water_drop',
      endpoint: '/v1/reports/water-allocation/level/download-pdf'
    },
    {
      id: 'water-discharge-distribution',
      title: 'Water Discharge Distribution',
      description: 'Distribution of water discharge permits',
      icon: 'waves',
      endpoint: '/v1/reports/water-allocation/discharge-distribution/download-pdf'
    },
    {
      id: 'water-use-distribution',
      title: 'Water Use Distribution',
      description: 'Analysis of water usage patterns',
      icon: 'analytics',
      endpoint: '/v1/reports/water-allocation/use-distribution/download-pdf'
    },
    {
      id: 'water-permits-distribution',
      title: 'Water Permits Distribution',
      description: 'Geographic distribution of water permits',
      icon: 'map',
      endpoint: '/v1/reports/water-allocation/permits-distribution/download-pdf'
    },
    {
      id: 'water-licence-debt-distribution',
      title: 'Water Licence Debt Distribution',
      description: 'Outstanding debt analysis by license type',
      icon: 'account_balance',
      endpoint: '/v1/reports/water-allocation/debt-distribution/download-pdf'
    },
    {
      id: 'water-licence-revenue-distribution',
      title: 'Water Licence Revenue Distribution',
      description: 'Revenue breakdown by license categories',
      icon: 'monetization_on',
      endpoint: '/v1/reports/water-allocation/revenue-distribution/download-pdf'
    },
    {
      id: 'largest-water-users',
      title: 'Largest Water Users',
      description: 'Top water consumers by volume',
      icon: 'trending_up',
      endpoint: '/v1/reports/water-allocation/largest-users/download-pdf'
    },
    {
      id: 'largest-water-discharge',
      title: 'Largest Water Discharge',
      description: 'Highest volume discharge permit holders',
      icon: 'water',
      endpoint: '/v1/reports/water-allocation/largest-discharge/download-pdf'
    },
    {
      id: 'largest-debt-holders',
      title: 'Largest Debt Holders',
      description: 'License holders with highest outstanding debt',
      icon: 'warning',
      endpoint: '/v1/reports/water-allocation/largest-debt-holders/download-pdf'
    },
    {
      id: 'largest-revenue-licences',
      title: 'Largest Revenue Licences',
      description: 'Highest revenue generating licenses',
      icon: 'star',
      endpoint: '/v1/reports/water-allocation/largest-revenue-licences/download-pdf'
    }
  ];

  constructor(
    private apiService: ApiService,
    private notificationService: NotificationService
  ) {}

  ngOnInit() {}

  async downloadReport(report: any) {
    try {
      this.downloading = true;
      
      const blob = await this.apiService.getBlob(report.endpoint);
      
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${report.title}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      this.notificationService.success('Success', `${report.title} downloaded successfully`);
    } catch (error) {
      console.error('Error downloading report:', error);
      this.notificationService.error('Error', 'Failed to download report');
    } finally {
      this.downloading = false;
    }
  }
}