import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialog } from '@angular/material/dialog';
import { MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { ApiService } from '../../../shared/services/api.service';
import { BomaPayHostedDialogComponent } from './boma-pay-hosted-dialog.component';
import { PaymentHistoryDialogComponent } from './payment-history-dialog.component';

@Component({
  selector: 'app-payment-dialog',
  standalone: true,
  imports: [CommonModule, FormsModule, MatDialogModule, MatButtonModule, MatIconModule, MatCardModule, MatDividerModule],
  template: `
    <div class="payment-dialog">
      <div class="dialog-header">
        <mat-icon class="header-icon" color="primary">payment</mat-icon>
        <h2 mat-dialog-title>{{ isLicenseFeePayment() ? 'License Fee Payment' : 'Application Fee Payment' }}</h2>
      </div>

      <mat-dialog-content class="dialog-content">
        <!-- Security Notice Card -->
        <mat-card class="security-card">
          <mat-card-content>
            <div class="security-notice">
              <mat-icon class="security-icon">security</mat-icon>
              <div class="security-text">
                <h4>{{ isLicenseFeePayment() ? 'License Fee Payment' : 'Application Fee Payment' }}</h4>
                <p>{{ isLicenseFeePayment() ? 'Pay your license fee securely online or upload your payment receipt for verification' : 'Pay your application fee securely online or upload your payment receipt for verification' }}</p>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <!-- Payment Details Card -->
        <mat-card class="details-card">
          <mat-card-header>
            <mat-card-title>Payment Summary</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div class="detail-item">
              <div class="detail-icon-wrapper">
                <mat-icon>description</mat-icon>
              </div>
              <div class="detail-content">
                <span class="detail-label">License Type</span>
                <span class="detail-value">{{ data.application.licenseType }}</span>
              </div>
            </div>

            <mat-divider></mat-divider>

            <div class="detail-item">
              <div class="detail-icon-wrapper">
                <mat-icon>account_balance_wallet</mat-icon>
              </div>
              <div class="detail-content">
                <span class="detail-label">{{ isLicenseFeePayment() ? 'License Fee' : 'Application Fee' }}</span>
                <span class="detail-value amount" *ngIf="!loading && (getPaymentAmount() > 0 || !isLicenseFeePayment())">{{ formatCurrency(getPaymentAmount()) }}</span>
                <span class="detail-value text-gray-500 italic" *ngIf="!loading && isLicenseFeePayment() && getPaymentAmount() === 0">Fee not set yet</span>
                <span class="detail-value loading-text" *ngIf="loading">Loading...</span>
              </div>
            </div>

            <mat-divider></mat-divider>

            <div class="detail-item">
              <div class="detail-icon-wrapper">
                <mat-icon>tag</mat-icon>
              </div>
              <div class="detail-content">
                <span class="detail-label">Reference ID</span>
                <span class="detail-value reference">{{ data.application.id }}</span>
              </div>
            </div>
          </mat-card-content>
        </mat-card>
      </mat-dialog-content>

      <mat-dialog-actions>
        <div class="left-actions">
          <button mat-button (click)="viewPaymentHistory()" class="history-btn" [disabled]="loading">
            <mat-icon>history</mat-icon>
            Payment History
          </button>
        </div>
        <div class="right-actions">
          <button mat-button (click)="onCancel()" class="cancel-btn">
            <mat-icon>close</mat-icon>
            Cancel
          </button>
          <div class="action-group">
            <button mat-button (click)="onUploadReceipt()" class="upload-btn" [disabled]="loading">
              <mat-icon>receipt</mat-icon>
              Upload Receipt
            </button>
            <button mat-stroked-button (click)="onBomaPayPayment()" class="boma-pay-btn" [disabled]="loading">
              <mat-icon>payment</mat-icon>
              Pay Securely
            </button>
<!--            <button mat-button (click)="onProceed()" class="proceed-btn" [disabled]="loading">-->
<!--              <mat-icon>link</mat-icon>-->
<!--              Other Payment-->
<!--            </button>-->
          </div>
        </div>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .payment-dialog {
      width: 480px;
      max-width: 95vw;
    }

    .dialog-header {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 16px;
      padding: 16px 24px 0;
    }

    .header-icon {
      font-size: 28px;
      width: 28px;
      height: 28px;
    }

    .dialog-header h2 {
      margin: 0;
      font-weight: 500;
    }

    .dialog-content {
      padding: 0 24px 16px !important;
      gap: 16px;
      display: flex;
      flex-direction: column;
    }

    .security-card {
      background: linear-gradient(135deg, #e8f5e8 0%, #f0f8ff 100%);
      border: 1px solid #e1f5fe;
      box-shadow: none !important;
    }

    .security-notice {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .security-icon {
      color: #2e7d32;
      font-size: 24px;
      width: 24px;
      height: 24px;
    }

    .security-text h4 {
      margin: 0 0 4px 0;
      font-size: 16px;
      font-weight: 600;
      color: #2e7d32;
    }

    .security-text p {
      margin: 0;
      font-size: 13px;
      color: #4a4a4a;
      line-height: 1.4;
    }

    .details-card {
      box-shadow: 0 2px 8px rgba(0,0,0,0.1) !important;
      border-radius: 8px;
    }

    .details-card mat-card-header {
      padding-bottom: 8px;
    }

    .details-card mat-card-title {
      font-size: 16px;
      font-weight: 600;
      color: #333;
    }

    .detail-item {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 12px 0;
    }

    .detail-icon-wrapper {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 40px;
      height: 40px;
      background: #f5f5f5;
      border-radius: 50%;
      flex-shrink: 0;
    }

    .detail-icon-wrapper mat-icon {
      font-size: 20px;
      width: 20px;
      height: 20px;
      color: #666;
    }

    .detail-content {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .detail-label {
      font-size: 12px;
      font-weight: 500;
      color: #666;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .detail-value {
      font-size: 14px;
      font-weight: 600;
      color: #333;
    }

    .detail-value.amount {
      color: #2e7d32;
      font-size: 16px;
    }

    .detail-value.reference {
      font-family: monospace;
      font-size: 13px;
      color: #1976d2;
    }

    .detail-value.loading-text {
      color: #999;
      font-style: italic;
      animation: pulse 1.5s ease-in-out infinite alternate;
    }

    @keyframes pulse {
      from { opacity: 0.6; }
      to { opacity: 1; }
    }

    mat-divider {
      margin: 0 !important;
    }

    mat-dialog-actions {
      padding: 16px 24px !important;
      gap: 12px;
      justify-content: space-between;
      display: flex;
      align-items: center;
    }

    .left-actions {
      display: flex;
    }

    .right-actions {
      display: flex;
      gap: 12px;
      align-items: center;
    }

    .action-group {
      display: flex;
      gap: 8px;
    }

    .cancel-btn, .upload-btn, .proceed-btn, .history-btn {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .cancel-btn mat-icon, .upload-btn mat-icon, .proceed-btn mat-icon, .history-btn mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }

    .history-btn {
      color: #666;
      border: 1px solid #e0e0e0;
    }

    .history-btn:hover {
      background-color: #f5f5f5;
      color: #333;
    }

    .upload-btn {
      border: 1px solid #e0e0e0;
      color: #666;
      background-color: #fafafa;
    }

    .upload-btn:hover {
      background-color: #f0f0f0;
      border-color: #d0d0d0;
      color: #555;
    }

    .boma-pay-btn {
      background: linear-gradient(135deg, #1976d2 0%, #1565c0 100%);
      box-shadow: 0 3px 6px rgba(25, 118, 210, 0.3);
      color: white;
    }

    .boma-pay-btn:hover {
      box-shadow: 0 4px 8px rgba(25, 118, 210, 0.4);
    }

    .proceed-btn {
      border: 1px solid #e0e0e0;
      color: #666;
      background-color: #fafafa;
    }

    .proceed-btn:hover {
      background-color: #f0f0f0;
      border-color: #d0d0d0;
      color: #555;
    }
  `]
})
export class PaymentDialogComponent implements OnInit {
  invoiceData: any = null;
  loading: boolean = false;
  error: string = '';

