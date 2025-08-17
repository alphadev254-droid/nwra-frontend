import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ApiService } from '../../../shared/services/api.service';
import {MatTooltip} from '@angular/material/tooltip';

interface PaymentTransaction {
  id: string;
  orderId: string;
  orderNumber: string;
  amount: number;
  currency: string;
  paymentType: string;
  paymentStatus: string;
  bomaPayStatus: string;
  formUrl: string;
  transactionReference: string;
  initiatedDate: string;
  completedDate: string;
  errorMessage: string;
  errorCode: string;
  webhookReceived: boolean;
  returnUrlVisited: boolean;
  notes: string;
}

interface PaymentHistoryResponse {
  success: boolean;
  paymentHistory: PaymentTransaction[];
  totalTransactions: number;
  successfulPayments: number;
  message?: string;
}

@Component({
  selector: 'app-payment-history-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatCardModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    MatTooltip
  ],
  template: `
    <div class="payment-history-dialog">
      <div mat-dialog-title class="dialog-header">
        <h2>Payment History</h2>
        <p class="dialog-subtitle">Application ID: {{ data.applicationId }}</p>
      </div>

      <div mat-dialog-content class="dialog-content">
        <!-- Loading State -->
        <div *ngIf="loading" class="loading-container">
          <mat-spinner diameter="40"></mat-spinner>
          <p>Loading payment history...</p>
        </div>

        <!-- Error State -->
        <div *ngIf="error && !loading" class="error-container">
          <mat-icon color="warn">error</mat-icon>
          <p>{{ error }}</p>
        </div>

        <!-- Success State -->
        <div *ngIf="!loading && !error && paymentHistory">

          <!-- Summary Cards -->
          <div class="summary-cards">
            <mat-card class="summary-card">
              <mat-card-content>
                <div class="summary-content">
                  <mat-icon>payment</mat-icon>
                  <div>
                    <h3>{{ paymentHistory.totalTransactions }}</h3>
                    <p>Total Attempts</p>
                  </div>
                </div>
              </mat-card-content>
            </mat-card>

            <mat-card class="summary-card success">
              <mat-card-content>
                <div class="summary-content">
                  <mat-icon>check_circle</mat-icon>
                  <div>
                    <h3>{{ paymentHistory.successfulPayments }}</h3>
                    <p>Successful</p>
                  </div>
                </div>
              </mat-card-content>
            </mat-card>

            <mat-card class="summary-card failed">
              <mat-card-content>
                <div class="summary-content">
                  <mat-icon>error</mat-icon>
                  <div>
                    <h3>{{ paymentHistory.totalTransactions - paymentHistory.successfulPayments }}</h3>
                    <p>Failed/Pending</p>
                  </div>
                </div>
              </mat-card-content>
            </mat-card>
          </div>

          <!-- Transactions Table -->
          <div class="transactions-table" *ngIf="paymentHistory.paymentHistory.length > 0">
            <h3>Payment Transactions</h3>

            <table mat-table [dataSource]="paymentHistory.paymentHistory" class="payment-table">

              <!-- Date Column -->
              <ng-container matColumnDef="date">
                <th mat-header-cell *matHeaderCellDef>Date</th>
                <td mat-cell *matCellDef="let transaction">
                  {{ formatDate(transaction.initiatedDate) }}
                </td>
              </ng-container>

              <!-- Order Number Column -->
              <ng-container matColumnDef="orderNumber">
                <th mat-header-cell *matHeaderCellDef>Order #</th>
                <td mat-cell *matCellDef="let transaction">
                  <span class="order-number">{{ transaction.orderNumber }}</span>
                </td>
              </ng-container>

              <!-- Amount Column -->
              <ng-container matColumnDef="amount">
                <th mat-header-cell *matHeaderCellDef>Amount</th>
                <td mat-cell *matCellDef="let transaction">
                  {{ formatCurrency(transaction.amount, transaction.currency) }}
                </td>
              </ng-container>

              <!-- Type Column -->
              <ng-container matColumnDef="type">
                <th mat-header-cell *matHeaderCellDef>Type</th>
                <td mat-cell *matCellDef="let transaction">
                  <mat-chip-listbox>
                    <mat-chip [class]="getPaymentTypeClass(transaction.paymentType)">
                      {{ formatPaymentType(transaction.paymentType) }}
                    </mat-chip>
                  </mat-chip-listbox>
                </td>
              </ng-container>

              <!-- Status Column -->
              <ng-container matColumnDef="status">
                <th mat-header-cell *matHeaderCellDef>Status</th>
                <td mat-cell *matCellDef="let transaction">
                  <mat-chip-listbox>
                    <mat-chip [class]="getStatusClass(transaction.paymentStatus)">
                      {{ transaction.paymentStatus }}
                    </mat-chip>
                  </mat-chip-listbox>
                </td>
              </ng-container>

              <!-- Error Column -->
              <ng-container matColumnDef="error">
                <th mat-header-cell *matHeaderCellDef>Details</th>
                <td mat-cell *matCellDef="let transaction">
                  <div *ngIf="transaction.errorMessage" class="error-details">
                    <mat-icon class="error-icon" matTooltip="{{ transaction.errorMessage }}">warning</mat-icon>
                  </div>
                  <div *ngIf="transaction.paymentStatus === 'COMPLETED'" class="success-details">
                    <mat-icon class="success-icon" matTooltip="Payment completed successfully">check_circle</mat-icon>
                  </div>
                </td>
              </ng-container>

              <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
              <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
            </table>
          </div>

          <!-- Empty State -->
          <div *ngIf="paymentHistory.paymentHistory.length === 0" class="empty-state">
            <mat-icon>payment</mat-icon>
            <h3>No Payment History</h3>
            <p>No payment attempts have been made for this application yet.</p>
          </div>

        </div>
      </div>

      <div mat-dialog-actions class="dialog-actions">
        <button mat-button (click)="close()">Close</button>
      </div>
    </div>
  `,
  styles: [`
    .payment-history-dialog {
      min-width: 800px;
      max-width: 95vw;
    }

    .dialog-header {
      padding: 0 0 16px 0;
      border-bottom: 1px solid #e0e0e0;
    }

    .dialog-header h2 {
      margin: 0 0 4px 0;
      font-size: 24px;
      font-weight: 600;
    }

    .dialog-subtitle {
      margin: 0;
      color: #666;
      font-size: 14px;
    }

    .dialog-content {
      padding: 20px 0;
      max-height: 600px;
      overflow-y: auto;
    }

    .loading-container, .error-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 40px;
      text-align: center;
    }

    .error-container mat-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      margin-bottom: 16px;
    }

    .summary-cards {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 16px;
      margin-bottom: 24px;
    }

    .summary-card {
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }

    .summary-card.success {
      border-left: 4px solid #4caf50;
    }

    .summary-card.failed {
      border-left: 4px solid #f44336;
    }

    .summary-content {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .summary-content mat-icon {
      font-size: 32px;
      width: 32px;
      height: 32px;
      color: #666;
    }

    .summary-card.success .summary-content mat-icon {
      color: #4caf50;
    }

    .summary-card.failed .summary-content mat-icon {
      color: #f44336;
    }

    .summary-content h3 {
      margin: 0;
      font-size: 24px;
      font-weight: 600;
    }

    .summary-content p {
      margin: 0;
      color: #666;
      font-size: 14px;
    }

    .transactions-table {
      margin-top: 24px;
    }

    .transactions-table h3 {
      margin: 0 0 16px 0;
      font-size: 18px;
      font-weight: 600;
    }

    .payment-table {
      width: 100%;
      margin-top: 16px;
    }

    .order-number {
      font-family: monospace;
      font-size: 12px;
      background: #f5f5f5;
      padding: 2px 6px;
      border-radius: 4px;
    }

    .mat-chip.status-completed {
      background: #e8f5e8 !important;
      color: #2e7d32 !important;
    }

    .mat-chip.status-failed {
      background: #ffebee !important;
      color: #c62828 !important;
    }

    .mat-chip.status-registered {
      background: #e3f2fd !important;
      color: #1565c0 !important;
    }

    .mat-chip.status-processing {
      background: #fff3e0 !important;
      color: #ef6c00 !important;
    }

    .mat-chip.type-application {
      background: #f3e5f5 !important;
      color: #7b1fa2 !important;
    }

    .mat-chip.type-license {
      background: #e8f5e8 !important;
      color: #388e3c !important;
    }

    .error-details, .success-details {
      display: flex;
      align-items: center;
    }

    .error-icon {
      color: #ff9800;
      font-size: 20px;
      width: 20px;
      height: 20px;
    }

    .success-icon {
      color: #4caf50;
      font-size: 20px;
      width: 20px;
      height: 20px;
    }

    .empty-state {
      text-align: center;
      padding: 40px;
    }

    .empty-state mat-icon {
      font-size: 64px;
      width: 64px;
      height: 64px;
      color: #ccc;
      margin-bottom: 16px;
    }

    .empty-state h3 {
      margin: 0 0 8px 0;
      color: #666;
    }

    .empty-state p {
      margin: 0;
      color: #999;
    }

    .dialog-actions {
      padding: 16px 0 0 0;
      border-top: 1px solid #e0e0e0;
      justify-content: flex-end;
    }

    @media (max-width: 600px) {
      .payment-history-dialog {
        min-width: 95vw;
      }

      .summary-cards {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class PaymentHistoryDialogComponent implements OnInit {
  loading = true;
  error = '';
  paymentHistory: PaymentHistoryResponse | null = null;

  displayedColumns: string[] = ['date', 'orderNumber', 'amount', 'type', 'status', 'error'];

  constructor(
    public dialogRef: MatDialogRef<PaymentHistoryDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { applicationId: string },
    private apiService: ApiService
  ) {}

  async ngOnInit() {
    await this.loadPaymentHistory();
  }

  async loadPaymentHistory() {
    try {
      this.loading = true;
      this.error = '';

      const response = await this.apiService.get(`/payments/boma-pay/history/${this.data.applicationId}`) as PaymentHistoryResponse;

      if (response.success) {
        this.paymentHistory = response;
      } else {
        this.error = response.message || 'Failed to load payment history';
      }

    } catch (error: any) {
      console.error('Error loading payment history:', error);
      this.error = 'Failed to load payment history. Please try again.';
    } finally {
      this.loading = false;
    }
  }

  formatDate(dateString: string): string {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  formatCurrency(amount: number, currency: string): string {
    if (!amount) return 'N/A';

    if (currency === '978') { // EUR for sandbox
      return `EUR ${new Intl.NumberFormat('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }).format(amount)}`;
    } else if (currency === '454') { // MWK for production
      return `MWK ${new Intl.NumberFormat('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }).format(amount)}`;
    }

    return `${currency} ${amount}`;
  }

  formatPaymentType(type: string): string {
    switch (type) {
      case 'APPLICATION_FEE': return 'Application Fee';
      case 'LICENSE_FEE': return 'License Fee';
      default: return type;
    }
  }

  getPaymentTypeClass(type: string): string {
    switch (type) {
      case 'APPLICATION_FEE': return 'type-application';
      case 'LICENSE_FEE': return 'type-license';
      default: return '';
    }
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'COMPLETED': return 'status-completed';
      case 'FAILED':
      case 'DECLINED':
      case 'REVERSED': return 'status-failed';
      case 'REGISTERED': return 'status-registered';
      case 'PROCESSING': return 'status-processing';
      default: return '';
    }
  }

  close() {
    this.dialogRef.close();
  }
}
