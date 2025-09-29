import {Injectable} from '@angular/core';
import {ApiService} from './api.service';

@Injectable({
  providedIn: 'root'
})
export class BoreCompletionService {

  constructor(private apiService: ApiService) { }

  async submitBoreCompletionReport(reportData: any): Promise<any> {
    try {
      return await this.apiService.api<any>('POST', '/license-applications/bore-completion-report', reportData);
    } catch (error) {
      console.error('Error submitting bore completion report:', error);
      throw error;
    }
  }

  async renewPermit(applicationData: any): Promise<any> {
    try {
      console.log('=== RENEWING BORE COMPLETION PERMIT ===');
      console.log('Application data:', applicationData);
      
      return await this.apiService.api<any>('POST', '/license-applications/bore-completion-report/renew', applicationData);
    } catch (error) {
      console.error('Error renewing bore completion permit:', error);
      throw error;
    }
  }

  async transferPermit(applicationData: any): Promise<any> {
    try {
      console.log('=== TRANSFERRING BORE COMPLETION PERMIT ===');
      console.log('Application data:', applicationData);
      
      return await this.apiService.api<any>('POST', '/license-applications/bore-completion-report/transfer', applicationData);
    } catch (error) {
      console.error('Error transferring bore completion permit:', error);
      throw error;
    }
  }

  async varyPermit(applicationData: any): Promise<any> {
    try {
      console.log('=== VARYING BORE COMPLETION PERMIT ===');
      console.log('Application data:', applicationData);
      
      return await this.apiService.api<any>('POST', '/license-applications/bore-completion-report/vary', applicationData);
    } catch (error) {
      console.error('Error varying bore completion permit:', error);
      throw error;
    }
  }

  async getMyReports(): Promise<any[]> {
    try {
      return await this.apiService.api<any[]>('GET', '/v1/bore-completion-reports/my-reports');
    } catch (error) {
      console.error('Error getting my bore completion reports:', error);
      throw error;
    }
  }

  async getReportStatus(reportId: string): Promise<any> {
    try {
      return await this.apiService.api<any>('GET', `/v1/bore-completion-reports/${reportId}/status`);
    } catch (error) {
      console.error('Error getting report status:', error);
      throw error;
    }
  }

  async generateInvoice(reportId: string, invoiceData: any): Promise<any> {
    try {
      const response = await this.apiService.api<any>('POST', `/v1/bore-completion-reports/${reportId}/generate-invoice`, invoiceData);
      return response;
    } catch (error) {
      console.error('Error generating invoice:', error);
      throw error;
    }
  }

  async updateReport(applicationId: string, reportData: any): Promise<any> {
    try {
      console.log('=== UPDATING BORE COMPLETION REPORT ===');
      console.log('Application ID:', applicationId);
      console.log('Report data:', reportData);
      
      return await this.apiService.api<any>('PUT', `/license-applications/bore-completion-report/${applicationId}/edit`, reportData);
    } catch (error) {
      console.error('Error updating bore completion report:', error);
      throw error;
    }
  }
}