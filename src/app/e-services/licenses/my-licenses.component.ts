import {Component, OnInit} from '@angular/core';
import {CoreLicense} from "../../shared/schema/core-license";
import {CoreLicenseService} from "../../shared/services/core-license.service";
import {NotificationService} from "../../shared/services/notification.service";
import {AuthService} from "../../shared/services/auth.service";
import {MatTableModule} from '@angular/material/table';
import {MatButtonModule} from '@angular/material/button';
import {MatIconModule} from '@angular/material/icon';
import {MatProgressSpinnerModule} from '@angular/material/progress-spinner';
import {MatTooltipModule} from '@angular/material/tooltip';
import {DatePipe, CommonModule} from '@angular/common';
import {MatDialog} from '@angular/material/dialog';
// import {InvoicePreviewDialogComponent} from '../dialogs/invoice-preview-dialog.component';
import {ExpirationDialogComponent} from './expiration-dialog.component';
import {COMMON_MODULES} from "../../custom-material/custom-material.module";
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatInputModule} from '@angular/material/input';
import {MatSelectModule} from '@angular/material/select';
import {MatDatepickerModule} from '@angular/material/datepicker';
import {MatNativeDateModule} from '@angular/material/core';
import {MatCheckboxModule} from '@angular/material/checkbox';
import {FormsModule} from '@angular/forms';
import {MatCardModule} from '@angular/material/card';
import {MatMenuModule} from '@angular/material/menu';
import {MatBadgeModule} from '@angular/material/badge';
import {MatTabsModule} from '@angular/material/tabs';
import {LicensePricingComponent} from '../admin/license-pricing/license-pricing.component';
import {FinancialTransactionsComponent} from '../admin/financial-transactions/financial-transactions.component';
import {InvoicePreviewDialogComponent} from '../my-applications/dialogs/invoice-preview-dialog.component';
import {TransferInfoDialogComponent} from './transfer-info-dialog.component';

@Component({
  selector: 'app-my-licenses',
  standalone: true,
  imports: [
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
    DatePipe,
    CommonModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatCheckboxModule,
    MatCardModule,
    MatMenuModule,
    MatBadgeModule,
    MatTabsModule,
    LicensePricingComponent,
    FinancialTransactionsComponent,
    COMMON_MODULES
  ],
  templateUrl: './my-licenses.component.html',
  styleUrl: './my-licenses.component.scss'
})
export class MyLicensesComponent implements OnInit {
  data: any[] = [];
  filteredData: any[] = [];
  loading: boolean = false;
  displayedColumns: string[] = ['icon', 'licenseNumber', 'licenseType', 'ownerName', 'ownerEmail', 'dateIssued', 'expirationDate', 'status'];
  applicantDisplayedColumns: string[] = ['icon', 'licenseNumber', 'licenseType', 'dateIssued', 'expirationDate', 'licenseStatus', 'status', 'actions'];
  managerDisplayedColumns: string[] = ['icon', 'licenseNumber', 'licenseType', 'ownerName', 'ownerEmail', 'dateIssued', 'expirationDate', 'licenseStatus', 'dateRenewed', 'status', 'actions'];
  isLicenseManager: boolean = false;

  // Filter properties
  searchText: string = '';
  selectedLicenseType: string = '';
  showExpiredOnly: boolean = false;
  dateIssuedFrom: Date | null = null;
  dateIssuedTo: Date | null = null;
  licenseTypes: string[] = [];
  expiryYears: number | null = null;
  expiryMonths: number | null = null;
  expiryDays: number | null = null;

  constructor(private applicationService: CoreLicenseService,
              private notificationService: NotificationService,
              private authService: AuthService,
              private dialog: MatDialog) {
  }

  ngOnInit(): void {
    this.loadData();
  }

