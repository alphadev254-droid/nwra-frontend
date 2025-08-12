import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface FinancialSummary {
  totalRevenue: number;
  pendingPayments: number;
  pendingPaymentsCount: number;
  invoicesGenerated: number;
  pendingInvoicesCount: number;
  pendingVerificationCount: number;
}

export interface PaymentMethod {
  name: string;
  icon: string;
  color: string;
  status: string;
  transactions: number;
  amount: number;
}

@Injectable({
  providedIn: 'root'
})
export class FinancialService {
  private baseUrl = environment.apiURL || 'http://localhost:8080/api/nwra-apis/ewaterpermit-ws/v1';

  constructor(private http: HttpClient) { }

  getFinancialSummary(): Observable<FinancialSummary> {
    return this.http.get<FinancialSummary>(`${this.baseUrl}/dashboard/data`);
  }

  getPaymentMethods(): Observable<PaymentMethod[]> {
    return this.http.get<PaymentMethod[]>(`${this.baseUrl}/application-payments`);
  }

  getPendingPayments(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/application-payments?status=PENDING`);
  }
}