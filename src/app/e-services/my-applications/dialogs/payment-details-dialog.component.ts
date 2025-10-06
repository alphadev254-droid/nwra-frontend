import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

export interface PaymentDetailsData {
  application: any;
  applicationFee: {
    amount: number;
    status: string;
    description: string;
  };
  licenseFee: {
    amount: number;
    status: string;
    description: string;
  };
  totalAmount: number;
}

@Component({
  selector: 'app-payment-details-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule],
  template: `
    <div class="payment-details-dialog">
      <div class="payment-dialog-header">
        <div class="header-info">
          <mat-icon class="payment-header-icon">payment</mat-icon>
          <div class="header-title">
            <h2>Payment Details</h2>
            <p class="header-subtitle">Application: {{ data.application.licenseType || 'Water Permit' }}</p>
          </div>
        </div>
        <button mat-icon-button (click)="close()" class="close-button">
          <mat-icon>close</mat-icon>
        </button>
      </div>
      
      <mat-dialog-content class="payment-dialog-content">
        <!-- Application Fee Section -->
        <div class="fee-section">
          <div class="fee-header">
            <div class="fee-info">
              <mat-icon class="fee-icon">description</mat-icon>
              <div>
                <h3>Application Fee</h3>
                <p class="fee-description">{{ data.applicationFee.description }}</p>
              </div>
            </div>
            <div class="fee-amount">
              {{ formatCurrency(data.applicationFee.amount) }}
            </div>
          </div>
          <div class="fee-status">
            <div class="status-chip application-fee" 
                 [style.background-color]="getStatusColor(data.applicationFee.status)">
              <mat-icon class="status-chip-icon">{{ getStatusIcon(data.applicationFee.status) }}</mat-icon>
              <span>{{ getStatusText(data.applicationFee.status) }}</span>
            </div>
          </div>
        </div>

        <!-- License Fee Section -->
        <div class="fee-section">
          <div class="fee-header">
            <div class="fee-info">
              <mat-icon class="fee-icon">badge</mat-icon>
              <div>
                <h3>License Fee</h3>
                <p class="fee-description">{{ data.licenseFee.description }}</p>
              </div>
            </div>
            <div class="fee-amount" [ngClass]="{'fee-not-set': data.licenseFee.amount == null}">
              {{ formatLicenseFee(data.licenseFee.amount) }}
            </div>
          </div>
          <div class="fee-status">
            <div class="status-chip license-fee" 
                 [style.background-color]="getStatusColor(data.licenseFee.status)">
              <mat-icon class="status-chip-icon">{{ getStatusIcon(data.licenseFee.status) }}</mat-icon>
              <span>{{ getStatusText(data.licenseFee.status) }}</span>
            </div>
          </div>
        </div>

        <!-- Total Section -->
        <div class="total-section">
          <div class="total-row">
            <span class="total-label">Total Amount</span>
            <span class="total-amount">{{ formatCurrency(data.totalAmount) }}</span>
          </div>
        </div>

        <!-- Payment Instructions -->
        <div class="payment-instructions" *ngIf="hasUnpaidFees()">
          <h4><mat-icon>info</mat-icon> Payment Instructions</h4>
          <ul>
            <li *ngIf="data.applicationFee.status === 'PENDING'">
              Complete the application fee payment to proceed with your application review.
            </li>
            <li *ngIf="data.licenseFee.status === 'PENDING'">
              License fee payment is due after application approval.
            </li>
            <li>Use the secure payment options provided in the actions menu.</li>
            <li>Keep your payment receipts for records and upload them if required.</li>
          </ul>
        </div>
      </mat-dialog-content>
      
      <mat-dialog-actions class="payment-dialog-actions">
        <button mat-button (click)="close()">Close</button>
        <button mat-raised-button color="primary" (click)="makePayment()" 
                *ngIf="hasUnpaidFees()">
          <mat-icon>payment</mat-icon>
          Make Payment
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .payment-details-dialog {
      width: 100%;
      max-width: 600px;
    }

    .payment-dialog-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 1.5rem;
      border-bottom: 1px solid #e5e7eb;
      background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%);
    }

    .header-info {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .payment-header-icon {
      font-size: 32px !important;
      width: 32px !important;
      height: 32px !important;
      color: #0369a1 !important;
    }

    .header-title h2 {
      margin: 0;
      font-size: 1.25rem;
      font-weight: 600;
      color: #1f2937;
    }

    .header-subtitle {
      margin: 0.25rem 0 0 0;
      font-size: 0.875rem;
      color: #6b7280;
    }

    .close-button {
      color: #6b7280;
    }

    .payment-dialog-content {
      padding: 1.5rem;
      max-height: 500px;
    }

    .fee-section {
      background: #f9fafb;
      border: 1px solid #e5e7eb;
      border-radius: 12px;
      padding: 1rem;
      margin-bottom: 1rem;
    }

    .fee-section:last-of-type {
      margin-bottom: 1.5rem;
    }

    .fee-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 0.75rem;
    }

    .fee-info {
      display: flex;
      align-items: flex-start;
      gap: 0.75rem;
      flex: 1;
    }

    .fee-icon {
      color: #6b7280 !important;
      font-size: 20px !important;
      width: 20px !important;
      height: 20px !important;
      margin-top: 0.125rem;
    }

    .fee-info h3 {
      margin: 0;
      font-size: 1rem;
      font-weight: 600;
      color: #1f2937;
    }

    .fee-description {
      margin: 0.25rem 0 0 0;
      font-size: 0.875rem;
      color: #6b7280;
      line-height: 1.4;
    }

    .fee-amount {
      font-size: 1.125rem;
      font-weight: 700;
      color: #059669;
      font-family: 'Courier New', monospace;
    }

    .fee-amount.fee-not-set {
      color: #6b7280;
      font-style: italic;
      font-family: inherit;
    }

    .fee-status {
      display: flex;
      justify-content: flex-end;
    }

    .status-chip {
      display: inline-flex;
      align-items: center;
      gap: 0.375rem;
      padding: 0.375rem 0.75rem;
      border-radius: 12px;
      font-size: 0.75rem;
      font-weight: 600;
      color: white;
      text-transform: uppercase;
      letter-spacing: 0.025em;
    }

    .status-chip-icon {
      font-size: 14px !important;
      width: 14px !important;
      height: 14px !important;
      color: white !important;
    }

    .total-section {
      background: #1f2937;
      color: white;
      padding: 1rem;
      border-radius: 12px;
      margin-bottom: 1.5rem;
    }

    .total-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .total-label {
      font-size: 1rem;
      font-weight: 600;
    }

    .total-amount {
      font-size: 1.25rem;
      font-weight: 700;
      font-family: 'Courier New', monospace;
    }

    .payment-instructions {
      background: #fef3c7;
      border: 1px solid #f59e0b;
      border-radius: 8px;
      padding: 1rem;
      margin-bottom: 1rem;
    }

    .payment-instructions h4 {
      margin: 0 0 0.75rem 0;
      font-size: 0.9rem;
      font-weight: 600;
      color: #92400e;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .payment-instructions h4 mat-icon {
      font-size: 16px !important;
      width: 16px !important;
      height: 16px !important;
      color: #f59e0b !important;
    }

    .payment-instructions ul {
      margin: 0;
      padding-left: 1.25rem;
    }

    .payment-instructions li {
      margin-bottom: 0.5rem;
      color: #92400e;
      font-size: 0.875rem;
      line-height: 1.5;
    }

    .payment-instructions li:last-child {
      margin-bottom: 0;
    }

    .payment-dialog-actions {
      padding: 1rem 1.5rem;
      border-top: 1px solid #e5e7eb;
      background: #f9fafb;
      justify-content: flex-end;
      gap: 0.5rem;
    }

    @media (max-width: 600px) {
      .payment-details-dialog {
        max-width: 95vw;
      }
      
      .fee-header {
        flex-direction: column;
        gap: 0.75rem;
      }
      
      .fee-status {
        justify-content: flex-start;
      }
    }
  `]
})
export class PaymentDetailsDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<PaymentDetailsDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: PaymentDetailsData
  ) {}

  close(): void {
    this.dialogRef.close();
  }

  makePayment(): void {
    this.dialogRef.close({ action: 'payment', application: this.data.application });
  }

  formatCurrency(amount: number): string {
    if (!amount) return 'MWK 0.00';
    return `MWK ${new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount)}`;
  }

  formatLicenseFee(amount: number | null): string {
    if (amount == null || amount === undefined) {
      return 'Not yet set';
    }
    if (amount === 0) {
      return 'Not yet set';
    }
    return `MWK ${new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount)}`;
  }

  getStatusColor(status: string): string {
    switch (status?.toLowerCase()) {
      case 'paid':
      case 'completed':
        return '#10b981';
      case 'pending':
        return '#f59e0b';
      case 'failed':
      case 'rejected':
        return '#ef4444';
      case 'not_required':
        return '#6b7280';
      default:
        return '#6b7280';
    }
  }

  getStatusIcon(status: string): string {
    switch (status?.toLowerCase()) {
      case 'paid':
      case 'completed':
        return 'check_circle';
      case 'pending':
        return 'schedule';
      case 'failed':
      case 'rejected':
        return 'error';
      case 'not_required':
        return 'remove_circle';
      default:
        return 'help';
    }
  }

  getStatusText(status: string): string {
    switch (status?.toLowerCase()) {
      case 'paid':
        return 'Paid';
      case 'completed':
        return 'Completed';
      case 'pending':
        return 'Pending';
      case 'failed':
        return 'Failed';
      case 'rejected':
        return 'Rejected';
      case 'not_required':
        return 'Not Required';
      default:
        return status || 'Unknown';
    }
  }

  hasUnpaidFees(): boolean {
    return this.data.applicationFee.status === 'PENDING' || this.data.licenseFee.status === 'PENDING';
  }
}