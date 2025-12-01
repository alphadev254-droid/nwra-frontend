import { Injectable } from '@angular/core';
import { ApiService } from './api.service';

@Injectable({
  providedIn: 'root'
})
export class EasementApplicationService {

  constructor(private apiService: ApiService) { }

  /**
   * Submit a new easement application
   */
  async applyForPermit(applicationData: any): Promise<any> {
    try {
      console.log('=== SUBMITTING EASEMENT APPLICATION ===');
      console.log('Application data:', applicationData);

      // Get SUBMITTED status ID
      const statusResponse = await this.apiService.api<any>('GET', '/application-statuses');
      const submittedStatus = statusResponse?.find((status: any) => status.name === 'SUBMITTED');

      // Add status ID to application data
      const dataWithStatus = {
        ...applicationData,
        application_status_id: submittedStatus?.id
      };

      return await this.apiService.api<any>('POST', '/license-applications/easement-application', dataWithStatus);
    } catch (error) {
      console.error('Error applying for easement:', error);
      throw error;
    }
  }

  /**
   * Renew an existing easement
   */
  async renewPermit(applicationData: any): Promise<any> {
    try {
      console.log('=== RENEWING EASEMENT ===');
      console.log('Application data:', applicationData);

      return await this.apiService.api<any>('POST', '/easement-applications/renew', applicationData);
    } catch (error) {
      console.error('Error renewing easement:', error);
      throw error;
    }
  }

  /**
   * Vary/modify an existing easement
   */
  async varyPermit(applicationData: any): Promise<any> {
    try {
      console.log('=== VARYING EASEMENT ===');
      console.log('Application data:', applicationData);

      return await this.apiService.api<any>('POST', '/easement-applications/vary', applicationData);
    } catch (error) {
      console.error('Error varying easement:', error);
      throw error;
    }
  }

  /**
   * Update/edit an existing easement application
   */
  async updatePermit(applicationId: string, applicationData: any): Promise<any> {
    try {
      console.log('=== UPDATING EASEMENT APPLICATION ===');
      console.log('Application ID:', applicationId);
      console.log('Application data:', applicationData);

      return await this.apiService.api<any>('PUT', `/easement-applications/${applicationId}/edit`, applicationData);
    } catch (error) {
      console.error('Error updating easement application:', error);
      throw error;
    }
  }

  /**
   * Get current user's easement applications
   */
  async getMyApplications(): Promise<any[]> {
    try {
      return await this.apiService.api<any[]>('GET', '/easement-applications/my-applications');
    } catch (error) {
      console.error('Error getting my easement applications:', error);
      throw error;
    }
  }

  /**
   * Get all easement applications (admin/reviewer access)
   */
  async getAllApplications(page: number = 0, limit: number = 50): Promise<any[]> {
    try {
      return await this.apiService.api<any[]>('GET', `/easement-applications/all?page=${page}&limit=${limit}`);
    } catch (error) {
      console.error('Error getting all easement applications:', error);
      throw error;
    }
  }

  /**
   * Get easement application status
   */
  async getApplicationStatus(applicationId: string): Promise<any> {
    try {
      return await this.apiService.api<any>('GET', `/easement-applications/${applicationId}/status`);
    } catch (error) {
      console.error('Error getting easement application status:', error);
      throw error;
    }
  }

  /**
   * Get easement application by ID
   */
  async getApplicationById(applicationId: string): Promise<any> {
    try {
      return await this.apiService.api<any>('GET', `/easement-applications/${applicationId}`);
    } catch (error) {
      console.error('Error getting easement application:', error);
      throw error;
    }
  }

  /**
   * Cancel an easement application
   */
  async cancelApplication(applicationId: string, reason: string): Promise<any> {
    try {
      return await this.apiService.api<any>('POST', `/easement-applications/${applicationId}/cancel`, { reason });
    } catch (error) {
      console.error('Error cancelling easement application:', error);
      throw error;
    }
  }

  /**
   * Generate invoice for easement application
   */
  async generateInvoice(applicationId: string, invoiceData: any): Promise<any> {
    try {
      return await this.apiService.api<any>('POST', `/easement-applications/${applicationId}/invoice`, invoiceData);
    } catch (error) {
      console.error('Error generating easement application invoice:', error);
      throw error;
    }
  }
}
