import {Injectable} from '@angular/core';
import {ApiService} from './api.service';

@Injectable({
  providedIn: 'root'
})
export class BoreholeRehabilitationService {

  constructor(private apiService: ApiService) { }

  async applyForPermit(applicationData: any): Promise<any> {
    try {
      console.log('=== APPLYING FOR BOREHOLE REHABILITATION PERMIT ===');
      console.log('Application data:', applicationData);

      return await this.apiService.api<any>('POST', '/borehole-rehabilitation/apply', applicationData);
    } catch (error) {
      console.error('Error applying for borehole rehabilitation permit:', error);
      throw error;
    }
  }

  async updatePermit(applicationId: string, applicationData: any): Promise<any> {
    try {
      console.log('=== UPDATING BOREHOLE REHABILITATION PERMIT ===');
      console.log('Application ID:', applicationId);
      console.log('Application data:', applicationData);

      return await this.apiService.api<any>('PUT', `/borehole-rehabilitation/${applicationId}/edit`, applicationData);
    } catch (error) {
      console.error('Error updating borehole rehabilitation permit:', error);
      throw error;
    }
  }

  async renewPermit(applicationData: any): Promise<any> {
    try {
      console.log('=== RENEWING BOREHOLE REHABILITATION PERMIT ===');
      console.log('Application data:', applicationData);

      // For now, use the generic create endpoint with RENEWAL application type
      return await this.applyForPermit({
        ...applicationData,
        applicationType: 'RENEWAL'
      });
    } catch (error) {
      console.error('Error renewing borehole rehabilitation permit:', error);
      throw error;
    }
  }

  async varyPermit(applicationData: any): Promise<any> {
    try {
      console.log('=== VARYING BOREHOLE REHABILITATION PERMIT ===');
      console.log('Application data:', applicationData);

      // For now, use the generic create endpoint with VARIATION application type
      return await this.applyForPermit({
        ...applicationData,
        applicationType: 'VARIATION'
      });
    } catch (error) {
      console.error('Error varying borehole rehabilitation permit:', error);
      throw error;
    }
  }
}
