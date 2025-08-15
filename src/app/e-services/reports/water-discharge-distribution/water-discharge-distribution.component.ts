import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatMenuModule } from '@angular/material/menu';
import { ApiService } from '../../../shared/services/api.service';
import { PdfReportService } from '../../../shared/services/pdf-report.service';
import { CsvExportService } from '../../../shared/services/csv-export.service';
import { CacheStorageService } from '../../../shared/services/cache-storage.service';
import { Chart, registerables } from 'chart.js';
import { Subscription } from 'rxjs';

Chart.register(...registerables);

@Component({
  selector: 'app-water-discharge-distribution',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatTableModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    MatMenuModule
  ],
  templateUrl: './water-discharge-distribution.component.html',
  styleUrls: ['./water-discharge-distribution.component.scss']
})
export class WaterDischargeDistributionComponent implements OnInit, OnDestroy {
  loading = false;
  reportData: any = null;
  error: string = '';
  chart: any;
  private cacheKey = 'water-discharge-distribution';
  private cacheSubscription: Subscription;

  displayedColumns: string[] = ['areaName', 'totalDischarge', 'percentageOfNational', 'activeDischargePermits', 'dischargeStatus'];

  constructor(private apiService: ApiService, private pdfReportService: PdfReportService, private cacheService: CacheStorageService, private csvExportService: CsvExportService) {}

  ngOnInit() {
    this.setupCacheSubscription();
    this.loadReport();
  }

  private setupCacheSubscription() {
    this.cacheSubscription = this.cacheService.subscribeToKey<any>(this.cacheKey, 'water-discharge-distribution').subscribe(event => {
      if (event.action === 'SET' || event.action === 'UPDATE') {
        this.reportData = event.data!;
        setTimeout(() => this.createChart(), 100);
      }
    });
  }

  async loadReport() {
    const cachedData = this.cacheService.get<any>(this.cacheKey);
    this.loading = true;
    if (cachedData) {
      this.reportData = cachedData;
      this.loading = false;
      setTimeout(() => this.createChart(), 100);
    }
    this.error = '';

    try {
      const newData = await this.apiService.get('/reports/water-allocation/discharge-distribution');
      this.cacheService.set(this.cacheKey, newData, 5);

      if (!cachedData) {
        this.reportData = newData;
        setTimeout(() => this.createChart(), 100);
      }
    } catch (error) {
      console.error('Error loading water discharge distribution report:', error);
      this.error = 'Failed to load water discharge distribution report';
    } finally {
      this.loading = false;
    }
  }

  createChart() {
    const ctx = document.getElementById('dischargeDistributionChart') as HTMLCanvasElement;
    if (ctx && this.reportData?.waterResourceAreas) {
      const areas = this.reportData.waterResourceAreas.slice(0, 10); // Top 10 areas

      this.chart = new Chart(ctx, {
        type: 'bar',
        data: {
          labels: areas.map((area: any) => area.areaName),
          datasets: [{
            label: 'Discharge (m³/day)',
            data: areas.map((area: any) => area.totalDischarge),
            backgroundColor: areas.map((area: any) => this.getChartColor(area.percentageOfNational)),
            borderColor: areas.map((area: any) => this.getChartBorderColor(area.percentageOfNational)),
            borderWidth: 1
          }]
        },
        options: {
          responsive: true,
          scales: {
            y: {
              beginAtZero: true,
              title: {
                display: true,
                text: 'Total Discharge (m³/day)'
              }
            },
            x: {
              title: {
                display: true,
                text: 'Water Resource Areas'
              }
            }
          },
          plugins: {
            title: {
              display: true,
              text: 'Water Discharge Distribution by Resource Area'
            }
          }
        }
      });
    }
  }

  getChartColor(percentage: number): string {
    if (percentage >= 15) return 'rgba(244, 67, 54, 0.8)'; // Red for HIGH
    if (percentage >= 5) return 'rgba(255, 152, 0, 0.8)'; // Orange for MEDIUM
    if (percentage >= 1) return 'rgba(33, 150, 243, 0.8)'; // Blue for LOW
    return 'rgba(76, 175, 80, 0.8)'; // Green for MINIMAL
  }

  getChartBorderColor(percentage: number): string {
    if (percentage >= 15) return 'rgba(244, 67, 54, 1)'; // Red for HIGH
    if (percentage >= 5) return 'rgba(255, 152, 0, 1)'; // Orange for MEDIUM
    if (percentage >= 1) return 'rgba(33, 150, 243, 1)'; // Blue for LOW
    return 'rgba(76, 175, 80, 1)'; // Green for MINIMAL
  }

  getStatusColor(status: string): string {
    switch (status?.toLowerCase()) {
      case 'high': return 'warn';
      case 'medium': return 'accent';
      case 'low': return 'primary';
      case 'minimal': return 'basic';
      default: return 'basic';
    }
  }

  refreshReport() {
    this.loadReport();
  }

  downloadPDF() {
    if (this.reportData) {
      this.pdfReportService.generateWaterDischargeDistributionReport(this.reportData);
    } else {
      console.error('No report data available for PDF generation');
    }
  }

  downloadCSV() {
    if (this.reportData) {
      this.csvExportService.generateWaterDischargeDistributionCSV(this.reportData);
    } else {
      console.error('No report data available for CSV export');
    }
  }

  ngOnDestroy() {
    if (this.chart) {
      this.chart.destroy();
    }
    if (this.cacheSubscription) {
      this.cacheSubscription.unsubscribe();
    }
  }
}
