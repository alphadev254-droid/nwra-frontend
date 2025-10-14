import {Component, OnInit} from '@angular/core';
import {CommonModule} from '@angular/common';
import {COMMON_MODULES} from '../../custom-material/custom-material.module';
import {CoreLicenseService} from '../../shared/services/core-license.service';
import {NotificationService} from '../../shared/services/notification.service';
import {AuthService} from '../../shared/services/auth.service';
import {MatDialog} from '@angular/material/dialog';
import {TransferInfoDialogComponent} from './transfer-info-dialog.component';
import {InvoicePreviewDialogComponent} from '../my-applications/dialogs/invoice-preview-dialog.component';

@Component({
  selector: 'app-licenses',
  imports: [CommonModule, ...COMMON_MODULES],
  templateUrl: './licenses.html',
  styleUrl: './licenses.css'
})
export class Licenses implements OnInit {
  isLoading = true;
  isLicenseManager: boolean = false;
  isManagementRole: boolean = false;
  selectedLicenseType = 'all';
  selectedStatus = 'all';
  searchQuery = '';
  dateFrom: Date | null = null;
  dateTo: Date | null = null;
  expiryYears: number | null = null;
  expiryMonths: number | null = null;
  expiryDays: number | null = null;
  selectedExpiryDuration = '';
  licenses: any[] = [];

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

    // Check if user has management/administrative role
    const userRole = currentUser?.sysUserGroup?.name?.toLowerCase() || '';
    this.isManagementRole = ['licensing_manager', 'license_manager', 'licensing manager',
                             'admin', 'drs', 'ceo', 'senior_licensing_officer',
                             'senior licensing officer', 'senior_license_officer', 'accountant'].includes(userRole);

    // Build query parameters with date and expiry filters
    const params: any = {
      columns: ["licenseNumber", "dateIssued"]
    };

    if (this.dateFrom) {
      params.dateFrom = this.formatDateForBackend(this.dateFrom);
    }
    if (this.dateTo) {
      params.dateTo = this.formatDateForBackend(this.dateTo);
    }
    if (this.expiryYears !== null && this.expiryYears > 0) {
      params.expiryYears = this.expiryYears;
    }
    if (this.expiryMonths !== null && this.expiryMonths > 0) {
      params.expiryMonths = this.expiryMonths;
    }
    if (this.expiryDays !== null && this.expiryDays > 0) {
      params.expiryDays = this.expiryDays;
    }

    // Use getMyLicenses for both applicant and manager (backend handles the logic)
    const licensePromise = this.applicationService.getLicenses(params);

