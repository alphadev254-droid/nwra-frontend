import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatTableModule } from '@angular/material/table';
import { MatTabsModule } from '@angular/material/tabs';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../shared/services/auth.service';
import { DashboardService, RoleDashboardData, ApplicantDashboardData, MyApplicationsData, MyLicensesData, QuickActionsData } from '../../shared/services/dashboard.service';
import { CacheStorageService } from '../../shared/services/cache-storage.service';
import { Router } from '@angular/router';
import { Chart, registerables } from 'chart.js';
import { Subscription } from 'rxjs';

Chart.register(...registerables);

@Component({
  selector: 'app-dashboard-applicant',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatChipsModule,
    MatTableModule,
    MatTabsModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './dashboard.applicant.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardApplicantComponent implements OnInit {
  currentUser: any;

  // Individual loading states
  statsLoading = true;
  applicationsLoading = true;
  licensesLoading = true;
  chartLoading = true;

  dashboardData = {
    myApplications: 0,
    pendingApplications: 0,
    approvedApplications: 0,
    activeLicenses: 0
  };

  applicationStatusDistribution: { [key: string]: number } = {};

  myApplications: any[] = [];
  myLicenses: any[] = [];
  quickActions: any[] = [];

  charts: any = {};
  private cacheSubscriptions: Subscription[] = [];

  constructor(
    private authService: AuthService,
    private dashboardService: DashboardService,
    private cacheService: CacheStorageService,
    private router: Router
  ) {}

  ngOnInit() {
    this.currentUser = this.authService.getCurrentUser();
    this.loadDashboardData();
  }

  loadDashboardData() {
    // Load stats data
    this.loadStats();

    // Load applications data
    this.loadApplications();

    // Load licenses data
    this.loadLicenses();

    // Load chart data
    this.loadChartData();
  }

  loadStats() {
    const cacheKey = 'dashboard-stats';
    
    // Setup cache subscription
    const subscription = this.cacheService.subscribeToKey<any>(cacheKey, 'dashboard-stats').subscribe(event => {
      if (event.action === 'SET' || event.action === 'UPDATE') {
        const dashData = event.data!.data;
        this.dashboardData = {
          myApplications: dashData.myApplications || 0,
          pendingApplications: dashData.myPendingApplications || 0,
          approvedApplications: dashData.myApprovedApplications || 0,
          activeLicenses: dashData.myActiveLicenses || 0
        };
      }
    });
    this.cacheSubscriptions.push(subscription);
    
    // Check cache first
    const cachedData = this.cacheService.get<any>(cacheKey);
    if (cachedData) {
      const dashData = cachedData.data;
      this.dashboardData = {
        myApplications: dashData.myApplications || 0,
        pendingApplications: dashData.myPendingApplications || 0,
        approvedApplications: dashData.myApprovedApplications || 0,
        activeLicenses: dashData.myActiveLicenses || 0
      };
      this.statsLoading = false;
    }
    
    // Always fetch fresh data
    this.statsLoading = true;
    this.dashboardService.getRoleDashboardData().subscribe({
      next: (data) => {
        this.cacheService.set(cacheKey, data, 5);
        if (!cachedData && data && data.data) {
          const dashData = data.data;
          this.dashboardData = {
            myApplications: dashData.myApplications || 0,
            pendingApplications: dashData.myPendingApplications || 0,
            approvedApplications: dashData.myApprovedApplications || 0,
            activeLicenses: dashData.myActiveLicenses || 0
          };
        }
        this.statsLoading = false;
      },
      error: (error) => {
        console.error('Error loading stats:', error);
        this.statsLoading = false;
      }
    });
  }

  loadApplications() {
    const cacheKey = 'dashboard-applications';
    
    // Setup cache subscription
    const subscription = this.cacheService.subscribeToKey<any>(cacheKey, 'dashboard-applications').subscribe(event => {
      if (event.action === 'SET' || event.action === 'UPDATE') {
        this.myApplications = event.data!.applications || [];
      }
    });
    this.cacheSubscriptions.push(subscription);
    
    // Check cache first
    const cachedData = this.cacheService.get<any>(cacheKey);
    if (cachedData) {
      this.myApplications = cachedData.applications || [];
      this.applicationsLoading = false;
    }
    
    // Always fetch fresh data
    this.applicationsLoading = true;
    this.dashboardService.getMyApplications(0, 10).subscribe({
      next: (data) => {
        this.cacheService.set(cacheKey, data, 5);
        if (!cachedData) {
          this.myApplications = data.applications || [];
        }
        this.applicationsLoading = false;
      },
      error: (error) => {
        console.error('Error loading applications:', error);
        this.applicationsLoading = false;
      }
    });
  }

  loadLicenses() {
    const cacheKey = 'dashboard-licenses';
    
    // Setup cache subscription
    const subscription = this.cacheService.subscribeToKey<any[]>(cacheKey, 'dashboard-licenses').subscribe(event => {
      if (event.action === 'SET' || event.action === 'UPDATE') {
        this.myLicenses = event.data! || [];
      }
    });
    this.cacheSubscriptions.push(subscription);
    
    // Check cache first
    const cachedData = this.cacheService.get<any[]>(cacheKey);
    if (cachedData) {
      this.myLicenses = cachedData || [];
      this.licensesLoading = false;
    }
    
    // Always fetch fresh data
    this.licensesLoading = true;
    this.dashboardService.getMyLicenses().subscribe({
      next: (data) => {
        this.cacheService.set(cacheKey, data, 5);
        if (!cachedData) {
          this.myLicenses = data || [];
        }
        this.licensesLoading = false;
      },
      error: (error) => {
        console.error('Error loading licenses:', error);
        this.licensesLoading = false;
      }
    });
  }

  loadChartData() {
    const cacheKey = 'dashboard-chart-data';
    
    // Setup cache subscription
    const subscription = this.cacheService.subscribeToKey<any>(cacheKey, 'dashboard-chart-data').subscribe(event => {
      if (event.action === 'SET' || event.action === 'UPDATE') {
        if (event.data! && event.data!.data) {
          this.applicationStatusDistribution = event.data!.data.applicationStatusDistribution || {};
          setTimeout(() => this.initializeCharts(), 100);
        }
      }
    });
    this.cacheSubscriptions.push(subscription);
    
    // Check cache first
    const cachedData = this.cacheService.get<any>(cacheKey);
    if (cachedData) {
      if (cachedData && cachedData.data) {
        this.applicationStatusDistribution = cachedData.data.applicationStatusDistribution || {};
      }
      this.chartLoading = false;
      setTimeout(() => this.initializeCharts(), 100);
    }
    
    // Always fetch fresh data
    this.chartLoading = true;
    this.dashboardService.getRoleDashboardData().subscribe({
      next: (data) => {
        this.cacheService.set(cacheKey, data, 5);
        if (!cachedData && data && data.data) {
          this.applicationStatusDistribution = data.data.applicationStatusDistribution || {};
          setTimeout(() => this.initializeCharts(), 100);
        }
        this.chartLoading = false;
      },
      error: (error) => {
        console.error('Error loading chart data:', error);
        this.chartLoading = false;
      }
    });
  }



  initializeCharts() {
    this.createApplicationStatusChart();

  }

  createApplicationStatusChart() {
    const ctx = document.getElementById('applicantStatusChart') as HTMLCanvasElement;
    if (ctx) {
      // Define all possible statuses with user-friendly labels
      const allStatuses = {
        'SUBMITTED': 'Submitted',
        'REVIEW_APPROVED': 'Review Approved',
        'PENDING_SCHEDULE': 'Pending Schedule',
        'PENDING_SCHEDULE_AUTHORIZATION': 'Pending Authorization',
        'AUTHORIZED_SCHEDULE': 'Authorized Schedule',
        'APPROVED': 'Approved',
        'AWAITING_MANAGER_REVIEW': 'Awaiting Manager Review',
        'REJECTED': 'Rejected',
        'NEEDS_REVISION': 'Needs Revision',
      };

      // Create data array with counts for each status (0 if not present)
      const labels = Object.values(allStatuses);
      const data = Object.keys(allStatuses).map(status =>
        this.applicationStatusDistribution[status] || 0
      );
      const colors = this.generateStatusColors(Object.keys(allStatuses));

      this.charts.status = new Chart(ctx, {
        type: 'bar',
        data: {
          labels: labels,
          datasets: [{
            label: 'Applications',
            data: data,
            backgroundColor: colors,
            borderWidth: 1
          }]
        },
        options: {
          responsive: true,
          scales: {
            y: {
              beginAtZero: true,
              ticks: {
                stepSize: 1
              }
            },
            x: {
              ticks: {
                maxRotation: 45,
                minRotation: 45
              }
            }
          },
          plugins: {
            legend: {
              display: false
            }
          }
        }
      });
    }
  }





  generateColors(count: number): string[] {
    const colors = [
      '#4CAF50', // Green for approved
      '#FF9800', // Orange for pending
      '#2196F3', // Blue for under review
      '#F44336', // Red for rejected
      '#9C27B0', // Purple for additional statuses
      '#FF5722', // Deep orange
      '#607D8B', // Blue grey
      '#795548'  // Brown
    ];
    return colors.slice(0, count);
  }

  generateStatusColors(statuses: string[]): string[] {
    return statuses.map(status => {
      switch (status) {
        case 'APPROVED': return '#4CAF50'; // Green
        case 'REJECTED': return '#F44336'; // Red
        case 'SUBMITTED': return '#2196F3'; // Blue
        case 'PENDING_SCHEDULE':
        case 'PENDING_SCHEDULE_AUTHORIZATION': return '#FF9800'; // Orange
        case 'REVIEW_APPROVED':
        case 'READY_FOR_APPROVAL': return '#8BC34A'; // Light Green
        case 'AWAITING_MANAGER_REVIEW': return '#FF5722'; // Deep Orange
        case 'REFERRED_BACK':
        case 'NEEDS_REVISION': return '#FF5722'; // Deep Orange
        case 'AUTHORIZED_SCHEDULE': return '#009688'; // Teal
        case 'ASSESSMENT_DRAFT': return '#607D8B'; // Blue Grey
        case 'FIELD_ASSESSMENT_APPROVED': return '#795548'; // Brown
        default: return '#9E9E9E'; // Grey
      }
    });
  }



  getStatusColor(status: string): string {
    switch (status.toLowerCase()) {
      case 'approved': case 'active': return 'primary';
      case 'pending review': case 'pending payment': return 'warn';
      case 'under assessment': return 'accent';
      default: return 'primary';
    }
  }

  getStatusBadgeClass(status: string): string {
    const baseClasses = 'px-2 py-1 text-xs font-medium rounded-full';
    switch (status?.toLowerCase()) {
      case 'approved': case 'active':
        return `${baseClasses} bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200`;
      case 'pending review': case 'pending payment': case 'pending':
        return `${baseClasses} bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200`;
      case 'under assessment': case 'in review':
        return `${baseClasses} bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200`;
      case 'rejected': case 'declined':
        return `${baseClasses} bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200`;
    }
  }

  navigateToApplications() {
    this.router.navigate(['/my-applications']);
  }

  navigateToLicenses() {
    this.router.navigate(['/my-applications/my-licenses']);
  }

  applyForPermit() {
    this.router.navigate(['/home']);
  }

  ngOnDestroy() {
    Object.values(this.charts).forEach((chart: any) => {
      if (chart) chart.destroy();
    });
    this.cacheSubscriptions.forEach(subscription => {
      if (subscription) subscription.unsubscribe();
    });
  }
}
