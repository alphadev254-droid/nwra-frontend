import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../shared/services/api.service';
import { PdfReportService } from '../../../shared/services/pdf-report.service';
import { CsvExportService } from '../../../shared/services/csv-export.service';
import { CacheStorageService } from '../../../shared/services/cache-storage.service';
import { Chart, registerables } from 'chart.js';
import { Subscription } from 'rxjs';

Chart.register(...registerables);

@Component({
  selector: 'app-largest-revenue-licences',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatTableModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    MatFormFieldModule,
    MatInputModule,
    FormsModule,
    MatMenuModule
  ],
  templateUrl: './largest-revenue-licences.component.html',
  styleUrls: ['./largest-revenue-licences.component.scss']
})
export class LargestRevenueLicencesComponent implements OnInit, OnDestroy {
  loading = false;
  reportData: any = null;
  error: string = '';
  chart: any;
  limit: number = 10;
  private cacheSubscription: Subscription;

  displayedColumns: string[] = ['rank', 'applicantName', 'organization', 'revenueAmount', 'percentageOfTotal', 'revenueCategory'];

  constructor(private apiService: ApiService, private pdfReportService: PdfReportService, private cacheService: CacheStorageService, private csvExportService: CsvExportService) {}

  ngOnInit() {
    this.setupCacheSubscription();
    this.loadReport();
  }

  private setupCacheSubscription() {
    this.cacheSubscription = this.cacheService.subscribeToKey<any>(`largest-revenue-licences-${this.limit}`, 'largest-revenue-licences').subscribe(event => {
      if (event.action === 'SET' || event.action === 'UPDATE') {
        this.reportData = event.data!;
        setTimeout(() => this.createChart(), 100);
      }
    });
  }

  async loadReport() {
    const cacheKey = `largest-revenue-licences-${this.limit}`;
    const cachedData = this.cacheService.get<any>(cacheKey);
    this.loading = true;
    if (cachedData) {
      this.reportData = cachedData;
      this.loading = false;
      setTimeout(() => this.createChart(), 100);
    }


    this.error = '';

    try {
      const newData = await this.apiService.get(`/reports/water-allocation/largest-revenue-licences?limit=${this.limit}`);
      this.cacheService.set(cacheKey, newData, 5);

      if (!cachedData) {
        this.reportData = newData;
        setTimeout(() => this.createChart(), 100);
      }
    } catch (error) {
      console.error('Error loading largest revenue licences report:', error);
      this.error = 'Failed to load largest revenue licences report';
    } finally {
      this.loading = false;
    }
  }

  createChart() {
    const ctx = document.getElementById('largestRevenueLicencesChart') as HTMLCanvasElement;
    if (ctx && this.reportData?.largestRevenueLicences) {
      const revenueLicences = this.reportData.largestRevenueLicences.slice(0, 10); // Top 10 for chart

      this.chart = new Chart(ctx, {
        type: 'bar',
        data: {
          labels: revenueLicences.map((licence: any) => `${licence.applicantName} (Rank ${licence.rank})`),
          datasets: [{
            label: 'Revenue Amount (MWK)',
            data: revenueLicences.map((licence: any) => licence.revenueAmount),
            backgroundColor: 'rgba(76, 175, 80, 0.8)',
            borderColor: 'rgba(76, 175, 80, 1)',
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
                text: 'Revenue Amount (MWK)'
              }
            },
            x: {
              title: {
                display: true,
                text: 'Revenue Licence Holders'
              }
            }
          },
          plugins: {
            title: {
              display: true,
              text: `Top ${Math.min(10, revenueLicences.length)} Largest Revenue Licences`
            }
          }
        }
      });
    }
  }

  getCategoryColor(category: string): string {
    switch (category?.toLowerCase()) {
      case 'very_high': return 'primary';
      case 'high': return 'primary';
      case 'medium': return 'accent';
      case 'low': return 'warn';
      case 'minimal': return 'basic';
      default: return 'basic';
    }
  }

  refreshReport() {
    this.loadReport();
  }

  onLimitChange() {
    if (this.limit > 0 && this.limit <= 100) {
      this.loadReport();
    }
  }

  downloadPDF() {
    if (this.reportData) {
      this.pdfReportService.generateLargestRevenueLicencesReport(this.reportData);
    } else {
      console.error('No report data available for PDF generation');
    }
  }

  downloadCSV() {
    if (this.reportData) {
      this.csvExportService.generateLargestRevenueLicencesCSV(this.reportData);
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