  loadData(dateFrom?: Date | null, dateTo?: Date | null): void {
    this.loading = true;

    // Check if current user role is applicant
    const currentUser = this.authService.getCurrentUser();
    const isApplicant = currentUser && currentUser.sysUserGroup?.name?.toLowerCase() === 'applicant';
    this.isLicenseManager = currentUser && currentUser.sysUserGroup.name.toLowerCase() == "licensing_manager";

    // Build query parameters with date and expiry filters
    const params: any = {
      columns: ["licenseNumber", "dateIssued"]
    };

    if (dateFrom) {
      params.dateFrom = this.formatDateForBackend(dateFrom);
    }
    if (dateTo) {
      params.dateTo = this.formatDateForBackend(dateTo);
    }
    if (this.expiryYears) {
      params.expiryYears = this.expiryYears;
    }
    if (this.expiryMonths) {
      params.expiryMonths = this.expiryMonths;
    }
    if (this.expiryDays) {
      params.expiryDays = this.expiryDays;
    }

    // Use getMyLicenses for both applicant and manager (backend handles the logic)
    const licensePromise = isApplicant
      ? this.applicationService.getMyLicenses(params)
      : this.applicationService.getLicenses(params);

    licensePromise.then((data: any[]) => {
      this.data = data || [];
      console.clear()
      console.log("data", data)
      this.filteredData = [...this.data];
      this.extractLicenseTypes();

      // Set appropriate columns based on user role
      if (this.isLicenseManager) {
        this.displayedColumns = this.managerDisplayedColumns;
      } else if (isApplicant) {
        this.displayedColumns = this.applicantDisplayedColumns;
      } else {
        // Default for other roles (e.g., admin, licensing officers) - same as applicant columns
        this.displayedColumns = this.applicantDisplayedColumns;
      }

      this.loading = false;
    }).catch(error => {
      console.error('Error loading licenses:', error);
      this.data = [];
      this.filteredData = [];
      this.notificationService.coreError('Error', 'Failed to load licenses. Please check your connection or contact support.');
      this.loading = false;
    });
  }

  async action(obj: { action: string, row: any }) {
    const element: CoreLicense = obj.row as CoreLicense;
    if (obj.action === 'download') {
      await this.checkLicensePaymentStatus(element);
    }
  }