  constructor(
    public dialogRef: MatDialogRef<PaymentDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { application: any, paymentType?: 'APPLICATION_FEE' | 'LICENSE_FEE' },
    private apiService: ApiService,
    private dialog: MatDialog
  ) {}

  async ngOnInit() {
    // Only load invoice data for license fee payments
    if (this.isLicenseFeePayment()) {
      await this.loadInvoiceData();
    }
  }

  onCancel(): void {
    this.dialogRef.close(false);
  }

  onProceed(): void {
    this.dialogRef.close({
      action: 'pay_online',
      invoiceAmount: this.getPaymentAmount(),
      invoiceData: this.invoiceData
    });
  }

  generatePaymentDescription(): string {
    const licenseType = this.data.application.licenseType?.name || 'License';
    const paymentType = this.isLicenseFeePayment() ? 'License Fee' : 'Application Fee';
    return `${paymentType} Payment - ${licenseType}`;
  }

  onUploadReceipt(): void {
    this.dialogRef.close({
      action: 'upload_receipt',
      invoiceAmount: this.getPaymentAmount(),
      invoiceData: this.invoiceData
    });
  }

  onBomaPayPayment(): void {
    this.dialogRef.close();

    const dialogRef = this.dialog.open(BomaPayHostedDialogComponent, {
      width: '550px',
      disableClose: true,
      data: {
        application: this.data.application,
        paymentType: this.data.paymentType || 'APPLICATION_FEE',
        amount: this.getPaymentAmount(),
        description: this.generatePaymentDescription()
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && result.action === 'redirect') {
        // User is being redirected to BomaPay hosted payment page
        console.log('Redirecting to BomaPay:', result.formUrl);
        // The redirect happens in the component
      }
    });
  }

