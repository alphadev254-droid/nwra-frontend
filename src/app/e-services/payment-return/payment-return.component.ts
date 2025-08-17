import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ApiService } from '../../shared/services/api.service';

interface PaymentStatusResponse {
  success: boolean;
  orderId?: string;
  orderStatus?: string;
  amount?: number;
  currency?: string;
  orderNumber?: string;
  paymentAmountInfo?: any;
  status?: string;
  error?: string;
}

interface ReturnVisitResponse {
  success: boolean;
  message: string;
  paymentCompleted?: boolean;
  paymentStatus?: PaymentStatusResponse;
}

@Component({
  selector: 'app-payment-return',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="payment-return-container">
      <div class="payment-return-card">

        <!-- Loading State -->
        <mat-card *ngIf="checking" class="status-card">
          <mat-card-content>
            <div class="status-content">
              <mat-spinner diameter="50"></mat-spinner>
              <h2>Verifying Payment</h2>
              <p>Please wait while we confirm your payment status...</p>
            </div>
          </mat-card-content>
        </mat-card>

        <!-- Success State -->
        <mat-card *ngIf="!checking && paymentSuccess" class="status-card success">
          <mat-card-content>
            <div class="status-content">
              <mat-icon class="status-icon success-icon">check_circle</mat-icon>
              <h2>Payment Successful!</h2>
              <p>Your payment has been processed successfully.</p>

              <div class="payment-details" *ngIf="paymentDetails">
                <div class="detail-row">
                  <span class="label">Order ID:</span>
                  <span class="value">{{ paymentDetails.orderNumber || orderId }}</span>
                </div>
                <div class="detail-row">
                  <span class="label">Amount:</span>
                  <span class="value">{{ formatCurrency(paymentDetails.amount) }}</span>
                </div>
                <div class="detail-row">
                  <span class="label">Status:</span>
                  <span class="value status-completed">Completed</span>
                </div>
              </div>

              <div class="action-buttons">
                <button mat-raised-button color="primary" (click)="goToApplications()">
                  <mat-icon>list</mat-icon>
                  View Applications
                </button>
                <button mat-button (click)="goHome()">
                  <mat-icon>home</mat-icon>
                  Go Home
                </button>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <!-- Failed State -->
        <mat-card *ngIf="!checking && !paymentSuccess" class="status-card failed">
          <mat-card-content>
            <div class="status-content">
              <mat-icon class="status-icon failed-icon">error</mat-icon>
              <h2>Payment {{ paymentCancelled ? 'Cancelled' : 'Failed' }}</h2>
              <p *ngIf="paymentCancelled">You cancelled the payment process.</p>
              <p *ngIf="!paymentCancelled">{{ errorMessage || 'Your payment could not be processed.' }}</p>

              <div class="payment-details" *ngIf="orderId">
                <div class="detail-row">
                  <span class="label">Order ID:</span>
                  <span class="value">{{ orderId }}</span>
                </div>
                <div class="detail-row">
                  <span class="label">Status:</span>
                  <span class="value status-failed">{{ paymentCancelled ? 'Cancelled' : 'Failed' }}</span>
                </div>
              </div>

              <div class="action-buttons">
                <button mat-raised-button color="primary" (click)="retryPayment()">
                  <mat-icon>refresh</mat-icon>
                  Try Again
                </button>
                <button mat-button (click)="goToApplications()">
                  <mat-icon>list</mat-icon>
                  Back to Applications
                </button>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

      </div>
    </div>
  `,
  styles: [`
    .payment-return-container {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
      padding: 20px;
    }

    .payment-return-card {
      width: 100%;
      max-width: 500px;
    }

    .status-card {
      box-shadow: 0 8px 25px rgba(0,0,0,0.15) !important;
      border-radius: 12px;
    }

    .status-card.success {
      border-top: 4px solid #4caf50;
    }

    .status-card.failed {
      border-top: 4px solid #f44336;
    }

    .status-content {
      text-align: center;
      padding: 40px 20px;
    }

    .status-icon {
      font-size: 64px;
      width: 64px;
      height: 64px;
      margin-bottom: 16px;
    }

    .success-icon {
      color: #4caf50;
    }

    .failed-icon {
      color: #f44336;
    }

    h2 {
      margin: 16px 0;
      font-weight: 600;
      font-size: 24px;
    }

    p {
      margin: 8px 0 24px 0;
      color: #666;
      font-size: 16px;
    }

    .payment-details {
      background: #f8f9fa;
      border-radius: 8px;
      padding: 20px;
      margin: 24px 0;
      text-align: left;
    }

    .detail-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 8px 0;
    }

    .detail-row:not(:last-child) {
      border-bottom: 1px solid #e0e0e0;
    }

    .label {
      font-weight: 500;
      color: #666;
    }

    .value {
      font-weight: 600;
      font-family: monospace;
    }

    .status-completed {
      color: #4caf50;
    }

    .status-failed {
      color: #f44336;
    }

    .action-buttons {
      display: flex;
      gap: 12px;
      justify-content: center;
      flex-wrap: wrap;
    }

    .action-buttons button {
      display: flex;
      align-items: center;
      gap: 8px;
      min-width: 140px;
    }

    mat-spinner {
      margin-bottom: 24px;
    }

    @media (max-width: 600px) {
      .payment-return-container {
        padding: 10px;
      }

      .status-content {
        padding: 30px 15px;
      }

      .action-buttons {
        flex-direction: column;
      }

      .action-buttons button {
        width: 100%;
      }
    }
  `]
})
export class PaymentReturnComponent implements OnInit {
  checking = true;
  paymentSuccess = false;
  paymentCancelled = false;
  errorMessage = '';
  orderId = '';
  paymentDetails: any = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private apiService: ApiService
  ) {}

  async ngOnInit() {
    // Get parameters from URL - BomaPay typically sends 'mdOrder' parameter
    this.route.queryParams.subscribe(async params => {
      this.orderId = params['mdOrder'] || params['orderId'] || '';
      if (this.orderId) {
        await this.checkPaymentStatus();
      } else {
        // No order ID, treat as cancelled
        this.paymentCancelled = true;
        this.checking = false;
      }
    });
  }

  async checkPaymentStatus() {
    try {
      // Record that the return URL was visited and process payment if completed
      const returnVisitResponse = await this.apiService.post(`/payments/boma-pay/${this.orderId}/return-visited`, {}) as ReturnVisitResponse;

      if (returnVisitResponse.success && returnVisitResponse.paymentStatus) {
        const response = returnVisitResponse.paymentStatus;
        
        if (response.success) {
          const status = response.status;

          if (status === 'COMPLETED') {
            this.paymentSuccess = true;
            this.paymentDetails = response;
            
            // Log successful payment completion
            if (returnVisitResponse.paymentCompleted) {
              console.log('Payment was successfully completed and processed in the system');
            }
          } else if (status === 'DECLINED' || status === 'REVERSED') {
            this.paymentSuccess = false;
            this.errorMessage = 'Payment was declined by your bank or payment provider.';
          } else {
            // Still processing or unknown status
            this.paymentSuccess = false;
            this.errorMessage = 'Payment status is unclear. Please contact support if you were charged.';
          }
        } else {
          this.paymentSuccess = false;
          this.errorMessage = response.error || 'Could not verify payment status.';
        }
      } else {
        // Fallback to the old method if return-visited endpoint fails
        console.warn('Return visit recording failed, falling back to status check only');
        
        const response = await this.apiService.get(`/payments/boma-pay/${this.orderId}/status`) as PaymentStatusResponse;

        if (response.success) {
          const status = response.status;

          if (status === 'COMPLETED') {
            this.paymentSuccess = true;
            this.paymentDetails = response;
          } else if (status === 'DECLINED' || status === 'REVERSED') {
            this.paymentSuccess = false;
            this.errorMessage = 'Payment was declined by your bank or payment provider.';
          } else {
            this.paymentSuccess = false;
            this.errorMessage = 'Payment status is unclear. Please contact support if you were charged.';
          }
        } else {
          this.paymentSuccess = false;
          this.errorMessage = response.error || 'Could not verify payment status.';
        }
      }

    } catch (error: any) {
      console.error('Error checking payment status:', error);
      this.paymentSuccess = false;
      this.errorMessage = 'Could not verify payment status. Please try again.';
    } finally {
      this.checking = false;
    }
  }

  goToApplications() {
    this.router.navigate(['/e-services/my-applications']);
  }

  goHome() {
    this.router.navigate(['/']);
  }

  retryPayment() {
    // Go back to applications where user can try payment again
    this.router.navigate(['/e-services/my-applications']);
  }

  formatCurrency(amount: number): string {
    if (!amount) return 'N/A';
    // Using EUR for sandbox testing (currency code 978)
    return `EUR ${new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount / 100)}`; // Convert from minor units
  }
}