  async handleLicenseAction(license: any): Promise<void> {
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
      // Normal license action (existing behavior)
      await this.action({action: 'download', row: license});
    }
  }

  showTransferDialog(transferInfo: any): void {
    this.dialog.open(TransferInfoDialogComponent, {
      width: '500px',
      data: transferInfo
    });
  }

  downloadLicense(license: CoreLicense) {
    const dialogRef = this.dialog.open(InvoicePreviewDialogComponent, {
      width: '900px',
      maxWidth: '95vw',
      data: {
        application: license.coreLicenseApplication,
        license: license,
        invoiceUrl: '',
        invoiceType: 'license'
      }
    });

    dialogRef.afterClosed().subscribe(async (result) => {
      if (result === 'download') {
        console.log('License download requested');
        this.notificationService.coreSuccess('Download', 'License download started');
        // Actual download implementation will be handled here
      }
    });
  }

  extractLicenseTypes(): void {
    const types = this.data
      .map(license => license.coreLicenseApplication?.coreLicenseType?.name)
      .filter((type, index, array) => type && array.indexOf(type) === index);
    this.licenseTypes = types as string[];
  }

  applyFilters(): void {
    let filtered = [...this.data];

    // Search filter (license number or username)
    if (this.searchText.trim()) {
      const searchLower = this.searchText.toLowerCase();
      filtered = filtered.filter(license =>
          license.licenseNumber?.toLowerCase().includes(searchLower)
        // license.coreLicenseApplication?.ownerName?.toLowerCase().includes(searchLower)
      );
    }

    // License type filter
    if (this.selectedLicenseType) {
      filtered = filtered.filter(license =>
        license.coreLicenseApplication?.coreLicenseType?.name === this.selectedLicenseType
      );
    }

    // Expired filter
    if (this.showExpiredOnly) {
      const today = new Date();
      filtered = filtered.filter(license => {
        if (!license.expirationDate) return false;
        const expDate = new Date(license.expirationDate);
        return expDate < today;
      });
    }

    // Expiry duration filter
    if (this.expiryYears || this.expiryMonths || this.expiryDays) {
      const today = new Date();
      const targetDate = new Date(today);
      
      if (this.expiryYears) targetDate.setFullYear(targetDate.getFullYear() + this.expiryYears);
      if (this.expiryMonths) targetDate.setMonth(targetDate.getMonth() + this.expiryMonths);
      if (this.expiryDays) targetDate.setDate(targetDate.getDate() + this.expiryDays);
      
      filtered = filtered.filter(license => {
        if (!license.expirationDate) return false;
        const expDate = new Date(license.expirationDate);
        return expDate <= targetDate;
      });
    }

    // Date issued range filter
    if (this.dateIssuedFrom) {
      filtered = filtered.filter(license => {
        if (!license.dateIssued) return false;
        const issueDate = new Date(license.dateIssued);
        return issueDate >= this.dateIssuedFrom!;
      });
    }

    if (this.dateIssuedTo) {
      filtered = filtered.filter(license => {
        if (!license.dateIssued) return false;
        const issueDate = new Date(license.dateIssued);
        return issueDate <= this.dateIssuedTo!;
      });
    }

    this.filteredData = filtered;
  }

  clearFilters(): void {
    this.searchText = '';
    this.selectedLicenseType = '';
    this.showExpiredOnly = false;
    this.dateIssuedFrom = null;
    this.dateIssuedTo = null;
    this.expiryYears = null;
    this.expiryMonths = null;
    this.expiryDays = null;
    this.filteredData = [...this.data];
    this.loadData();
  }

  onSearchChange(): void {
    this.applyFilters();
  }

  onLicenseTypeChange(): void {
    this.applyFilters();
  }

  onExpiredToggle(): void {
    this.applyFilters();
  }

  onDateChange(): void {
    this.applyFilters();
  }

  onExpiryDurationChange(): void {
    this.applyFilters();
  }

  deepSearch(): void {
    console.log('Deep Search - Backend Filtering:', {
      dateFrom: this.dateIssuedFrom,
      dateTo: this.dateIssuedTo,
      expiryYears: this.expiryYears,
      expiryMonths: this.expiryMonths,
      expiryDays: this.expiryDays
    });

    if (!this.dateIssuedFrom && !this.dateIssuedTo && !this.expiryYears && !this.expiryMonths && !this.expiryDays) {
      this.notificationService.coreError('Error', 'Please select at least one filter for deep search.');
      return;
    }

    // Reload data from backend with filters
    this.loadData(this.dateIssuedFrom, this.dateIssuedTo);
  }

  formatDateForBackend(date: Date): string {
    // Format: YYYY-MM-DD
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  getActiveFiltersCount(): number {
    let count = 0;

    if (this.selectedLicenseType) count++;
    if (this.showExpiredOnly) count++;
    if (this.dateIssuedFrom) count++;
    if (this.dateIssuedTo) count++;
    if (this.expiryYears || this.expiryMonths || this.expiryDays) count++;

    return count;
  }

  getLicenseIcon(license: CoreLicense): string {
    const licenseType = license.coreLicenseApplication?.coreLicenseType?.name?.toLowerCase();

    // Ground Water License types
    if (licenseType?.includes('ground water')) {
      return 'water_drop';
    }

    // Surface Water License types
    if (licenseType?.includes('surface water')) {
      return 'waves';
    }

    // Effluent Discharge Permit types
    if (licenseType?.includes('effluent discharge')) {
      return 'science';
    }

    // Drilling Permit types
    if (licenseType?.includes('drilling')) {
      return 'engineering';
    }

    // Borehole Construction/related permits
    if (licenseType?.includes('borehole')) {
      return 'build';
    }

    // Provisional license
    if (licenseType?.includes('provisional')) {
      return 'pending';
    }

    // Transfer licenses (any type)
    if (licenseType?.includes('transfer')) {
      return 'swap_horiz';
    }

    // Renewal licenses (any type)
    if (licenseType?.includes('renewal')) {
      return 'refresh';
    }

    // Variation licenses (any type)
    if (licenseType?.includes('variation')) {
      return 'tune';
    }

    // Relocation permits
    if (licenseType?.includes('relocation')) {
      return 'place';
    }

    // Rehabilitation permits
    if (licenseType?.includes('rehabilitation')) {
      return 'build_circle';
    }

    return 'description';
  }

  getLicenseColor(license: CoreLicense): string {
    const licenseType = license.coreLicenseApplication?.coreLicenseType?.name?.toLowerCase();

    // Priority order: Action type first, then resource type

    // Action-based colors (higher priority)
    if (licenseType?.includes('transfer')) {
      return '#9C27B0'; // Purple
    }

    if (licenseType?.includes('renewal')) {
      return '#00BCD4'; // Cyan
    }

    if (licenseType?.includes('variation')) {
      return '#E91E63'; // Pink
    }

    if (licenseType?.includes('relocation')) {
      return '#FF5722'; // Deep Orange
    }

    if (licenseType?.includes('rehabilitation')) {
      return '#8BC34A'; // Light Green
    }

    if (licenseType?.includes('provisional')) {
      return '#FFC107'; // Amber
    }

    // Resource-based colors (for "New" licenses and others)
    if (licenseType?.includes('ground water')) {
      return '#4CAF50'; // Green
    }

    if (licenseType?.includes('surface water')) {
      return '#2196F3'; // Blue
    }

    if (licenseType?.includes('effluent discharge')) {
      return '#FF9800'; // Orange
    }

    if (licenseType?.includes('drilling')) {
      return '#795548'; // Brown
    }

    if (licenseType?.includes('borehole')) {
      return '#607D8B'; // Blue Grey
    }

    return '#9E9E9E'; // Grey (default)
  }

  getLicenseIconClass(license: CoreLicense): string {
    return 'license-icon';
  }

  showDaysToExpire(license: CoreLicense): void {
    if (!license.expirationDate) {
      this.dialog.open(ExpirationDialogComponent, {
        width: '400px',
        data: {
          licenseNumber: license.licenseNumber,
          expirationDate: null,
          daysToExpire: 0,
          message: 'This license does not have an expiration date set.'
        }
      });
      return;
    }

    const today = new Date();
    const expirationDate = new Date(license.expirationDate);
    const timeDifference = expirationDate.getTime() - today.getTime();
    const daysDifference = Math.ceil(timeDifference / (1000 * 3600 * 24));

    const message = this.formatTimeRemaining(daysDifference);

    this.dialog.open(ExpirationDialogComponent, {
      width: '400px',
      data: {
        licenseNumber: license.licenseNumber,
        expirationDate: license.expirationDate,
        daysToExpire: daysDifference,
        message: message
      }
    });
  }

  private formatTimeRemaining(days: number): string {
    if (days === 0) {
      return 'This license expires today!';
    }

    if (days < 0) {
      const expiredDays = Math.abs(days);
      const expiredFormat = this.formatDuration(expiredDays);
      return `This license expired ${expiredFormat} ago.`;
    }

    const futureFormat = this.formatDuration(days);
    return `This license expires in ${futureFormat}.`;
  }

  private formatDuration(totalDays: number): string {
    let years = Math.floor(totalDays / 365);
    let remainingAfterYears = totalDays % 365;
    let months = Math.floor(remainingAfterYears / 30);
    let remainingAfterMonths = remainingAfterYears % 30;
    let weeks = Math.floor(remainingAfterMonths / 7);
    let days = remainingAfterMonths % 7;

    // Convert 12+ months to years
    if (months >= 12) {
      years += Math.floor(months / 12);
      months = months % 12;
    }

    // Convert 4+ weeks to months (approximately)
    if (weeks >= 4 && years === 0) {
      months += Math.floor(weeks / 4);
      weeks = weeks % 4;
    }

    const parts: string[] = [];

    if (years > 0) {
      parts.push(`${years} ${years === 1 ? 'year' : 'years'}`);
    }

    if (months > 0) {
      parts.push(`${months} ${months === 1 ? 'month' : 'months'}`);
    }

    if (weeks > 0 && years === 0) { // Only show weeks if no years
      parts.push(`${weeks} ${weeks === 1 ? 'week' : 'weeks'}`);
    }

    if (days > 0 && years === 0 && months === 0) { // Only show days if no years or months
      parts.push(`${days} ${days === 1 ? 'day' : 'days'}`);
    }

    // Handle edge cases
    if (parts.length === 0) {
      if (totalDays === 1) {
        return '1 day';
      } else if (totalDays < 7) {
        return `${totalDays} days`;
      } else if (totalDays < 30) {
        const weeksOnly = Math.floor(totalDays / 7);
        const daysOnly = totalDays % 7;
        if (daysOnly === 0) {
          return `${weeksOnly} ${weeksOnly === 1 ? 'week' : 'weeks'}`;
        } else {
          return `${weeksOnly} ${weeksOnly === 1 ? 'week' : 'weeks'} ${daysOnly} ${daysOnly === 1 ? 'day' : 'days'}`;
        }
      }
    }

    // Join parts with appropriate connectors
    if (parts.length === 1) {
      return parts[0];
    } else if (parts.length === 2) {
      return parts.join(' ');
    } else {
      return parts.slice(0, -1).join(' ') + ' ' + parts[parts.length - 1];
    }
  }

  async checkLicensePaymentStatus(license: CoreLicense): Promise<void> {

    // Check if the license application has payment information
    const application = license.coreLicenseApplication;
    if (!application || !license.id) {
      console.log('No application or license ID, showing payment required');
      this.showPaymentRequiredMessage();
      return;
    }

    // Check if license fees have been paid for approved applications
    const applicationStatus = application.coreApplicationStatus?.name?.toLowerCase();
    console.log('Application status:', applicationStatus);

    if (applicationStatus === 'approved') {
      try {
        console.log('Calling getLicenseData for license:', license.id);
        const response = await this.applicationService.getLicenseData(Number(license.id));
        console.log('getLicenseData response:', response);

        // If license is available without payment/verification issues, proceed with download
        if (response && !response.paymentRequired && !response.verificationPending) {
          console.log('Payment verified, proceeding with download');
          this.downloadLicense(license);
        } else {
          console.log('Payment required or verification pending', {
            paymentRequired: response?.paymentRequired,
            verificationPending: response?.verificationPending
          });
          this.showPaymentRequiredMessage();
        }
      } catch (error) {
        console.error('Error checking license payment status:', error);
        this.showPaymentRequiredMessage();
      }
    } else {
      console.log('Application not approved, showing payment required');
      this.showPaymentRequiredMessage();
    }
  }

  showPaymentRequiredMessage(): void {
    this.notificationService.coreError('Payment Required', 'License needs to be paid for, to be able to download.');
  }

  getOwnerName(license: any): string {
    // First try direct license fields (new structure)
    const firstName = license.firstName || '';
    const lastName = license.lastName || '';
    if (firstName || lastName) {
      return `${firstName} ${lastName}`.trim();
    }

    // Fallback to nested sysUserAccount (old structure)
    const userAccount = license.coreLicenseApplication?.sysUserAccount;
    if (userAccount) {
      const userFirstName = userAccount.firstName || '';
      const userLastName = userAccount.lastName || '';
      return `${userFirstName} ${userLastName}`.trim() || 'Unknown';
    }

    return 'Unknown';
  }

  getOwnerEmail(license: any): string {
    // First try direct license field (new structure)
    if (license.emailAddress) {
      return license.emailAddress;
    }

    // Fallback to nested sysUserAccount (old structure)
    const userAccount = license.coreLicenseApplication?.sysUserAccount;
    return userAccount?.emailAddress || 'N/A';
  }

  getCleanLicenseType(licenseTypeName: string): string {
    if (!licenseTypeName) return 'Unknown License Type';

    return licenseTypeName
      .replace('New ', '')
      .replace('Renewal of ', '')
      .replace('Renewal ', '')
      .replace('Transfer ', '')
      .replace(' variation', ' (Variation)');
  }
}