  viewPaymentHistory(): void {
    const dialogRef = this.dialog.open(PaymentHistoryDialogComponent, {
      width: '900px',
      maxWidth: '95vw',
      data: {
        applicationId: this.data.application.id
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      console.log('Payment history dialog closed');
    });
  }

  async loadInvoiceData() {
    try {
      this.loading = true;
      this.error = '';

      // Load license fee invoice data from backend
      this.invoiceData = await this.apiService.get(`/workflow/invoice-data/${this.data.application.id}?type=LICENSE_FEE`);

    } catch (error: any) {
      console.error('Error loading invoice data:', error);
      this.error = 'Failed to load invoice data';
      // Fallback to default values if invoice not found
      this.invoiceData = null;
    } finally {
      this.loading = false;
    }
  }

  isLicenseFeePayment(): boolean {
    return this.data.paymentType === 'LICENSE_FEE';
  }

  isApplicationFeePayment(): boolean {
    return this.data.paymentType === 'APPLICATION_FEE' || !this.data.paymentType; // Default to application fee for backward compatibility
  }

  getPaymentAmount(): number {
    if (this.isLicenseFeePayment()) {
      // For license fee: Priority is invoice amount > application-specific license fee > 0
      if (this.invoiceData && this.invoiceData.amount) {
        return this.invoiceData.amount;
      }
      // Use application-specific license fee set by manager (directly from application object)
      return this.data.application.licenseFee || 0;
    } else {
      // For application fee: Use existing logic from application data
      return this.data.application.paymentStatus?.amount ||
             this.data.application.applicationFees ||
             5000; // Default application fee amount
    }
  }

  formatCurrency(amount: number): string {
    if (!amount) return 'N/A';
    return `MWK ${new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount)}`;
  }
}
