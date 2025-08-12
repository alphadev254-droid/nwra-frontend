import {Component, OnInit} from '@angular/core';
import {CommonModule} from '@angular/common';
import {COMMON_MODULES} from '../../custom-material/custom-material.module';
import {CoreLicenseService} from '../../shared/services/core-license.service';
import {NotificationService} from '../../shared/services/notification.service';
import {AuthService} from '../../shared/services/auth.service';
import {MatDialog} from '@angular/material/dialog';

@Component({
  selector: 'app-licenses',
  imports: [CommonModule, ...COMMON_MODULES],
  templateUrl: './licenses.html',
  styleUrl: './licenses.css'
})
export class Licenses implements OnInit {
  isLoading = true;
  isLicenseManager: boolean = false;
  selectedLicenseType = 'all';
  selectedStatus = 'all';
  searchQuery = '';

  licenseTypes = [
    {value: 'all', label: 'All Types'},
    {value: 'surface', label: 'Surface Water'},
    {value: 'groundwater', label: 'Groundwater'},
    {value: 'borehole', label: 'Borehole Drilling'},
    {value: 'effluent', label: 'Effluent Discharge'}
  ];

  statusOptions = [
    {value: 'all', label: 'All Status'},
    {value: 'active', label: 'Active'},
    {value: 'expired', label: 'Expired'},
    {value: 'expiring', label: 'Expiring Soon'},
    {value: 'suspended', label: 'Suspended'}
  ];

  constructor(private applicationService: CoreLicenseService,
              private notificationService: NotificationService,
              private authService: AuthService,
              private dialog: MatDialog) {
  }

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.isLoading = true;

    // Check if current user role is applicant
    const currentUser = this.authService.getCurrentUser();
    const isApplicant = currentUser && currentUser.sysUserGroup?.name?.toLowerCase() === 'applicant';
    let isLicenseManager = currentUser && currentUser.sysUserGroup.name.toLowerCase() == "licensing_manager";
    // Use getMyLicenses for both applicant and manager (backend handles the logic)
    const licensePromise = this.applicationService.getLicenses({
      columns: ["licenseNumber", "dateIssued"]
    });

    licensePromise.then((data: any[]) => {
      console.log("e-data", data)
      // this.data = data || [];
      // console.log("data", data)
      // this.filteredData = [...this.data];
      // this.extractLicenseTypes();
      //
      // // Set appropriate columns based on user role
      // if (this.isLicenseManager) {
      //   this.displayedColumns = this.managerDisplayedColumns;
      // }

      this.isLoading = false;
    }).catch(error => {
      console.error('Error loading licenses:', error);
      // this.data = [];
      // this.filteredData = [];
      this.notificationService.coreError('Error', 'Failed to load licenses. Please check your connection or contact support.');
      this.isLoading = false;
    });
  }

  onFilter(): void {
    console.log('Filtering:', {
      type: this.selectedLicenseType,
      status: this.selectedStatus,
      search: this.searchQuery
    });
  }
}
