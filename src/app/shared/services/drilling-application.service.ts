import { Injectable } from '@angular/core';
import { ApiService } from './api.service';

@Injectable({
  providedIn: 'root'
})
export class DrillingApplicationService {

  constructor(private apiService: ApiService) { }

  async applyForDrillingPermit(applicationData: any): Promise<any> {
    try {
      console.log('Sending drilling permit application to API:', applicationData);
      const response = await this.apiService.api<any>('POST', '/license-applications/drilling-construction-permit', applicationData);
      console.log('Drilling permit application response:', response);
      return response;
    } catch (error) {
      console.error('Error applying for drilling construction permit:', error);
      throw error;
    }
  }

  async renewPermit(applicationData: any): Promise<any> {
    try {
      console.log('=== RENEWING DRILLING PERMIT ===');
      console.log('Application data:', applicationData);
      
      return await this.apiService.api<any>('POST', '/license-applications/drilling-construction-permit/renew', applicationData);
    } catch (error) {
      console.error('Error renewing drilling permit:', error);
      throw error;
    }
  }

  async transferPermit(applicationData: any): Promise<any> {
    try {
      console.log('=== TRANSFERRING DRILLING PERMIT ===');
      console.log('Application data:', applicationData);
      
      return await this.apiService.api<any>('POST', '/drilling-applications/transfer', applicationData);
    } catch (error) {
      console.error('Error transferring drilling permit:', error);
      throw error;
    }
  }

  async varyPermit(applicationData: any): Promise<any> {
    try {
      console.log('=== VARYING DRILLING PERMIT ===');
      console.log('Application data:', applicationData);
      
      return await this.apiService.api<any>('POST', '/drilling-applications/vary', applicationData);
    } catch (error) {
      console.error('Error varying drilling permit:', error);
      throw error;
    }
  }
  
  // async generateInvoice(applicationId: string, invoiceData: any): Promise<any> {
  //   try {
  //     console.log('Generating invoice for drilling permit application:', applicationId);
  //     const response = await this.apiService.api<any>('POST', `/v1/license-applications/${applicationId}/generate-invoice`, invoiceData);
  //     console.log('Invoice generation response:', response);
  //     return response;
  //   } catch (error) {
  //     console.error('Error generating invoice for drilling permit:', error);
  //     throw error;
  //   }
  // }

  async getMyApplications(): Promise<any[]> {
    try {
      return await this.apiService.api<any[]>('GET', '/v1/drilling-applications/my-applications');
    } catch (error) {
      console.error('Error getting my drilling applications:', error);
      throw error;
    }
  }

  async getApplicationStatus(applicationId: string): Promise<any> {
    try {
      return await this.apiService.api<any>('GET', `/v1/drilling-applications/${applicationId}/status`);
    } catch (error) {
      console.error('Error getting application status:', error);
      throw error;
    }
  }

  async generateInvoice(applicationId: string, invoiceData: any): Promise<any> {
    try {
      const response = await this.apiService.api<any>('POST', `/v1/drilling-applications/${applicationId}/generate-invoice`, invoiceData);
      return response;
    } catch (error) {
      console.error('Error generating invoice:', error);
      throw error;
    }
  }

  async updateApplication(applicationId: string, applicationData: any): Promise<any> {
    try {
      console.log('=== UPDATING DRILLING APPLICATION ===');
      console.log('Application ID:', applicationId);
      console.log('Application data:', applicationData);
      
      return await this.apiService.api<any>('PUT', `/license-applications/drilling-construction-permit/${applicationId}/edit`, applicationData);
    } catch (error) {
      console.error('Error updating drilling application:', error);
      throw error;
    }
  }
}