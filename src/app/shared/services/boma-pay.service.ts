import { Injectable } from '@angular/core';
import { Observable, interval, take, takeWhile, map, switchMap } from 'rxjs';
import { ApiService } from './api.service';

export interface PaymentStatusResult {
  status: 'REGISTERED' | 'PROCESSING' | 'COMPLETED' | 'DECLINED' | 'REVERSED' | 'UNKNOWN';
  orderId: string;
  amount?: number;
  orderNumber?: string;
  success: boolean;
  error?: string;
}

@Injectable({
  providedIn: 'root'
})
export class BomaPayService {

  constructor(private apiService: ApiService) { }

  /**
   * Initiate a BomaPay payment
   */
  async initiatePayment(applicationId: string, paymentType: 'APPLICATION_FEE' | 'LICENSE_FEE', amount: number): Promise<any> {
    return this.apiService.post('/payments/boma-pay/initiate', {
      applicationId,
      paymentType,
      amount
    }) as Promise<any>;
  }

  // Card processing removed - using hosted payment approach only

  /**
   * Get payment status for a specific order
   */
  async getPaymentStatus(orderId: string): Promise<PaymentStatusResult> {
    return this.apiService.get(`/payments/boma-pay/${orderId}/status`) as Promise<PaymentStatusResult>;
  }

  /**
   * Poll payment status until completion or timeout
   * @param orderId The order ID to monitor
   * @param maxAttempts Maximum number of polling attempts (default: 30)
   * @param intervalMs Polling interval in milliseconds (default: 10000)
   * @returns Observable that emits status updates
   */
  pollPaymentStatus(orderId: string, maxAttempts: number = 30, intervalMs: number = 10000): Observable<PaymentStatusResult> {
    return interval(intervalMs).pipe(
      take(maxAttempts),
      switchMap(() => this.getPaymentStatus(orderId)),
      takeWhile((result: PaymentStatusResult) => {
        return result.status === 'REGISTERED' || 
               result.status === 'PROCESSING' ||
               result.status === 'UNKNOWN';
      }, true), // Include the final emission that stops the polling
      map((result: PaymentStatusResult) => {
        // Add timeout error if we've reached max attempts with incomplete status
        if ((result.status === 'REGISTERED' || result.status === 'PROCESSING' || result.status === 'UNKNOWN') && 
            !result.success) {
          return {
            ...result,
            status: 'UNKNOWN' as const,
            error: 'Payment status check timed out'
          };
        }
        return result;
      })
    );
  }

  /**
   * Reverse/cancel a payment
   */
  async reversePayment(orderId: string): Promise<any> {
    return this.apiService.post('/payments/boma-pay/reverse', { orderId });
  }

  /**
   * Format currency for display
   */
  formatCurrency(amount: number): string {
    if (!amount) return 'N/A';
    return `MWK ${new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount)}`;
  }

  // Card validation utilities removed - not needed for hosted payments
}