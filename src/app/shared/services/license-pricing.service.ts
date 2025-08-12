import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { LicensePricing, FinancialYearTransaction } from '../schema/license-pricing';

@Injectable({
  providedIn: 'root'
})
export class LicensePricingService {
  constructor(private apiService: ApiService) {}

  async getFinancialYearTransactions(financialYear: string, filters?: any): Promise<FinancialYearTransaction[]> {
    const years = await this.apiService.get<any[]>('/licensing-manager/financial-years');
    const targetYear = years.find(year => year.name === financialYear);
    if (!targetYear) return [];
    
    const params = { financialYearId: targetYear.id };
    return this.apiService.get<FinancialYearTransaction[]>('/licensing-manager/financial-transactions', params);
  }

  async getFinancialYears(): Promise<string[]> {
    const years = await this.apiService.get<any[]>('/licensing-manager/financial-years');
    return years.map(year => year.name);
  }

  async getTransactionSummary(financialYear: string): Promise<any> {
    const years = await this.apiService.get<any[]>('/licensing-manager/financial-years');
    const targetYear = years.find(year => year.name === financialYear);
    if (!targetYear) return { totalRevenue: 0 };
    
    const payments = await this.apiService.get<any[]>('/licensing-manager/financial-transactions', { financialYearId: targetYear.id });
    console.log("Here", payments)
    const totalRevenue = payments.reduce((sum, p) => sum + (p.amountPaid || 0), 0);
    
    return { totalRevenue };
  }
}