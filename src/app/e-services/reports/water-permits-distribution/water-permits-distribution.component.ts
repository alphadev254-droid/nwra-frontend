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
import {DistributionGraphComponent} from './distribution-graph-component/distribution-graph-component';
import {StatComponent} from './stat-component/stat-component';

Chart.register(...registerables);

@Component({
  selector: 'app-water-permits-distribution',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatTableModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    MatMenuModule,
    DistributionGraphComponent,
    StatComponent
  ],
  templateUrl: './water-permits-distribution.component.html',
  styleUrls: ['./water-permits-distribution.component.scss']
})
export class WaterPermitsDistributionComponent implements OnInit, OnDestroy {
  loading = false;
  reportData: any = null;
  error: string = '';
  chart: any;

  protected hDLoading : boolean = true;
  protected hDData:any = [];
  private cacheKey = 'high-distribution-areas';
  private cacheSubscription: Subscription;
  private refreshTimer: any;
  private lastFetchTime: number = 0;
  private readonly REFRESH_INTERVAL = 3 * 60 * 60 * 1000; // 3 hours

  displayedColumns: string[] = ['areaName', 'approvedLicenses', 'percentageOfTotal', 'unitsCount', 'distributionStatus'];

  constructor(private apiService: ApiService, private pdfReportService: PdfReportService, private csvExportService: CsvExportService, private cacheService: CacheStorageService) {}

  ngOnInit() {
    this.loadReport();
    this.setupCacheSubscription();
    this.loadHDistribution();
  }

  async loadReport() {
    // this.loading = true;
    // this.error = '';

    try {
      this.reportData = await this.apiService.get('/reports/water-allocation/permits-distribution');
      // console.log('Water Permits Distribution Report:', this.reportData);
      //
      // setTimeout(() => {
      //   this.createChart();
      // }, 100);
    } catch (error) {
      console.error('Error loading water permits distribution report:', error);
      // this.error = 'Failed to load water permits distribution report';
    } finally {
      this.loading = false;
    }
  }

  createChart() {
    const ctx = document.getElementById('permitsDistributionChart') as HTMLCanvasElement;
    if (ctx && this.reportData?.waterResourceAreas) {
      const areas = this.reportData.waterResourceAreas.slice(0, 10); // Top 10 areas

      this.chart = new Chart(ctx, {
        type: 'bar',
        data: {
          labels: areas.map((area: any) => area.areaName),
          datasets: [{
            label: 'Approved Licenses',
            data: areas.map((area: any) => area.approvedLicenses),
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
                text: 'Number of Approved Licenses'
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
              text: 'Approved Licenses Distribution by Resource Area'
            }
          }
        }
      });
    }
  }



  refreshReport() {
    this.loadReport();
  }

  downloadPDF() {
    if (this.reportData) {
      this.pdfReportService.generateWaterPermitsDistributionReport(this.reportData);
    } else {
      console.error('No report data available for PDF generation');
    }
  }

  downloadCSV() {
    if (this.reportData) {
      this.csvExportService.generateWaterPermitsDistributionCSV(this.reportData);
    } else {
      console.error('No report data available for CSV generation');
    }
  }

  ngOnDestroy() {
    if (this.chart) {
      this.chart.destroy();
    }
    if (this.cacheSubscription) {
      this.cacheSubscription.unsubscribe();
    }
    if (this.refreshTimer) {
      clearInterval(this.refreshTimer);
    }
  }

  private setupCacheSubscription() {
    this.cacheSubscription = this.cacheService.subscribeToKey<any[]>(this.cacheKey, 'water-permits-distribution').subscribe(event => {
      if (event.action === 'SET' || event.action === 'UPDATE') {
        this.hDData = event.data!;
      }
    });
  }

  private async loadHDistribution() {
    const cachedData = this.cacheService.get<any[]>(this.cacheKey);
    const now = Date.now();

    if (cachedData) {
      this.hDData = cachedData;
      this.hDLoading = false;
    }

    // Only fetch fresh data if cache is empty or we haven't fetched recently
    const shouldFetch = !cachedData || (now - this.lastFetchTime) > this.REFRESH_INTERVAL;

    if (shouldFetch) {
      try {
        const newData = await this.apiService.get<any[]>("/e-reports/high-distribution-areas");
        this.cacheService.set(this.cacheKey, newData, 200); // Cache for 200 minutes
        this.lastFetchTime = now;

        if (!cachedData) {
          this.hDData = newData;
          this.hDLoading = false;
        }

        // Set up auto-refresh timer
        this.setupAutoRefresh();
      } catch (error) {
        console.error('Error loading high distribution areas:', error);
        if (!cachedData) {
          this.hDLoading = false;
        }
      }
    } else {
      // Set up auto-refresh timer even if we didn't fetch
      this.setupAutoRefresh();
    }
  }

  private setupAutoRefresh() {
    // Clear existing timer
    if (this.refreshTimer) {
      clearInterval(this.refreshTimer);
    }

    // Set up new timer for 3-hour refresh
    this.refreshTimer = setInterval(async () => {
      try {
        const newData = await this.apiService.get<any[]>("/e-reports/high-distribution-areas");
        this.cacheService.set(this.cacheKey, newData, 200);
        this.lastFetchTime = Date.now();
        console.log('Auto-refreshed high distribution areas');
      } catch (error) {
        console.error('Error during auto-refresh:', error);
      }
    }, this.REFRESH_INTERVAL);
  }
}
