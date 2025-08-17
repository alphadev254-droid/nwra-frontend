import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ApiService } from '../../../shared/services/api.service';

interface BomaPayInitiateResponse {
  success: boolean;
  orderId?: string;
  formUrl?: string;
  orderNumber?: string;
  amount?: number;
  description?: string;
  status?: string;
  paymentType?: string;
  error?: string;
  errorCode?: string;
}

@Component({
  selector: 'app-boma-pay-hosted-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatDividerModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="boma-pay-hosted-dialog">
      <div class="dialog-header">
        <mat-icon class="header-icon" color="primary">payment</mat-icon>
        <h2 mat-dialog-title>Secure Payment</h2>
        <div class="boma-pay-logo">
          <span class="logo-text">Powered by <strong>BomaPay</strong></span>
        </div>
      </div>

      <mat-dialog-content class="dialog-content">
        <!-- Payment Summary Card -->
        <mat-card class="summary-card">
          <mat-card-header>
            <mat-card-title>
              <mat-icon>receipt_long</mat-icon>
              Payment Summary
            </mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div class="summary-row">
              <span class="label">Description:</span>
              <span class="value">{{ data.description }}</span>
            </div>
            <div class="summary-row">
              <span class="label">Amount:</span>
              <span class="value amount">{{ formatCurrency(data.amount) }}</span>
            </div>
            <div class="summary-row">
              <span class="label">Reference:</span>
              <span class="value reference">{{ data.application.id }}</span>
            </div>
          </mat-card-content>
        </mat-card>

        <!-- Processing State -->
        <mat-card class="processing-card" *ngIf="processing">
          <mat-card-content>
            <div class="processing-content">
              <mat-spinner diameter="40"></mat-spinner>
              <h3>Preparing Payment</h3>
              <p>Setting up your secure payment session...</p>
            </div>
          </mat-card-content>
        </mat-card>

        <!-- Ready State -->
        <mat-card class="ready-card" *ngIf="!processing && !error">
          <mat-card-content>
            <div class="ready-content">
              <mat-icon class="secure-icon">verified_user</mat-icon>
              <h3>Secure Payment Ready</h3>
              <p>You will be redirected to BomaPay's secure payment page to complete your transaction.</p>
              <div class="security-features">
                <div class="feature">
                  <mat-icon>lock</mat-icon>
                  <span>SSL Encrypted</span>
                </div>
                <div class="feature">
                  <mat-icon>verified</mat-icon>
                  <span>PCI Compliant</span>
                </div>
                <div class="feature">
                  <mat-icon>security</mat-icon>
                  <span>3DS Secure</span>
                </div>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <!-- Error State -->
        <mat-card class="error-card" *ngIf="error">
          <mat-card-content>
            <div class="error-content">
              <mat-icon class="error-icon">error</mat-icon>
              <h3>Payment Setup Failed</h3>
              <p>{{ errorMessage }}</p>
              <button mat-button color="primary" (click)="retry()">
                <mat-icon>refresh</mat-icon>
                Try Again
              </button>
            </div>
          </mat-card-content>
        </mat-card>
      </mat-dialog-content>

      <mat-dialog-actions *ngIf="!processing">
        <button mat-button (click)="onCancel()" class="cancel-btn">
          <mat-icon>close</mat-icon>
          Cancel
        </button>
        <button
          mat-raised-button
          color="primary"
          (click)="proceedToPayment()"
          class="proceed-btn"
          [disabled]="processing || error">
          <mat-icon>lock</mat-icon>
          Proceed to Payment
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .boma-pay-hosted-dialog {
      width: 500px;
      max-width: 95vw;
    }

    .dialog-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 16px 24px 0;
      margin-bottom: 16px;
    }

    .dialog-header .header-icon {
      font-size: 28px;
      width: 28px;
      height: 28px;
    }

    .dialog-header h2 {
      margin: 0;
      font-weight: 500;
      flex: 1;
      margin-left: 12px;
    }

    .boma-pay-logo {
      text-align: right;
    }

    .logo-text {
      font-size: 12px;
      color: #666;
    }

    .dialog-content {
      padding: 0 24px 16px !important;
      gap: 16px;
      display: flex;
      flex-direction: column;
      max-height: 70vh;
      overflow-y: auto;
    }

    .summary-card, .processing-card, .ready-card, .error-card {
      box-shadow: 0 2px 8px rgba(0,0,0,0.1) !important;
      border-radius: 8px;
    }

    .summary-card .mat-card-header {
      padding-bottom: 8px;
    }

    .summary-card .mat-card-title {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 16px;
      font-weight: 600;
    }

    .summary-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 8px 0;
    }

    .summary-row:not(:last-child) {
      border-bottom: 1px solid #f0f0f0;
    }

    .summary-row .label {
      font-weight: 500;
      color: #666;
    }

    .summary-row .value {
      font-weight: 600;
    }

    .summary-row .value.amount {
      color: #2e7d32;
      font-size: 16px;
    }

    .summary-row .value.reference {
      font-family: monospace;
      font-size: 13px;
      color: #1976d2;
    }

    .processing-content, .ready-content, .error-content {
      text-align: center;
      padding: 24px 16px;
    }

    .processing-content h3, .ready-content h3, .error-content h3 {
      margin: 16px 0 8px 0;
      font-weight: 600;
    }

    .processing-content p, .ready-content p, .error-content p {
      margin: 8px 0;
      color: #666;
    }

    .secure-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      color: #4caf50;
    }

    .error-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      color: #f44336;
    }

    .security-features {
      display: flex;
      justify-content: space-around;
      margin-top: 24px;
      padding: 16px;
      background: #f8f9fa;
      border-radius: 8px;
    }

    .feature {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
    }

    .feature mat-icon {
      font-size: 24px;
      width: 24px;
      height: 24px;
      color: #4caf50;
    }

    .feature span {
      font-size: 12px;
      font-weight: 500;
      color: #666;
    }

    mat-dialog-actions {
      padding: 16px 24px !important;
      gap: 12px;
      justify-content: space-between;
    }

    .cancel-btn, .proceed-btn {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .proceed-btn {
      background: linear-gradient(135deg, #4caf50 0%, #45a049 100%);
      box-shadow: 0 3px 6px rgba(76, 175, 80, 0.3);
    }

    .proceed-btn:hover:not(:disabled) {
      box-shadow: 0 4px 8px rgba(76, 175, 80, 0.4);
    }
  `]
})
export class BomaPayHostedDialogComponent implements OnInit {
  processing = false;
  error = false;
  errorMessage = '';
  paymentData: BomaPayInitiateResponse | null = null;

  constructor(
    public dialogRef: MatDialogRef<BomaPayHostedDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: {
      application: any;
      paymentType: 'APPLICATION_FEE' | 'LICENSE_FEE';
      amount: number;
      description: string;
    },
    private apiService: ApiService
  ) {}

  ngOnInit() {
    // Component is ready, user needs to click "Proceed to Payment"
  }

  async proceedToPayment() {
    this.processing = true;
    this.error = false;

    try {
      // Call backend to initiate hosted payment
      const response = await this.apiService.post('/payments/boma-pay/initiate', {
        applicationId: this.data.application.id,
        paymentType: this.data.paymentType,
        amount: this.data.amount
      }) as BomaPayInitiateResponse;
      console.log(response)

      if (response.success && response.formUrl) {
        this.paymentData = response;

        // Close dialog and redirect to hosted payment page
        this.dialogRef.close({
          action: 'redirect',
          formUrl: response.formUrl,
          orderId: response.orderId,
          orderNumber: response.orderNumber
        });

        // Redirect to BomaPay hosted payment page
        window.location.href = response.formUrl;

      } else {
        throw new Error(response.error || 'Failed to initiate payment');
      }

    } catch (error: any) {
      console.error('Payment initiation error:', error);
      this.errorMessage = error.message || 'An unexpected error occurred';
      this.error = true;
      this.processing = false;
    }
  }

  retry() {
    this.error = false;
    this.errorMessage = '';
  }

  onCancel(): void {
    this.dialogRef.close(false);
  }

  formatCurrency(amount: number): string {
    if (!amount) return 'N/A';
    return `MWK ${new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount)}`;
  }
}