    licensePromise.then((data: any[]) => {
      console.log("=== LICENSE DATA RECEIVED ===");
      console.log("Raw data:", data);

      this.licenses = data || [];

      // Debug: Log the first license to check field names
      if (this.licenses.length > 0) {
        console.log("First license sample:", this.licenses[0]);
        console.log("First license firstName:", this.licenses[0].firstName);
        console.log("First license lastName:", this.licenses[0].lastName);
        console.log("First license emailAddress:", this.licenses[0].emailAddress);
      }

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
      search: this.searchQuery,
      dateFrom: this.dateFrom,
      dateTo: this.dateTo
    });
    // Reload data with filters
    this.loadData();
  }

  deepSearch(): void {
    console.log('Deep Search - Backend Filtering:', {
      dateFrom: this.dateFrom,
      dateTo: this.dateTo,
      expiryYears: this.expiryYears,
      expiryMonths: this.expiryMonths,
      expiryDays: this.expiryDays
    });

    const hasDateFilter = this.dateFrom || this.dateTo;
    const hasExpiryFilter = this.expiryYears || this.expiryMonths || this.expiryDays;

    if (!hasDateFilter && !hasExpiryFilter) {
      this.notificationService.coreError('Error', 'Please select at least one date or expiry filter for deep search.');
      return;
    }

    // Force reload from backend with filters
    this.loadData();
  }

  onExpiryDurationChange(): void {
    // Clear the dropdown when manual input is used
    this.selectedExpiryDuration = '';
  }

  clearFilters(): void {
    this.selectedLicenseType = 'all';
    this.selectedStatus = 'all';
    this.searchQuery = '';
    this.dateFrom = null;
    this.dateTo = null;
    this.expiryYears = null;
    this.expiryMonths = null;
    this.expiryDays = null;
    this.selectedExpiryDuration = '';
    this.loadData();
  }

  hasActiveFilters(): boolean {
    return this.dateFrom !== null || this.dateTo !== null ||
           this.expiryYears !== null || this.expiryMonths !== null || this.expiryDays !== null ||
           this.searchQuery !== '' || this.selectedLicenseType !== 'all' ||
           this.selectedStatus !== 'all';
  }

  formatDateForBackend(date: Date): string {
    // Format: YYYY-MM-DD
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  async viewLicense(license: any): Promise<void> {
    // Check if license status is transferred
    if (license.status?.toLowerCase() === 'transferred') {
      // Call transfer info endpoint
      try {
        const transferInfo = await this.applicationService.getLicenseTransferInfo(license.id);
        this.showTransferDialog(transferInfo);
      } catch (error) {
        console.error('Error getting transfer info:', error);
        this.notificationService.coreError('Error', 'Failed to load transfer information.');
      }
    } else {
      // Normal license view - open license preview dialog
      const dialogRef = this.dialog.open(InvoicePreviewDialogComponent, {
        width: '900px',
        maxWidth: '95vw',
        data: {
          application: license.coreLicenseApplication,
          license: license,
          invoiceType: 'license'
        }
      });
    }
  }

  showTransferDialog(transferInfo: any): void {
    this.dialog.open(TransferInfoDialogComponent, {
      width: '500px',
      data: transferInfo
    });
  }

  // Helper methods for template data formatting
  getFullName(license: any): string {
    if (!license.firstName && !license.lastName) {
      return 'N/A';
    }
    return `${license.firstName || ''} ${license.lastName || ''}`.trim();
  }

  getLicenseTypeDisplay(licenseTypeName: string): string {
    if (!licenseTypeName) return 'Unknown License Type';

    // Clean up license type names for display
    return licenseTypeName
      .replace('New ', '')
      .replace('Renewal of ', '')
      .replace('Transfer ', '')
      .replace(' variation', ' (Variation)');
  }

  getStatusDisplay(status: string): string {
    if (!status) return 'Unknown';

    switch (status.toUpperCase()) {
      case 'ACTIVE': return 'Active';
      case 'VARIED': return 'Varied';
      case 'TRANSFERRED': return 'Transferred';
      case 'RENEWED': return 'Renewed';
      case 'EXPIRED': return 'Expired';
      case 'SUSPENDED': return 'Suspended';
      default: return status;
    }
  }

  getStatusBadgeClass(status: string): string {
    if (!status) return 'bg-gray-100 text-gray-800';

    switch (status.toUpperCase()) {
      case 'ACTIVE':
        return 'bg-green-100 text-green-800';
      case 'VARIED':
        return 'bg-blue-100 text-blue-800';
      case 'TRANSFERRED':
        return 'bg-orange-100 text-orange-800';
      case 'RENEWED':
        return 'bg-purple-100 text-purple-800';
      case 'EXPIRED':
        return 'bg-red-100 text-red-800';
      case 'SUSPENDED':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }

  formatDate(dateString: string): string {
    if (!dateString) return 'N/A';

    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch (error) {
      return dateString;
    }
  }

  getExpiryDateClass(expirationDate: string): string {
    if (!expirationDate) return '';

    const expiry = new Date(expirationDate);
    const today = new Date();
    const daysDiff = Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 3600 * 24));

    if (daysDiff < 0) {
      return 'text-red-600 font-medium'; // Expired
    } else if (daysDiff <= 30) {
      return 'text-orange-600 font-medium'; // Expiring soon
    } else if (daysDiff <= 90) {
      return 'text-yellow-600'; // Expiring in 3 months
    }
    return ''; // Normal
  }

  getParentLicenseAction(license: any): string {
    if (!license.parentLicenseId) return '';

    const licenseType = license.coreLicenseApplication?.coreLicenseType?.name || '';

    if (licenseType.includes('variation')) {
      return 'Variation';
    } else if (licenseType.includes('Transfer')) {
      return 'Transfer';
    } else if (licenseType.includes('Renewal')) {
      return 'Renewal';
    }
    return 'Modified';
  }
}
