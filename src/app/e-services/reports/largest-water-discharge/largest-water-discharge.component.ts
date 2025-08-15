import {Component, OnInit, OnDestroy} from '@angular/core';
import {CommonModule} from '@angular/common';
import {MatCardModule} from '@angular/material/card';
import {MatIconModule} from '@angular/material/icon';
import {MatButtonModule} from '@angular/material/button';
import {MatTableModule} from '@angular/material/table';
import {MatChipsModule} from '@angular/material/chips';
import {MatProgressSpinnerModule} from '@angular/material/progress-spinner';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatInputModule} from '@angular/material/input';
import {MatMenuModule} from '@angular/material/menu';
import {FormsModule} from '@angular/forms';
import {ApiService} from '../../../shared/services/api.service';
import {PdfReportService} from '../../../shared/services/pdf-report.service';
import {CsvExportService} from '../../../shared/services/csv-export.service';
import {CacheStorageService} from '../../../shared/services/cache-storage.service';
import {Chart, registerables} from 'chart.js';
import {Subscription} from 'rxjs';

Chart.register(...registerables);

@Component({
  selector: 'app-largest-water-discharge',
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
  templateUrl: './largest-water-discharge.component.html',
  styleUrls: ['./largest-water-discharge.component.scss']
})
export class LargestWaterDischargeComponent implements OnInit, OnDestroy {
  loading = false;
  reportData: any = null;
  error: string = '';
  chart: any;
  limit: number = 10;
  private cacheSubscription: Subscription;

  displayedColumns: string[] = ['rank', 'applicantName', 'organization', 'dailyDischarge', 'percentageOfTotal', 'dischargeCategory'];

  constructor(private apiService: ApiService, private pdfReportService: PdfReportService, private cacheService: CacheStorageService, private csvExportService: CsvExportService) {
  }

  ngOnInit() {
    this.setupCacheSubscription();
    this.loadReport();
  }

  private setupCacheSubscription() {
    this.cacheSubscription = this.cacheService.subscribeToKey<any>(`largest-water-discharge-${this.limit}`, 'largest-water-discharge').subscribe(event => {
      if (event.action === 'SET' || event.action === 'UPDATE') {
        this.reportData = event.data!;
        setTimeout(() => this.createChart(), 100);
      }
    });
  }

  async loadReport() {
    const cacheKey = `largest-water-discharge-${this.limit}`;
    const cachedData = this.cacheService.get<any>(cacheKey);
    this.loading = true;
    if (cachedData) {
      this.reportData = cachedData;
      this.loading = false;
      setTimeout(() => this.createChart(), 100);
    }


    this.error = '';

    try {
      const newData = await this.apiService.get(`/reports/water-allocation/largest-discharge?limit=${this.limit}`);
      this.cacheService.set(cacheKey, newData, 5);

      if (!cachedData) {
        this.reportData = newData;
        setTimeout(() => this.createChart(), 100);
      }
    } catch (error) {
      console.error('Error loading largest water discharge report:', error);
      this.error = 'Failed to load largest water discharge report';
    } finally {
      this.loading = false;
    }
  }

  createChart() {
    const ctx = document.getElementById('largestDischargeChart') as HTMLCanvasElement;
    if (ctx && this.reportData?.largestDischargers) {
      const dischargers = this.reportData.largestDischargers.slice(0, 10); // Top 10 for chart

      this.chart = new Chart(ctx, {
        type: 'bar',
        data: {
          labels: dischargers.map((discharger: any) => `${discharger.applicantName} (Rank ${discharger.rank})`),
          datasets: [{
            label: 'Daily Water Discharge (m³/day)',
            data: dischargers.map((discharger: any) => discharger.dailyDischarge),
            backgroundColor: 'rgba(255, 152, 0, 0.8)',
            borderColor: 'rgba(255, 152, 0, 1)',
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
                text: 'Daily Discharge (m³/day)'
              }
            },
            x: {
              title: {
                display: true,
                text: 'Water Dischargers'
              }
            }
          },
          plugins: {
            title: {
              display: true,
              text: `Top ${Math.min(10, dischargers.length)} Largest Water Dischargers`
            }
          }
        }
      });
    }
  }

  getCategoryColor(category: string): string {
    switch (category?.toLowerCase()) {
      case 'very_high':
        return 'warn';
      case 'high':
        return 'warn';
      case 'medium':
        return 'accent';
      case 'low':
        return 'primary';
      case 'minimal':
        return 'basic';
      default:
        return 'basic';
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
      this.pdfReportService.generateLargestDischargeReport(this.reportData);
    } else {
      console.error('No report data available for PDF generation');
    }
  }

  downloadCSV() {
    // if (this.reportData) {
    //   this.csvExportService.generateLargestDischargeCSV(this.reportData);
    // } else {
    //   console.error('No report data available for CSV export');
    // }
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
