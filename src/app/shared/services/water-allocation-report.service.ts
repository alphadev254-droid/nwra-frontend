import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface WaterAllocationArea {
  areaId: string;
  areaName: string;
  geoType: string;
  totalAbstraction: number;
  estimatedRunoff: number;
  allocationLevel: number;
  activePermits: number;
  unitsCount: number;
  allocationStatus: 'HIGH' | 'MEDIUM' | 'LOW' | 'MINIMAL';
}

export interface WaterAllocationUnit {
  unitId: string;
  unitName: string;
  areaId: string;
  areaName: string;
  totalAbstraction: number;
  estimatedRunoff: number;
  allocationLevel: number;
  activePermits: number;
  allocationStatus: 'HIGH' | 'MEDIUM' | 'LOW' | 'MINIMAL';
}

export interface WaterAllocationSummary {
  totalAbstraction: number;
  totalRunoff: number;
  overallAllocationLevel: number;
  totalActivePermits: number;
  totalAreas: number;
  statusDistribution: { [key: string]: number };
}

export interface WaterAllocationReport {
  waterResourceAreas: WaterAllocationArea[];
  summary: WaterAllocationSummary;
  timestamp: number;
}

export interface WaterAllocationUnitReport {
  waterResourceUnits: WaterAllocationUnit[];
  summary: WaterAllocationSummary;
  timestamp: number;
}

@Injectable({
  providedIn: 'root'
})
export class WaterAllocationReportService {
  private baseUrl = `${environment.apiURL}/reports/water-allocation`;

  constructor(private http: HttpClient) {}

  getWaterAllocationLevelReport(): Observable<WaterAllocationReport> {
    return this.http.get<WaterAllocationReport>(`${this.baseUrl}/level`);
  }

  getWaterAllocationByUnit(): Observable<WaterAllocationUnitReport> {
    return this.http.get<WaterAllocationUnitReport>(`${this.baseUrl}/units`);
  }

  getHighAllocationAreas(): Observable<WaterAllocationArea[]> {
    return this.http.get<WaterAllocationArea[]>(`${this.baseUrl}/high-allocation-areas`);
  }

  getHighAllocationUnits(): Observable<WaterAllocationUnit[]> {
    return this.http.get<WaterAllocationUnit[]>(`${this.baseUrl}/high-allocation-units`);
  }

  getWaterDischargeDistributionReport(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/discharge-distribution`);
  }
}