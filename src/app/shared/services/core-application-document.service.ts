import { Injectable } from '@angular/core';
import {ApiService} from "./api.service";
import {CoreApplicationDocument} from "../schema/core-application-document";
import {CrudService} from "./crud.service";

@Injectable({
  providedIn: 'root'
})
export class CoreApplicationDocumentService extends CrudService<CoreApplicationDocument> {
  constructor(apiService: ApiService) {
    super(apiService, '/application-documents', 'id');
  }

  // Get documents summary with filtered data (excludes password, large data)
  async getSummary(page: number, limit: number, query: string = ''): Promise<any> {
    return this.apiService.get(`/application-documents/summary?page=${page}&limit=${limit}&query=${query}`);
  }

  // Get full application details on demand
  async getFullApplication(applicationId: string): Promise<any> {
    return this.apiService.get(`/application-documents/full-application/${applicationId}`);
  }
}
