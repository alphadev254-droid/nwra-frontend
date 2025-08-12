import {Injectable} from '@angular/core';
import {ApiService} from './api.service';

@Injectable({
  providedIn: 'root'
})
export class EffluentDischargePermitService {

  constructor(private apiService: ApiService) { }

  async applyForPermit(applicationData: any): Promise<any> {
    try {
      return await this.apiService.api<any>('POST', '/effluent-discharge-permits/apply', applicationData);
    } catch (error) {
      console.error('Error applying for effluent discharge permit:', error);
      throw error;
    }
  }

  async renewPermit(applicationData: any): Promise<any> {
    try {
      console.log('=== RENEWING EFFLUENT DISCHARGE PERMIT ===');
      console.log('Application data:', applicationData);
      
      return await this.apiService.api<any>('POST', '/effluent-discharge-permits/renew', applicationData);
    } catch (error) {
      console.error('Error renewing effluent discharge permit:', error);
      throw error;
    }
  }

  async transferPermit(applicationData: any): Promise<any> {
    try {
      console.log('=== TRANSFERRING EFFLUENT DISCHARGE PERMIT ===');
      console.log('Application data:', applicationData);
      
      return await this.apiService.api<any>('POST', '/effluent-discharge-permits/transfer', applicationData);
    } catch (error) {
      console.error('Error transferring effluent discharge permit:', error);
      throw error;
    }
  }

  async varyPermit(applicationData: any): Promise<any> {
    try {
      console.log('=== VARYING EFFLUENT DISCHARGE PERMIT ===');
      console.log('Application data:', applicationData);
      
      return await this.apiService.api<any>('POST', '/effluent-discharge-permits/vary', applicationData);
    } catch (error) {
      console.error('Error varying effluent discharge permit:', error);
      throw error;
    }
  }

  async getMyApplications(): Promise<any[]> {
    try {
      return await this.apiService.api<any[]>('GET', '/v1/effluent-discharge-permits/my-applications');
    } catch (error) {
      console.error('Error getting my effluent discharge applications:', error);
      throw error;
    }
  }

  async getApplicationStatus(applicationId: string): Promise<any> {
    try {
      return await this.apiService.api<any>('GET', `/v1/effluent-discharge-permits/${applicationId}/status`);
    } catch (error) {
      console.error('Error getting application status:', error);
      throw error;
    }
  }

  async generateInvoice(applicationId: string, invoiceData: any): Promise<any> {
    try {
      const response = await this.apiService.api<any>('POST', `/v1/effluent-discharge-permits/${applicationId}/generate-invoice`, invoiceData);
      return response;
    } catch (error) {
      console.error('Error generating invoice:', error);
      throw error;
    }
  }

  async updatePermit(applicationId: string, applicationData: any): Promise<any> {
    try {
      console.log('=== UPDATING EFFLUENT DISCHARGE PERMIT ===');
      console.log('Application ID:', applicationId);
      console.log('Application data:', applicationData);
      
      return await this.apiService.api<any>('PUT', `/effluent-discharge-permits/${applicationId}/edit`, applicationData);
    } catch (error) {
      console.error('Error updating effluent discharge permit:', error);
      throw error;
    }
  }
}