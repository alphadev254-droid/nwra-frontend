import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { CoreFinancialYear } from '../schema/core-financial-year';

@Injectable({
  providedIn: 'root'
})
export class CoreFinancialYearService {
  constructor(private apiService: ApiService) {}

  async getAll(): Promise<CoreFinancialYear[]> {
    return this.apiService.get<CoreFinancialYear[]>('/financial-years');
  }

  async getById(id: string): Promise<CoreFinancialYear> {
    return this.apiService.get<CoreFinancialYear>(`/financial-years/${id}`);
  }

  async getActive(): Promise<CoreFinancialYear> {
    return this.apiService.get<CoreFinancialYear>('/financial-years/active');
  }

  async create(financialYear: Partial<CoreFinancialYear>): Promise<CoreFinancialYear> {
    return this.apiService.post<CoreFinancialYear>('/financial-years', financialYear);
  }

  async update(id: string, financialYear: Partial<CoreFinancialYear>): Promise<CoreFinancialYear> {
    return this.apiService.api<CoreFinancialYear>('PUT', `/financial-years/${id}`, financialYear);
  }

  async delete(id: string): Promise<void> {
    return this.apiService.api<void>('DELETE', `/financial-years/${id}`);
  }
}