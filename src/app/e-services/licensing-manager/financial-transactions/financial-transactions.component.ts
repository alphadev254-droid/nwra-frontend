import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { environment } from '../../../../environments/environment';

interface FinancialYear {
  id: string;
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  status: string;
}

interface Payment {
  id: string;
  amountPaid: number;
  paymentStatus: string;
  paymentMethod: string;
  dateCreated: string;
  coreLicenseApplication: any;
  coreFeesType: any;
  coreFinancialYear: FinancialYear;
}

@Component({
  selector: 'app-financial-transactions',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './financial-transactions.component.html',
  styleUrls: ['./financial-transactions.component.scss']
})
export class FinancialTransactionsComponent implements OnInit {
  financialYears: FinancialYear[] = [];
  selectedFinancialYearId: string = '';
  payments: Payment[] = [];
  loading = false;

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.loadFinancialYears();
  }

  loadFinancialYears() {
    this.http.get<FinancialYear[]>(`${environment.apiURL}/licensing-manager/financial-years`)
      .subscribe({
        next: (data) => {
          this.financialYears = data;
          if (data.length > 0) {
            this.selectedFinancialYearId = data[0].id;
            this.loadPayments();
          }
        },
        error: (error) => console.error('Error loading financial years:', error)
      });
  }

  onFinancialYearChange() {
    if (this.selectedFinancialYearId) {
      this.loadPayments();
    }
  }

  loadPayments() {
    if (!this.selectedFinancialYearId) return;
    
    this.loading = true;
    this.http.get<Payment[]>(`${environment.apiURL}/licensing-manager/financial-transactions`, {
      params: { financialYearId: this.selectedFinancialYearId }
    }).subscribe({
      next: (data) => {
        this.payments = data;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading payments:', error);
        this.loading = false;
      }
    });
  }
}