import {Injectable} from '@angular/core';
import {ApiService} from "./api.service";
import {CrudService} from "./crud.service";
import {CoreLicense} from "../schema/core-license";
import {QueryParams} from '../utils/query-params';

@Injectable({
  providedIn: 'root'
})
export class CoreLicenseService extends CrudService<CoreLicense> {
  constructor(apiService: ApiService) {
    super(apiService, '/licenses', 'id');
  }

  async getMyLicenses<
    T extends (keyof CoreLicense & string)[] | undefined
  >(params?: QueryParams<CoreLicense>):  Promise<
    T extends undefined
      ? CoreLicense[] // No columns param → full model
      : Pick<CoreLicense, T[number]>[] // Only the picked columns
  >  {
    try {
      // Include owner details via query parameter
      const queryParams = { 
        ...params, 
        include: 'coreLicenseApplication.owner'
      };
      return await this.apiService.get<any>(`${this.path}/my-licenses`, queryParams);
    } catch (error) {
      console.warn('my-licenses endpoint not available, falling back to all licenses');
      return await this.getLicenses();
    }
  }

  // getLicenses<
  //   T extends (keyof CoreLicense & string)[] | undefined
  // >(params?: QueryParams<CoreLicense>): Promise<
  //   T extends undefined
  //     ? CoreLicense[] // No columns param → full model
  //     : Pick<CoreLicense, T[number]>[] // Only the picked columns
  // >  {
  //   return this.apiService.get<any>(`${this.path}`, params);
  // }
  async getLicenses<
    T extends readonly (keyof CoreLicense)[] | undefined
  >(
    params?: { columns?: T; licenseTypeId?: string; excludeWithPendingTransfer?: boolean }
  ): Promise<
    T extends undefined
      ? CoreLicense[]
      : Pick<CoreLicense, T[number]>[]
  > {
    try {
      const queryParams: any = params ? { ...params } : {};
      return await this.apiService.get<any>(`${this.path}/my-licenses`, queryParams);
    } catch (error) {
      console.warn('my-licenses endpoint not available, falling back to all licenses');
      return [] as any
    }
  }
  async getLicenseData(licenseId: number): Promise<any> {
    return await this.apiService.get<any>(`/workflow/license-data/${licenseId}`);
  }

  async getLicenseTransferInfo(originalLicenseId: string): Promise<any> {
    return await this.apiService.get<any>(`${this.path}/${originalLicenseId}/transfer-info`);
  }
}
