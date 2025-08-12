import { Injectable } from '@angular/core';
import { ApiService } from './api.service';

@Injectable({
  providedIn: 'root'
})
export class LicenseTransferService {

  constructor(private apiService: ApiService) { }

  /**
   * Submit a license transfer application
   * This is a generic endpoint that handles all license types
   */
  async submitTransferApplication(transferData: any): Promise<any> {
    try {
      console.log('=== SUBMITTING LICENSE TRANSFER APPLICATION ===');
      console.log('Transfer data:', transferData);
      
      return await this.apiService.api<any>('POST', '/license-applications/transfer', transferData);
    } catch (error) {
      console.error('Error submitting license transfer application:', error);
      throw error;
    }
  }

  /**
   * Get transfer application by ID
   */
  async getTransferById(transferId: string): Promise<any> {
    try {
      return await this.apiService.api<any>('GET', `/license-transfers/${transferId}`);
    } catch (error) {
      console.error('Error fetching transfer:', error);
      throw error;
    }
  }

  /**
   * Get all transfer applications for current user
   */
  async getMyTransfers(): Promise<any[]> {
    try {
      return await this.apiService.api<any[]>('GET', '/license-transfers/my-transfers');
    } catch (error) {
      console.error('Error fetching my transfers:', error);
      throw error;
    }
  }

  /**
   * Get transfer status
   */
  async getTransferStatus(transferId: string): Promise<any> {
    try {
      return await this.apiService.api<any>('GET', `/license-transfers/${transferId}/status`);
    } catch (error) {
      console.error('Error fetching transfer status:', error);
      throw error;
    }
  }

  /**
   * Cancel a pending transfer
   */
  async cancelTransfer(transferId: string, reason: string): Promise<any> {
    try {
      return await this.apiService.api<any>('POST', `/license-transfers/${transferId}/cancel`, { reason });
    } catch (error) {
      console.error('Error cancelling transfer:', error);
      throw error;
    }
  }

  /**
   * Validate that a license can be transferred
   */
  async validateLicenseForTransfer(licenseReferenceNumber: string): Promise<any> {
    try {
      return await this.apiService.api<any>('GET', `/license-applications/validate-license/${licenseReferenceNumber}`);
    } catch (error) {
      console.error('Error validating license for transfer:', error);
      throw error;
    }
  }

  /**
   * Search for licenses eligible for transfer by current user
   */
  async getMyEligibleLicenses(): Promise<any[]> {
    try {
      return await this.apiService.api<any[]>('GET', '/license-transfers/my-eligible-licenses');
    } catch (error) {
      console.error('Error fetching eligible licenses:', error);
      throw error;
    }
  }
}