import {AfterViewInit, Component, ElementRef, OnInit, ViewChild} from '@angular/core';
import {COMMON_MODULES} from '../../../../custom-material/custom-material.module';
import {Chart} from 'chart.js';
import {ApiService} from '../../../../shared/services/api.service';

@Component({
  selector: 'app-distribution-graph-component',
  imports: [
    COMMON_MODULES
  ],
  templateUrl: './distribution-graph-component.html',
  styleUrl: './distribution-graph-component.scss',
  host: {
    class: 'w-full'
  }

})
export class DistributionGraphComponent implements OnInit {
  chart!: Chart;
  isLoading = true;
  @ViewChild('permitsDistributionChart') myCanvas!: ElementRef<HTMLCanvasElement>;
  chartData: any[] = [];
  displayedColumns: string[] = ['areaName', 'approvedLicenses', 'percentageOfTotal', 'unitsCount', 'distributionStatus'];

  constructor(
    private apiService: ApiService
  ) {
  }

  ngOnInit() {
    this.fetchData();
  }

  createChart() {
    if (!this.myCanvas) return;
    const ctx = this.myCanvas.nativeElement.getContext('2d');
    if (!ctx) return;

    // Sort data by approvedLicenses (highest to lowest)
    const sortedData = [...this.chartData].sort((a, b) => b.approvedLicenses - a.approvedLicenses);

    new Chart(ctx, {
      type: 'bar',
      data: {
        labels: sortedData.map(item => item.areaName),
        datasets: [{
          label: 'Approved Licenses',
          data: sortedData.map(item => item.approvedLicenses),
          backgroundColor: sortedData.map(item => this.getChatStatusColor(item.distributionStatus)),
          borderWidth: 1
        }]
      },
      options: {
        responsive: true,
        plugins: {
          title: {
            display: true,
            text: 'Top Water Resource Areas by Number of Approved Licenses'
          },
          legend: {display: false},
          tooltip: {
            callbacks: {
              title: (context) => sortedData[context[0].dataIndex].areaName,
              afterLabel: (context) => {
                const item = sortedData[context.dataIndex];
                return `${item.percentageOfTotal}%`;
              },
              footer: (context) => {
                const item = sortedData[context[0].dataIndex];
                return `Units Count: ${item.unitsCount}`;
              }
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            title: {
              display: true,
              text: 'Approved Licenses'
            }
          },
          x: {
            title: {
              display: true,
              text: 'Area Name'
            }
          }
        }
      }
    });
  }

  private getChatStatusColor(status: string): string {
    switch (status) {
      case 'VERY_HIGH':
        return '#d32f2f'; // deep red
      case 'HIGH':
        return '#ff9800'; // orange
      case 'MEDIUM':
        return '#ffeb3b'; // yellow
      case 'LOW':
        return '#8bc34a'; // light green
      default:
        return '#9e9e9e'; // gray
    }
  }

  private async fetchData() {
    this.chartData = await this.apiService.get<any>("/e-reports/water-resource-areas");
    console.log(this.chartData)
    this.isLoading = false;
    setTimeout(() => {
      this.createChart();
    });
  }

  getStatusColor(status: string): string {
    switch (status?.toLowerCase()) {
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
}
