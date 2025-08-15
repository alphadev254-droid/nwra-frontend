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
  selector: 'app-water-licence-debt-distribution',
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
  templateUrl: './water-licence-debt-distribution.component.html',
  styleUrls: ['./water-licence-debt-distribution.component.scss']
})
export class WaterLicenceDebtDistributionComponent implements OnInit, OnDestroy {
  loading = false;
  reportData: any = null;
  error: string = '';
  chart: any;
  private cacheKey = 'water-licence-debt-distribution';
  private cacheSubscription: Subscription;

  displayedColumns: string[] = ['areaName', 'unpaidDebt', 'percentageOfTotalDebt', 'unpaidPaymentsCount', 'debtStatus'];

  constructor(private apiService: ApiService, private pdfReportService: PdfReportService, private cacheService: CacheStorageService, private csvExportService: CsvExportService) {}

  ngOnInit() {
    this.setupCacheSubscription();
    this.loadReport();
  }

  private setupCacheSubscription() {
    this.cacheSubscription = this.cacheService.subscribeToKey<any>(this.cacheKey, 'water-licence-debt-distribution').subscribe(event => {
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
      const newData = await this.apiService.get('/reports/water-allocation/debt-distribution');
      this.cacheService.set(this.cacheKey, newData, 5);

      if (!cachedData) {
        this.reportData = newData;
        setTimeout(() => this.createChart(), 100);
      }
    } catch (error) {
      console.error('Error loading water license debt distribution report:', error);
      this.error = 'Failed to load water license debt distribution report';
    } finally {
      this.loading = false;
    }
  }

  createChart() {
    const ctx = document.getElementById('debtDistributionChart') as HTMLCanvasElement;
    if (ctx && this.reportData?.waterResourceAreas) {
      const areas = this.reportData.waterResourceAreas.slice(0, 10); // Top 10 areas

      this.chart = new Chart(ctx, {
        type: 'bar',
        data: {
          labels: areas.map((area: any) => area.areaName),
          datasets: [{
            label: 'Unpaid Debt (MWK)',
            data: areas.map((area: any) => area.unpaidDebt),
            backgroundColor: 'rgba(244, 67, 54, 0.8)',
            borderColor: 'rgba(244, 67, 54, 1)',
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
                text: 'Unpaid Debt (MWK)'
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
              text: 'Unpaid Debt Distribution by Resource Area'
            }
          }
        }
      });
    }
  }

  getStatusColor(status: string): string {
    switch (status?.toLowerCase()) {
      case 'very_high': return 'warn';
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
      this.pdfReportService.generateWaterLicenseDebtDistributionReport(this.reportData);
    } else {
      console.error('No report data available for PDF generation');
    }
  }

  downloadCSV() {
    if (this.reportData) {
      this.csvExportService.generateWaterLicenseDebtDistributionCSV(this.reportData);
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
