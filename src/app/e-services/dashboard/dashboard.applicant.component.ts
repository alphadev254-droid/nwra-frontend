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
import { Router } from '@angular/router';
import { Chart, registerables } from 'chart.js';
import { forkJoin } from 'rxjs';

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
  loading = true;
  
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

  constructor(
    private authService: AuthService,
    private dashboardService: DashboardService,
    private router: Router
  ) {}

  ngOnInit() {
    this.currentUser = this.authService.getCurrentUser();
    this.loadDashboardData();
  }

  loadDashboardData() {
    this.loading = true;
    
    // Load all dashboard data in parallel
    forkJoin({
      dashboard: this.dashboardService.getRoleDashboardData(),
      applications: this.dashboardService.getMyApplications(0, 10),
      licenses: this.dashboardService.getMyLicenses(),
      quickActions: this.dashboardService.getQuickActions()
    }).subscribe({
      next: (data) => {
        this.processDashboardData(data);
        this.loading = false;
        setTimeout(() => {
          this.initializeCharts();
        }, 100);
      },
      error: (error) => {
        console.error('Error loading dashboard data:', error);
        this.loading = false;
        // Keep default values if API fails
      }
    });
  }

  processDashboardData(data: any) {
    // Process main dashboard data
    if (data.dashboard && data.dashboard.data) {
      const dashData = data.dashboard.data;
      this.dashboardData = {
        myApplications: dashData.myApplications || 0,
        pendingApplications: dashData.myPendingApplications || 0,
        approvedApplications: dashData.myApprovedApplications || 0,
        activeLicenses: dashData.myActiveLicenses || 0
      };
      
      this.applicationStatusDistribution = dashData.applicationStatusDistribution || {};

    }

    // Process applications data
    if (data.applications) {
      this.myApplications = data.applications.applications || [];
    }

    // Process licenses data - comes directly from /licenses/my-licenses
    if (data.licenses) {
      this.myLicenses = data.licenses || [];

    }

    // Process quick actions data
    if (data.quickActions) {
      this.quickActions = data.quickActions.quickActions || [];
    }
  }

  initializeCharts() {
    this.createApplicationStatusChart();

  }

  createApplicationStatusChart() {
    const ctx = document.getElementById('applicantStatusChart') as HTMLCanvasElement;
    if (ctx) {
      // Use real data from API
      const labels = Object.keys(this.applicationStatusDistribution);
      const data = Object.values(this.applicationStatusDistribution);
      const colors = this.generateColors(labels.length);

      // Fallback to default data if no real data
      const finalLabels = labels.length > 0 ? labels : ['No Applications'];
      const finalData = data.length > 0 ? data : [1];
      const finalColors = labels.length > 0 ? colors : ['#e0e0e0'];

      this.charts.status = new Chart(ctx, {
        type: 'bar',
        data: {
          labels: finalLabels,
          datasets: [{
            label: 'Applications',
            data: finalData,
            backgroundColor: finalColors,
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



  getStatusColor(status: string): string {
    switch (status.toLowerCase()) {
      case 'approved': case 'active': return 'primary';
      case 'pending review': case 'pending payment': return 'warn';
      case 'under assessment': return 'accent';
      default: return 'primary';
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
  }
}