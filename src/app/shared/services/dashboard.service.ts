import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface DashboardStats {
  totalApplications: number;
  activeLicenses: number;
  totalPermits: number;
  pendingApplications: number;
}

export interface WaterPermitsData {
  statusDistribution: { [key: string]: number };
  typeDistribution: { [key: string]: number };
}

export interface WaterPermitsDistribution {
  regionDistribution: { [key: string]: number };
  waterSourceDistribution: { [key: string]: number };
}

export interface WaterAllocationLevel {
  monthlyApplications: { [key: string]: number };
  permitStatusData: { [key: string]: number };
}

export interface ApplicantDashboardData {
  myApplications: number;
  myPendingApplications: number;
  myApprovedApplications: number;
  myActiveLicenses: number;
  applicationStatusDistribution: { [key: string]: number };
  licenseExpiryTimeline: {
    expiringLicenses: any[];
    expiredLicenses: any[];
    expiringCount: number;
    expiredCount: number;
  };
  recentApplications: any[];
  myLicenses: any[];
}

export interface RoleDashboardData {
  userRole: string;
  userId: string;
  username: string;
  timestamp: number;
  data: any;
}

export interface MyApplicationsData {
  applications: any[];
  statusDistribution: { [key: string]: number };
  totalCount: number;
}

export interface MyLicensesData {
  activeLicenses: any[];
  expiringLicenses: any[];
  expiredLicenses: any[];
  totalActive: number;
  totalExpiring: number;
  totalExpired: number;
}

export interface QuickActionsData {
  pendingApplications: number;
  underReviewApplications: number;
  documentsRequiredApplications: number;
  expiringLicensesCount: number;
  expiringLicenses: any[];
  quickActions: any[];
}

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private baseUrl = environment.apiURL || 'http://localhost:8080/api/nwra-apis/ewaterpermit-ws/v1';

  constructor(private http: HttpClient) { }

  getDashboardStats(): Observable<DashboardStats> {
    return this.http.get<DashboardStats>(`${this.baseUrl}/dashboard/stats`);
  }

  getWaterPermitsData(): Observable<WaterPermitsData> {
    return this.http.get<WaterPermitsData>(`${this.baseUrl}/dashboard/water-permits`);
  }

  getWaterPermitsDistribution(): Observable<WaterPermitsDistribution> {
    return this.http.get<WaterPermitsDistribution>(`${this.baseUrl}/dashboard/water-permits-distribution`);
  }

  getWaterAllocationLevel(): Observable<WaterAllocationLevel> {
    return this.http.get<WaterAllocationLevel>(`${this.baseUrl}/dashboard/water-allocation-level`);
  }

  // New role-based dashboard endpoint
  getRoleDashboardData(): Observable<RoleDashboardData> {
    return this.http.get<RoleDashboardData>(`${this.baseUrl}/dashboard/data`);
  }

  // Applicant-specific endpoints
  getMyApplications(page: number = 0, limit: number = 10): Observable<MyApplicationsData> {
    return this.http.get<MyApplicationsData>(`${this.baseUrl}/dashboard/applicant/applications?page=${page}&limit=${limit}`);
  }

  getMyLicenses(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/licenses/my-licenses`);
  }

  getQuickActions(): Observable<QuickActionsData> {
    return this.http.get<QuickActionsData>(`${this.baseUrl}/dashboard/applicant/quick-actions`);
  }
}