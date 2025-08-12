import { Injectable } from '@angular/core';
import { ApiService } from './api.service';

@Injectable({
  providedIn: 'root'
})
export class GroundWaterPermitService {

  constructor(private apiService: ApiService) { }

  async applyForPermit(applicationData: any): Promise<any> {
    try {
      const response = await this.apiService.api<any>('POST', '/ground-water-permits/apply', applicationData);
      return response;
    } catch (error) {
      console.error('Error applying for ground water permit:', error);
      throw error;
    }
  }

  async renewPermit(applicationData: any): Promise<any> {
    try {
      console.log('=== RENEWING GROUND WATER PERMIT ===');
      console.log('Application data:', applicationData);
      
      const response = await this.apiService.api<any>('POST', '/ground-water-permits/renew', applicationData);
      return response;
    } catch (error) {
      console.error('Error renewing ground water permit:', error);
      throw error;
    }
  }

  async transferPermit(applicationData: any): Promise<any> {
    try {
      console.log('=== TRANSFERRING GROUND WATER PERMIT ===');
      console.log('Application data:', applicationData);
      
      return await this.apiService.api<any>('POST', '/ground-water-permits/transfer', applicationData);
    } catch (error) {
      console.error('Error transferring ground water permit:', error);
      throw error;
    }
  }

  async varyPermit(applicationData: any): Promise<any> {
    try {
      console.log('=== VARYING GROUND WATER PERMIT ===');
      console.log('Application data:', applicationData);
      
      return await this.apiService.api<any>('POST', '/ground-water-permits/vary', applicationData);
    } catch (error) {
      console.error('Error varying ground water permit:', error);
      throw error;
    }
  }

  async getMyApplications(): Promise<any[]> {
    try {
      return await this.apiService.api<any[]>('GET', '/v1/ground-water-permits/my-applications');
    } catch (error) {
      console.error('Error getting my ground water applications:', error);
      throw error;
    }
  }

  async getApplicationStatus(applicationId: string): Promise<any> {
    try {
      return await this.apiService.api<any>('GET', `/v1/ground-water-permits/${applicationId}/status`);
    } catch (error) {
      console.error('Error getting application status:', error);
      throw error;
    }
  }

  async generateInvoice(applicationId: string, invoiceData: any): Promise<any> {
    try {
      const response = await this.apiService.api<any>('POST', `/v1/ground-water-permits/${applicationId}/generate-invoice`, invoiceData);
      return response;
    } catch (error) {
      console.error('Error generating invoice:', error);
      throw error;
    }
  }

  async updatePermit(applicationId: string, applicationData: any): Promise<any> {
    try {
      console.log('=== UPDATING GROUND WATER PERMIT ===');
      console.log('Application ID:', applicationId);
      console.log('Application data:', applicationData);
      
      return await this.apiService.api<any>('PUT', `/ground-water-permits/${applicationId}/edit`, applicationData);
    } catch (error) {
      console.error('Error updating ground water permit:', error);
      throw error;
    }
  }
}