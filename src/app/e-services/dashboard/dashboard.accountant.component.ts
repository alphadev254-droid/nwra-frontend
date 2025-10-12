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
  selector: 'app-dashboard-accountant',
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
      <div class="dashboard-header flex items-center">
        <mat-icon>account_balance</mat-icon>
        <p class="welcome-text">Welcome, {{ currentUser?.firstName || currentUser?.username || 'Accountant' }}!</p>
      </div>

      <!-- Loading State -->
      <div *ngIf="loading" class="loading-container flex justify-center items-center py-8">
        <mat-spinner diameter="50"></mat-spinner>
        <span class="ml-4">Loading financial data...</span>
      </div>

      <!-- Key Metrics Cards -->
      <div *ngIf="!loading" class="metrics-grid grid gap-1 md:grid-cols-5">
        <mat-card class="metric-card info">
          <mat-card-content>
            <div class="metric-content">
              <div class="metric-icon">
                <mat-icon>assignment</mat-icon>
              </div>
              <div class="metric-details">
                <h2>{{ totalApplicationsWorkedOn | number }}</h2>
                <p>Applications Handled</p>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="metric-card primary">
          <mat-card-content>
            <div class="metric-content">
              <div class="metric-icon">
                <mat-icon>attach_money</mat-icon>
              </div>
              <div class="metric-details">
                <h2>{{ formatCurrency(monthlyRevenue) }}</h2>
                <p>Monthly Revenue</p>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="metric-card warning">
          <mat-card-content>
            <div class="metric-content">
              <div class="metric-icon">
                <mat-icon>payment</mat-icon>
              </div>
              <div class="metric-details">
                <h2>{{ formatCurrency(pendingPayments) }}</h2>
                <p>Pending Payments ({{ pendingPaymentsCount }})</p>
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
                <h2>{{ verifiedPayments }}</h2>
                <p>Processed Payments</p>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="metric-card accent">
          <mat-card-content>
            <div class="metric-content">
              <div class="metric-icon">
                <mat-icon>money_off</mat-icon>
              </div>
              <div class="metric-details">
                <h2>{{ formatCurrency(pendingPayments) }}</h2>
                <p>Outstanding Debt</p>
              </div>
            </div>
          </mat-card-content>
        </mat-card>
      </div>

      <!-- Charts Section -->
      <div class="charts-section">
        <div class="charts-grid">
          <mat-card class="chart-card">
            <mat-card-header>
              <mat-card-title>Payment Method Distribution</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <div class="chart-container">
                <canvas id="paymentMethodChart"></canvas>
              </div>
            </mat-card-content>
          </mat-card>

          <mat-card class="chart-card">
            <mat-card-header>
              <mat-card-title>Payment Method Amounts</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <div class="chart-container">
                <canvas id="paymentAmountChart"></canvas>
              </div>
            </mat-card-content>
          </mat-card>
        </div>
      </div>

      <!-- Content Tabs -->
      <mat-tab-group class="dashboard-tabs">
        <mat-tab label="Quick Actions">
          <div class="tab-content">
            <div class="quick-actions-grid">
              <mat-card class="action-card" (click)="navigateToApplications()">
                <mat-card-content>
                  <mat-icon>payment</mat-icon>
                  <h3>Payment Verification</h3>
                  <p>Verify and process pending payments</p>
                </mat-card-content>
              </mat-card>

              <mat-card class="action-card" (click)="navigateToFinancialReports()">
                <mat-card-content>
                  <mat-icon>assessment</mat-icon>
                  <h3>Financial Year and Report Management</h3>
                  <p>Generate revenue and payment reports</p>
                </mat-card-content>
              </mat-card>
            </div>
          </div>
        </mat-tab>

        <mat-tab label="Recent Payments">
          <div class="tab-content">
            <mat-card>
              <mat-card-header>
                <mat-card-title>Recent Payments</mat-card-title>
                <mat-card-subtitle>Latest payment transactions</mat-card-subtitle>
              </mat-card-header>
              <mat-card-content>
                <div *ngIf="recentPayments.length > 0; else noPayments" class="table-container">
                  <table mat-table [dataSource]="recentPayments" class="applications-table">
                    <ng-container matColumnDef="number">
                      <th mat-header-cell *matHeaderCellDef>#</th>
                      <td mat-cell *matCellDef="let payment; let i = index">{{ i + 1 }}</td>
                    </ng-container>

                    <ng-container matColumnDef="date">
                      <th mat-header-cell *matHeaderCellDef>Date</th>
                      <td mat-cell *matCellDef="let payment">{{ formatDate(payment[1]) }}</td>
                    </ng-container>

                    <ng-container matColumnDef="amount">
                      <th mat-header-cell *matHeaderCellDef>Amount</th>
                      <td mat-cell *matCellDef="let payment">{{ formatCurrency(payment[2]) }}</td>
                    </ng-container>

                    <ng-container matColumnDef="status">
                      <th mat-header-cell *matHeaderCellDef>Status</th>
                      <td mat-cell *matCellDef="let payment">
                        <mat-chip [color]="getStatusColor(payment[3])" selected>{{ payment[3] }}</mat-chip>
                      </td>
                    </ng-container>

                    <ng-container matColumnDef="method">
                      <th mat-header-cell *matHeaderCellDef>Payment Method</th>
                      <td mat-cell *matCellDef="let payment">{{ formatPaymentMethod(payment[4]) }}</td>
                    </ng-container>

                    <tr mat-header-row *matHeaderRowDef="['number', 'date', 'amount', 'status', 'method']"></tr>
                    <tr mat-row *matRowDef="let row; columns: ['number', 'date', 'amount', 'status', 'method']"></tr>
                  </table>
                </div>

                <ng-template #noPayments>
                  <div class="empty-state text-center py-8">
                    <mat-icon class="empty-icon text-6xl text-gray-400">payment</mat-icon>
                    <h3 class="text-lg font-medium mt-2">No Recent Payments</h3>
                    <p class="text-gray-600 mt-1">No payment transactions found.</p>
                  </div>
                </ng-template>
              </mat-card-content>
            </mat-card>
          </div>
        </mat-tab>
      </mat-tab-group>
    </div>
  `,
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardAccountantComponent implements OnInit {
  currentUser: any;
  loading = true;

  totalApplicationsWorkedOn: number = 0;
  monthlyRevenue: number = 0;
  pendingPayments: number = 0;
  pendingPaymentsCount: number = 0;
  verifiedPayments: number = 0;
  pendingInvoicesCount: number = 0;
  pendingVerificationCount: number = 0;
  totalPayments: number = 0;
  invoicesGenerated: number = 0;
  recentPayments: any[] = [];
  paymentMethodDistribution: any = {};
  paymentMethodAmounts: any = {};
  charts: any = {};

  constructor(
    private authService: AuthService,
    private dashboardService: DashboardService,
    private router: Router
  ) {}

  async ngOnInit() {
    this.currentUser = this.authService.getCurrentUser();
    await this.loadFinancialData();
  }

  async loadFinancialData() {
    try {
      this.loading = true;

      this.dashboardService.getRoleDashboardData().subscribe({
        next: (response) => {
          console.log('Dashboard API response:', response);
          if (response.username) {
            this.currentUser = { ...this.currentUser, username: response.username };
          }
          this.processAccountantData(response.data);
          this.loading = false;

          setTimeout(() => {
            this.createCharts();
          }, 100);
        },
        error: (error) => {
          console.error('Error loading dashboard data:', error);
          this.loading = false;
        }
      });

    } catch (error) {
      console.error('Error loading financial data:', error);
      this.loading = false;
    }
  }

  processAccountantData(data: any) {
    console.log('Processing accountant data:', data);

    if (data) {
      this.totalApplicationsWorkedOn = data.totalApplicationsWorkedOn || 0;
      this.monthlyRevenue = data.monthlyRevenue || 0;
      this.pendingPayments = data.pendingPayments || 0;
      this.pendingPaymentsCount = data.pendingPaymentsCount || 0;
      this.verifiedPayments = data.verifiedPayments || 0;
      this.invoicesGenerated = data.invoicesGenerated || 0;
      this.pendingInvoicesCount = data.pendingInvoicesCount || 0;
      this.pendingVerificationCount = data.pendingVerificationCount || 0;
      this.totalPayments = data.totalPayments || 0;
      this.recentPayments = data.recentPayments || [];
      this.paymentMethodAmounts = data.paymentMethodAmounts || {};
      this.paymentMethodDistribution = data.paymentMethodDistribution || {};
    }
  }

  formatCurrency(amount: number): string {
    return `MWK ${new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount)}`;
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  formatPaymentMethod(method: string): string {
    const methodMap: { [key: string]: string } = {
      'cash_deposit': 'Cash Deposit',
      'mobile_money': 'Mobile Money',
      'cheque': 'Cheque',
      'INVOICE_GENERATED': 'Invoice Generated',
      'other': 'Other'
    };
    return methodMap[method] || method;
  }

  getStatusColor(status: string): string {
    switch (status.toLowerCase()) {
      case 'paid': return 'primary';
      case 'pending': return 'warn';
      case 'awaiting_approval': return 'accent';
      default: return 'primary';
    }
  }

  createCharts() {
    this.createPaymentMethodChart();
    this.createPaymentAmountChart();
  }

  createPaymentMethodChart() {
    const ctx = document.getElementById('paymentMethodChart') as HTMLCanvasElement;
    if (!ctx) return;

    const labels = Object.keys(this.paymentMethodDistribution);
    const data = Object.values(this.paymentMethodDistribution);

    if (labels.length === 0 || data.length === 0) {
      console.log('No payment method distribution data available for chart');
      return;
    }

    this.charts.method = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: labels.map(label => this.formatPaymentMethod(label)),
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

  createPaymentAmountChart() {
    const ctx = document.getElementById('paymentAmountChart') as HTMLCanvasElement;
    if (!ctx) return;

    const labels = Object.keys(this.paymentMethodAmounts);
    const data = Object.values(this.paymentMethodAmounts);

    if (labels.length === 0 || data.length === 0) {
      console.log('No payment method amounts data available for chart');
      return;
    }

    this.charts.amount = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: labels.map(label => this.formatPaymentMethod(label)),
        datasets: [{
          label: 'Amount (MWK)',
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
            display: false
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              callback: function(value) {
                return 'MWK ' + new Intl.NumberFormat().format(value as number);
              }
            }
          }
        }
      }
    });
  }

  navigateToApplications() {
    this.router.navigate(['/e-services/applications']);
  }

  navigateToFinancialReports() {
    this.router.navigate(['/e-services/accountant/financial-reports']);
  }

  ngOnDestroy() {
    Object.values(this.charts).forEach((chart: any) => {
      if (chart) chart.destroy();
    });
  }
}
