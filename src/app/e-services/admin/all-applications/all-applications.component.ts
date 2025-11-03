import {Component, OnInit} from '@angular/core';
import {CommonModule} from '@angular/common';
import {MatDialog} from '@angular/material/dialog';
import {SelectionModel} from '@angular/cdk/collections';
import {COMMON_MODULES} from '../../../custom-material/custom-material.module';
import {CoreLicenseApplicationService} from '../../../shared/services/core-license-application.service';
import {CoreLicenseTypeService} from '../../../shared/services/core-license-type.service';
import {NotificationService} from '../../../shared/services/notification.service';
import {environment} from '../../../../environments/environment';
import {ApplicationDetailsDialogComponent} from './application-details-dialog.component';
import {PaymentReceiptsDialogComponent} from './dialogs/payment-receipts-dialog.component';
import {EmailApplicantDialogComponent} from './dialogs/email-applicant-dialog.component';
import {StatusDetailsDialogComponent} from '../../my-applications/dialogs/status-details-dialog.component';
import {PaymentDetailsDialogComponent} from '../../my-applications/dialogs/payment-details-dialog.component';
import {RejectApplicationDialogComponent} from './dialogs/reject-application-dialog.component';
import {ApiService} from "../../../shared/services/api.service";
import {MatMenu, MatMenuContent, MatMenuItem, MatMenuTrigger} from "@angular/material/menu";
import {AuthService} from "../../../shared/services/auth.service";

@Component({
    selector: 'app-all-applications',
    standalone: true,
    imports: [CommonModule, ...COMMON_MODULES, MatMenu, MatMenuTrigger, MatMenuItem, MatMenuContent],
    templateUrl: './all-applications.component.html',
    styleUrl: './all-applications.component.scss'
})
export class AllApplicationsComponent implements OnInit {

    applications: any[] = [];
    filteredApplications: any[] = [];
    licenseTypes: any[] = [];
    loading: boolean = true;
    currentUserRole: string = '';

    // Pagination
    currentPage: number = 0;
    pageSize: number = 50;
    totalElements: number = 0;
    totalPages: number = 0;
    pageSizeOptions: number[] = [10, 25, 50, 100];

    // Table configuration
    displayedColumns: string[] = ['select', 'applicant', 'source', 'location', 'coordinates', 'purpose', 'licenseType', 'priority', 'status', 'payment', 'assessmentNotes', 'rentalQuantity', 'rentalRate', 'calculatedAnnualRental', 'date', 'actions'];
    selection = new SelectionModel<any>(true, []);

    // Filters
    selectedPaymentStatus: string = '';
    selectedLicenseType: string = '';
    selectedApplicationType: string = '';
    selectedUserRole: string = '';
    searchTerm: string = '';
    selectedApp: any = null;
    
    // Date filters
    dateFrom: Date | null = null;
    dateTo: Date | null = null;

    // Payment receipts dialog - properties removed since handled by MatDialog


    constructor(
        private applicationService: CoreLicenseApplicationService,
        private licenseTypeService: CoreLicenseTypeService,
        private apiService: ApiService,
        private notificationService: NotificationService,
        private dialog: MatDialog,
        private authService: AuthService
    ) {
    }

    async ngOnInit() {
        try {
            // Get current user role from authService
            const user = this.authService.getCurrentUser();
            console.log('🔍 Current user from authService:', user);
            this.currentUserRole = user?.sysUserGroup?.name?.toLowerCase() || '';
            console.log('✅ Current user role (lowercase):', this.currentUserRole);

            await this.loadLicenseTypes();
            await this.loadApplications();
        } catch (error) {
            console.error('Error loading data:', error);
            this.notificationService.error('Error', 'Failed to load applications');
        } finally {
            this.loading = false;
        }
    }

    async loadApplications() {
        try {
            this.loading = true;
            
            // Use paginated service
            const response = await this.applicationService.getAll(this.currentPage, this.pageSize);
            
            console.log('=== BACKEND RESPONSE RECEIVED ===');
            console.log('Full response:', response);
            console.log('Response type:', typeof response);
            console.log('Response.data exists:', response && response.data ? 'YES' : 'NO');
            
            // Handle paginated response - backend returns data in response.data
            if (response && response.data && Array.isArray(response.data)) {
                console.log('Processing response.data with', response.data.length, 'applications');
                this.applications = response.data.map((ap: any, index: number) => {
                    // Parse metadata
                    if (ap.applicationMetadata) {
                        try {
                            ap.metadata = JSON.parse(ap.applicationMetadata);
                            ap.type = ap.metadata.applicationType;
                        } catch (e) {
                            console.warn('Failed to parse applicationMetadata for app', ap.id, e);
                            ap.metadata = {};
                            ap.type = 'unknown';
                        }
                    } else {
                        ap.metadata = {};
                        ap.type = 'unknown';
                    }

                    // Debug logging for first application to see data structure
                    if (index === 0) {
                        console.log('=== FIRST APPLICATION DATA STRUCTURE ===');
                        console.log('Full application object:', ap);
                        console.log('clientInfo (raw):', ap.clientInfo);
                        console.log('locationInfo (raw):', ap.locationInfo);
                        console.log('applicationMetadata (raw):', ap.applicationMetadata);
                        console.log('metadata (parsed):', ap.metadata);

                        // Try parsing to show what's inside
                        try {
                            if (ap.clientInfo) {
                                const parsed = typeof ap.clientInfo === 'string' ? JSON.parse(ap.clientInfo) : ap.clientInfo;
                                console.log('clientInfo (parsed):', parsed);
                            }
                            if (ap.locationInfo) {
                                const parsed = typeof ap.locationInfo === 'string' ? JSON.parse(ap.locationInfo) : ap.locationInfo;
                                console.log('locationInfo (parsed):', parsed);
                            }
                        } catch (e) {
                            console.error('Error parsing JSON fields:', e);
                        }
                    }

                    return ap;
                });
                
                // Update pagination metadata
                this.totalElements = response.totalElements || 0;
                this.totalPages = response.totalPages || 0;
                this.currentPage = response.currentPage || 0;
            } else if (Array.isArray(response)) {
                // Fallback to old format if service returns array directly
                console.log('Processing direct array response with', response.length, 'applications');
                this.applications = response.map((ap: any) => {
                    if (ap.applicationMetadata) {
                        try {
                            ap.metadata = JSON.parse(ap.applicationMetadata);
                            ap.type = ap.metadata.applicationType;
                        } catch (e) {
                            console.warn('Failed to parse applicationMetadata for app', ap.id, e);
                            ap.metadata = {};
                            ap.type = 'unknown';
                        }
                    } else {
                        ap.metadata = {};
                        ap.type = 'unknown';
                    }
                    return ap;
                });
                this.totalElements = this.applications.length;
                this.totalPages = 1;
                this.currentPage = 0;
            } else {
                console.error('Unexpected response format:', response);
                this.applications = [];
                this.totalElements = 0;
                this.totalPages = 0;
                this.currentPage = 0;
            }


            this.filteredApplications = [...this.applications];
            
            // Log all fetched applications
            console.log('=== ALL APPLICATIONS PROCESSED SUCCESSFULLY ===');
            console.log('Total applications loaded:', this.applications.length);
            console.log('Pagination info:', {
                currentPage: this.currentPage,
                pageSize: this.pageSize,
                totalElements: this.totalElements,
                totalPages: this.totalPages
            });
            console.log('Sample application (first one):', this.applications.length > 0 ? this.applications[0] : 'No applications');
            console.log('All applications:', this.applications);
            
            // Log detailed info about each application
            if (this.applications.length > 0) {
                console.log('=== DETAILED APPLICATION INFO ===');
                this.applications.slice(0, 3).forEach((app, index) => {
                    console.log(`Application ${index + 1}:`, {
                        id: app.id,
                        applicantName: app.applicantName,
                        licenseType: app.licenseType,
                        status: app.status,
                        applicationDate: app.applicationDate,
                        formSpecificData: app.formSpecificData ? 'Present' : 'Not present',
                        metadata: app.metadata,
                        type: app.type,
                        hasApplicationMetadata: !!app.applicationMetadata
                    });
                });
                if (this.applications.length > 3) {
                    console.log(`... and ${this.applications.length - 3} more applications`);
                }
            } else {
                console.log('=== NO APPLICATIONS TO DISPLAY ===');
            }
        } catch (error) {
            console.error('=== ERROR LOADING APPLICATIONS ===');
            console.error('Error details:', error);
            console.error('Error message:', error instanceof Error ? error.message : 'Unknown error');
            console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace');
            
            // Set empty state on error
            this.applications = [];
            this.filteredApplications = [];
            this.totalElements = 0;
            this.totalPages = 0;
            this.currentPage = 0;
            
            throw error;
        } finally {
            this.loading = false;
        }
    }

    async loadLicenseTypes() {
        try {
            this.licenseTypes = await this.licenseTypeService.getAll();
        } catch (error) {
            console.error('Error loading license types:', error);
        }
    }

    applyFilters() {
        this.filteredApplications = this.applications.filter(app => {
            // Search term filter
            const searchMatch = !this.searchTerm ||
                app.applicantName?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                app.applicantEmail?.toLowerCase().includes(this.searchTerm.toLowerCase());

            const paymentMatch = !this.selectedPaymentStatus ||
                app.paymentStatus?.status?.toLowerCase() === this.selectedPaymentStatus.toLowerCase();

            const licenseMatch = !this.selectedLicenseType ||
                app.licenseType === this.selectedLicenseType;

            const applicationTypeMatch = !this.selectedApplicationType ||
                app.applicationType?.toLowerCase() === this.selectedApplicationType.toLowerCase();

            // Date filter (frontend only)
            let dateMatch = true;
            if (this.dateFrom || this.dateTo) {
                const appDate = new Date(app.applicationDate);
                if (this.dateFrom && appDate < this.dateFrom) {
                    dateMatch = false;
                }
                if (this.dateTo && appDate > this.dateTo) {
                    dateMatch = false;
                }
            }

            return searchMatch && paymentMatch && licenseMatch && applicationTypeMatch && dateMatch;
        });
    }

    clearFilters() {
        this.selectedPaymentStatus = '';
        this.selectedLicenseType = '';
        this.selectedApplicationType = '';
        this.selectedUserRole = '';
        this.searchTerm = '';
        this.dateFrom = null;
        this.dateTo = null;
        this.filteredApplications = [...this.applications];
        this.loadApplications();
    }

    getStatusColor(status: string): string {
        switch (status?.toLowerCase()) {
            case 'submitted':
                return '#28a745';
            case 'under_review':
                return '#ffc107';
            case 'approved':
                return '#007bff';
            case 'rejected':
                return '#dc3545';
            case 'paid':
                return '#28a745';
            case 'pending':
                return '#6c757d';
            default:
                return '#6c757d';
        }
    }

    getPaymentStatusColor(status: string): string {
        switch (status?.toLowerCase()) {
            case 'completed':
            case 'paid':
                return '#28a745';
            case 'pending':
                return '#ffc107';
            case 'failed':
                return '#dc3545';
            default:
                return '#6c757d';
        }
    }

    formatDate(dateString: string): string {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }

    formatCurrency(amount: number): string {
        if (!amount) return 'N/A';
        return `MWK ${new Intl.NumberFormat('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(amount)}`;
    }

    getApplicationTypeColor(applicationType: string): string {
        switch (applicationType?.toLowerCase()) {
            case 'new':
                return '#28a745';
            case 'renewal':
                return '#007bff';
            case 'transfer':
                return '#ffc107';
            case 'variation':
                return '#6f42c1';
            default:
                return '#6c757d';
        }
    }

    getApplicationTypeIcon(applicationType: string): string {
        switch (applicationType?.toLowerCase()) {
            case 'new':
                return 'fiber_new';
            case 'renewal':
                return 'autorenew';
            case 'transfer':
                return 'swap_horiz';
            case 'variation':
                return 'edit';
            default:
                return 'help_outline';
        }
    }

    getApplicationTypeLabel(applicationType: string): string {
        return applicationType?.toUpperCase() || 'N/A';
    }

    async viewApplication(application: any) {
        console.log('=== VIEWING APPLICATION (ADMIN) ===');
        console.log('Application:', application);
        
        const index = this.filteredApplications.findIndex(app => app.id === application.id);

        const dialogRef = this.dialog.open(ApplicationDetailsDialogComponent, {
            width: '95vw',
            maxWidth: '1200px',
            height: 'auto',
            maxHeight: '90vh',
            panelClass: 'application-details-dialog-container',
            data: {
                selectedApplication: application,
                currentApplicationIndex: index,
                filteredApplications: this.filteredApplications,
                loadingFormSpecificData: true
            }
        });

        // Set loading state immediately
        dialogRef.componentInstance.loadingFormSpecificData = true;

        // Fetch additional details after dialog opens
        try {
            const response = await fetch(`${environment.apiURL}/license-applications/${application.id}/details`, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });
            
            if (response.ok) {
                const details = await response.json();
                console.log('=== FORM SPECIFIC DATA FROM BACKEND (ADMIN) ===');
                console.log('Full details response:', details);
                console.log('Form specific data:', details.formSpecificData);
                console.log('Type of formSpecificData:', typeof details.formSpecificData);
                console.log('🧐 DEBUG: clientInfo from backend:', details.clientInfo);
                console.log('🧐 DEBUG: locationInfo from backend:', details.locationInfo);
                console.log('🧐 DEBUG: Type of clientInfo:', typeof details.clientInfo);
                console.log('🧐 DEBUG: Type of locationInfo:', typeof details.locationInfo);
                
                // Parse the data if it's a string
                const parsedData = typeof details.formSpecificData === 'string' 
                    ? JSON.parse(details.formSpecificData)
                    : details.formSpecificData;
                
                console.log('Parsed formSpecificData:', parsedData);
                console.log('Number of items:', Object.keys(parsedData || {}).length);
                
                // Update the dialog's selectedApplication, but don't overwrite existing data with null values
                dialogRef.componentInstance.selectedApplication = {
                    ...application,
                    formSpecificData: details.formSpecificData || application.formSpecificData,
                    // Only update clientInfo and locationInfo if backend returns non-null values
                    clientInfo: details.clientInfo || application.clientInfo,
                    locationInfo: details.locationInfo || application.locationInfo,
                    applicationMetadata: details.applicationMetadata || application.applicationMetadata,
                    // Add license fee fields
                    licenseFee: details.licenseFee !== undefined ? details.licenseFee : application.licenseFee,
                    licenseFeeSetByUserId: details.licenseFeeSetByUserId || application.licenseFeeSetByUserId,
                    licenseFeeSetDate: details.licenseFeeSetDate || application.licenseFeeSetDate
                };
                
                // Re-parse JSON fields to update the display
                dialogRef.componentInstance.parseJsonFields();
                console.log('FormSpecificData updated in admin dialog');
                console.log('License Fee Data loaded:', {
                    licenseFee: dialogRef.componentInstance.selectedApplication.licenseFee,
                    licenseFeeSetByUserId: dialogRef.componentInstance.selectedApplication.licenseFeeSetByUserId,
                    licenseFeeSetDate: dialogRef.componentInstance.selectedApplication.licenseFeeSetDate
                });
            }
        } catch (error) {
            console.warn('Could not load additional details:', error);
        } finally {
            // Stop loading state
            dialogRef.componentInstance.loadingFormSpecificData = false;
        }

        dialogRef.afterClosed().subscribe(result => {
            // Refresh applications table if action was completed
            if (result && result.success) {
                console.log('Action completed, refreshing applications table');
                this.loadApplications();
            }
        });
    }

    emailApplicant(application: any) {
        console.log('Emailing applicant:', application);

        const dialogRef = this.dialog.open(EmailApplicantDialogComponent, {
            width: '600px',
            maxWidth: '90vw',
            data: {application}
        });

        dialogRef.afterClosed().subscribe(async (emailData) => {
            if (emailData) {
                try {
                    const response = await this.apiService.post<any>(`/license-applications/send-email`, {
                        to: emailData.to,
                        subject: emailData.subject,
                        message: emailData.message,
                        applicationId: application.id
                    });

                    if (response) {
                        this.notificationService.success('Email', `Email sent successfully to ${emailData.to}`);
                    } else {
                        throw new Error('Failed to send email');
                    }
                } catch (error) {
                    console.error('Error sending email:', error);
                    this.notificationService.error('Error', 'Failed to send email');
                }
            }
        });
    }

    viewPaymentReceipts(application: any) {
        console.log('=== VIEWING PAYMENT RECEIPTS ===');
        console.log('Application:', application);

        const dialogRef = this.dialog.open(PaymentReceiptsDialogComponent, {
            width: '700px',
            maxWidth: '90vw',
            data: {
                application,
                paymentType: 'APPLICATION_FEE'
            }
        });

        dialogRef.afterClosed().subscribe(async (result) => {
            if (result === 'approved' || result === 'rejected') {
                await this.loadApplications(); // Refresh the list
            }
        });
    }

    hasLicensePaymentAwaitingVerification(application: any): boolean {
        // Check if application has license fee payment awaiting verification
        if (!application.payments || !Array.isArray(application.payments)) {
            return false;
        }
        
        return application.payments.some((payment: any) => 
            payment.coreFeesType?.name?.toLowerCase().includes('license') &&
            payment.paymentStatus === 'AWAITING_APPROVAL'
        );
    }

    hasApplicationPaymentAwaitingVerification(application: any): boolean {
        // console.log("app",application)
        // Check if application has application fee payment awaiting verification
        if (!application.payments || !Array.isArray(application.payments)) {
            return false;
        }
        
        return application.payments.some((payment: any) => 
            payment.coreFeesType?.name?.toLowerCase().includes('application') && 
            payment.paymentStatus === 'AWAITING_APPROVAL'
        );
    }

    viewLicensePaymentReceipts(application: any) {
        const dialogRef = this.dialog.open(PaymentReceiptsDialogComponent, {
            width: '700px',
            maxWidth: '90vw',
            data: {
                application,
                paymentType: 'LICENSE_FEE'
            }
        });

        dialogRef.afterClosed().subscribe(async (result) => {
            if (result === 'approved' || result === 'rejected') {
                await this.loadApplications(); // Refresh the list
            }
        });
    }

    setSelectedApp(app: any) {
        this.selectedApp = app;
    }

    getActiveFiltersCount(): number {
        let count = 0;
        if (this.selectedPaymentStatus) count++;
        if (this.selectedLicenseType) count++;
        if (this.selectedApplicationType) count++;
        if (this.selectedUserRole) count++;
        if (this.searchTerm) count++;
        if (this.dateFrom || this.dateTo) count++;
        return count;
    }

    onDateChange() {
        // Apply frontend filtering when dates change
        this.applyFilters();
    }

    async deepSearch() {
        if (!this.dateFrom && !this.dateTo) {
            return;
        }

        try {
            this.loading = true;
            
            // Format dates for API
            const dateFromStr = this.dateFrom ? this.formatDateForApi(this.dateFrom) : null;
            const dateToStr = this.dateTo ? this.formatDateForApi(this.dateTo) : null;
            
            // Call backend with date filters
            const response = await this.applicationService.getAllWithDateFilter(
                this.currentPage, 
                this.pageSize, 
                dateFromStr, 
                dateToStr
            );
            
            if (response && response.data && Array.isArray(response.data)) {
                this.applications = response.data.map((ap: any) => {
                    if (ap.applicationMetadata) {
                        try {
                            ap.metadata = JSON.parse(ap.applicationMetadata);
                            ap.type = ap.metadata.applicationType;
                        } catch (e) {
                            ap.metadata = {};
                            ap.type = 'unknown';
                        }
                    } else {
                        ap.metadata = {};
                        ap.type = 'unknown';
                    }
                    return ap;
                });
                
                this.totalElements = response.totalElements || 0;
                this.totalPages = response.totalPages || 0;
                this.currentPage = response.currentPage || 0;
            }
            
            this.filteredApplications = [...this.applications];
            
        } catch (error) {
            console.error('Deep search error:', error);
        } finally {
            this.loading = false;
        }
    }

    private formatDateForApi(date: Date): string {
        return date.toISOString().split('T')[0];
    }

    // Table selection methods
    isAllSelected() {
        const numSelected = this.selection.selected.length;
        const numRows = this.filteredApplications.length;
        return numSelected === numRows;
    }

    masterToggle() {
        this.isAllSelected()
            ? this.selection.clear()
            : this.filteredApplications.forEach(row => this.selection.select(row));
    }

    checkboxLabel(row?: any): string {
        if (!row) {
            return `${this.isAllSelected() ? 'deselect' : 'select'} all`;
        }
        return `${this.selection.isSelected(row) ? 'deselect' : 'select'} row ${row.position + 1}`;
    }

    showStatusDetails(application: any) {
        const dialogRef = this.dialog.open(StatusDetailsDialogComponent, {
            width: '500px',
            maxWidth: '90vw',
            data: {application}
        });

        dialogRef.afterClosed().subscribe(result => {
            // Handle dialog result if needed
        });
    }

    showPaymentDetails(application: any) {
        const dialogRef = this.dialog.open(PaymentDetailsDialogComponent, {
            width: '600px',
            maxWidth: '90vw',
            data: {application}
        });

        dialogRef.afterClosed().subscribe(result => {
            // Handle dialog result if needed
        });
    }

    // Bulk action methods
    bulkEmailApplicants() {
        const selectedApps = this.selection.selected;
        if (selectedApps.length === 0) return;

        const dialogRef = this.dialog.open(EmailApplicantDialogComponent, {
            width: '600px',
            maxWidth: '90vw',
            data: {
                applications: selectedApps,
                isBulk: true
            }
        });

        dialogRef.afterClosed().subscribe(async (emailData) => {
            if (emailData) {
                try {
                    for (const app of selectedApps) {
                        await this.apiService.post<any>(`/license-applications/send-email`, {
                            to: app.applicantEmail,
                            subject: emailData.subject,
                            message: emailData.message,
                            applicationId: app.id
                        });
                    }
                    this.notificationService.success('Email', `Emails sent successfully to ${selectedApps.length} applicants`);
                    this.selection.clear();
                } catch (error) {
                    console.error('Error sending bulk emails:', error);
                    this.notificationService.error('Error', 'Failed to send bulk emails');
                }
            }
        });
    }

    exportSelected() {
        const selectedApps = this.selection.selected;
        if (selectedApps.length === 0) return;

        // Simple CSV export
        const headers = ['Applicant Name', 'Email', 'License Type', 'Status', 'Payment Status', 'Date'];
        const csvData = selectedApps.map(app => [
            app.applicantName,
            app.applicantEmail,
            app.licenseType,
            app.status,
            app.paymentStatus?.status || 'PENDING',
            this.formatDate(app.applicationDate)
        ]);

        const csvContent = [headers, ...csvData]
            .map(row => row.map(field => `"${field}"`).join(','))
            .join('\n');

        const blob = new Blob([csvContent], {type: 'text/csv'});
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.setAttribute('hidden', '');
        a.setAttribute('href', url);
        a.setAttribute('download', `applications-${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);

        this.notificationService.success('Export', `${selectedApps.length} applications exported successfully`);
    }

    areAllPaymentsPaid(application: any): boolean {
        if (!application.payments || !Array.isArray(application.payments) || application.payments.length === 0) {
            return false;
        }
        
        return application.payments.every((payment: any) => 
            payment.paymentStatus === 'COMPLETED' || payment.paymentStatus === 'PAID'
        );
    }

    getPaymentChipColor(paymentStatus: string): string {
        switch (paymentStatus?.toLowerCase()) {
            case 'completed':
            case 'paid':
                return '#28a745';
            case 'pending':
                return '#ffc107';
            case 'awaiting_approval':
                return '#17a2b8';
            case 'failed':
                return '#dc3545';
            default:
                return '#6c757d';
        }
    }

    getPaymentTypeLabel(feesTypeName: string): string {
        if (!feesTypeName) return 'Payment';
        
        if (feesTypeName.toLowerCase().includes('application')) {
            return 'App Fee';
        } else if (feesTypeName.toLowerCase().includes('license')) {
            return 'License Fee';
        }
        
        return 'Fee';
    }

    getPaymentStatusClass(paymentStatus: string): string {
        switch (paymentStatus?.toLowerCase()) {
            case 'completed':
            case 'paid':
                return 'status-paid';
            case 'pending':
                return 'status-pending';
            case 'awaiting_approval':
                return 'status-awaiting';
            case 'failed':
                return 'status-failed';
            default:
                return 'status-unknown';
        }
    }

    getPaymentStatusDisplay(paymentStatus: string): string {
        switch (paymentStatus?.toLowerCase()) {
            case 'pending':
                return 'Pending';
            case 'awaiting_approval':
                return 'Awaiting';
            case 'paid':
                return 'Paid';
            default:
                return paymentStatus || 'Unknown';
        }
    }

    // Pagination methods
    async changePage(page: number) {
        if (page >= 0 && page < this.totalPages && page !== this.currentPage) {
            this.currentPage = page;
            await this.loadApplications();
        }
    }

    async changePageSize(newPageSize: number) {
        this.pageSize = newPageSize;
        this.currentPage = 0; // Reset to first page
        await this.loadApplications();
    }

    async nextPage() {
        await this.changePage(this.currentPage + 1);
    }

    async previousPage() {
        await this.changePage(this.currentPage - 1);
    }

    get hasPreviousPage(): boolean {
        return this.currentPage > 0;
    }

    get hasNextPage(): boolean {
        return this.currentPage < this.totalPages - 1;
    }

    getPageNumbers(): number[] {
        const pages: number[] = [];
        const maxVisible = 5;
        let start = Math.max(0, this.currentPage - Math.floor(maxVisible / 2));
        let end = Math.min(this.totalPages - 1, start + maxVisible - 1);

        if (end - start < maxVisible - 1) {
            start = Math.max(0, end - maxVisible + 1);
        }

        for (let i = start; i <= end; i++) {
            pages.push(i);
        }

        return pages;
    }

    getPaginationInfo(): string {
        if (this.totalElements === 0) {
            return 'No applications found';
        }

        const start = this.currentPage * this.pageSize + 1;
        const end = Math.min((this.currentPage + 1) * this.pageSize, this.totalElements);
        return `Showing ${start}-${end} of ${this.totalElements} applications`;
    }

    // Export to CSV functionality
    exportToCsv() {
        // Determine if license type filter is applied
        const hasLicenseTypeFilter = this.selectedLicenseType && this.selectedLicenseType !== '';

        // Build headers based on filter
        const headers = hasLicenseTypeFilter
            ? ['Applicant Name', 'Address', 'Source', 'Location', 'Coordinates (UTM)', 'Purpose', 'Priority', 'Rental Quantity (m³/d)', 'Annual Rental', 'Application Date']
            : ['Applicant Name', 'Address', 'Source', 'Location', 'Coordinates (UTM)', 'Purpose', 'License Type', 'Priority', 'Rental Quantity (m³/d)', 'Annual Rental', 'Application Date'];

        // Build data rows based on filter
        const csvData = this.filteredApplications.map(app => {
            const baseData = [
                app.applicantName || 'N/A',
                this.getApplicantAddress(app),
                this.getSource(app),
                this.getLocationForExport(app),
                this.getCoordinates(app),
                this.getPurpose(app)
            ];

            if (!hasLicenseTypeFilter) {
                baseData.push(app.licenseType || 'N/A');
            }

            baseData.push(
                app.applicationPriority || 'NORMAL',
                app.assessmentData?.rentalQuantity || 'N/A',
                app.assessmentData?.calculatedAnnualRental || 'N/A',
                this.formatDate(app.applicationDate)
            );

            return baseData;
        });

        // Add filter info at top if license type filter is applied
        let csvRows: any[] = [];
        if (hasLicenseTypeFilter) {
            const licenseTypeName = this.licenseTypes.find(lt => lt.id === this.selectedLicenseType)?.name || this.selectedLicenseType;
            const displayName = this.formatLicenseTypeForDisplay(licenseTypeName);
            csvRows.push([displayName]);
            csvRows.push([]); // Empty row for spacing
        }

        csvRows.push(headers);
        csvRows.push(...csvData);

        const csvContent = csvRows
            .map(row => row.map(field => `"${String(field).replace(/"/g, '""')}"`).join(','))
            .join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `applications-${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        this.notificationService.success('Export', `${this.filteredApplications.length} applications exported to CSV successfully`);
    }

    // Export to PDF functionality using browser print
    exportToPdf() {
        try {
            // Create a new window with the content
            const printWindow = window.open('', '_blank');
            if (!printWindow) {
                this.notificationService.error('Export', 'Please allow popups to export PDF');
                return;
            }

            // Determine if license type filter is applied
            const hasLicenseTypeFilter = this.selectedLicenseType && this.selectedLicenseType !== '';
            const licenseTypeName = hasLicenseTypeFilter
                ? this.licenseTypes.find(lt => lt.id === this.selectedLicenseType)?.name || this.selectedLicenseType
                : '';
            const displayName = hasLicenseTypeFilter ? this.formatLicenseTypeForDisplay(licenseTypeName) : '';

            // Build table headers
            const tableHeaders = hasLicenseTypeFilter
                ? `<tr>
                    <th>Applicant Name</th>
                    <th>Address</th>
                    <th>Source</th>
                    <th>Location</th>
                    <th>Coordinates (UTM)</th>
                    <th>Purpose</th>
                    <th>Priority</th>
                    <th>Rental Quantity (m³/d)</th>
                    <th>Annual Rental</th>
                    <th>Date</th>
                </tr>`
                : `<tr>
                    <th>Applicant Name</th>
                    <th>Address</th>
                    <th>Source</th>
                    <th>Location</th>
                    <th>Coordinates (UTM)</th>
                    <th>Purpose</th>
                    <th>License Type</th>
                    <th>Priority</th>
                    <th>Rental Quantity (m³/d)</th>
                    <th>Annual Rental</th>
                    <th>Date</th>
                </tr>`;

            // Build table rows
            const tableRows = this.filteredApplications.map(app => {
                const baseRow = `
                    <td>${app.applicantName || 'N/A'}</td>
                    <td>${this.getApplicantAddress(app)}</td>
                    <td>${this.getSource(app)}</td>
                    <td>${this.getLocationHTML(app)}</td>
                    <td>${this.getCoordinates(app)}</td>
                    <td>${this.getPurpose(app)}</td>`;

                const licenseTypeCell = hasLicenseTypeFilter
                    ? ''
                    : `<td>${app.licenseType || 'N/A'}</td>`;

                const remainingRow = `
                    <td>${app.applicationPriority || 'NORMAL'}</td>
                    <td>${app.assessmentData?.rentalQuantity || 'N/A'}</td>
                    <td>${app.assessmentData?.calculatedAnnualRental || 'N/A'}</td>
                    <td>${this.formatDate(app.applicationDate)}</td>`;

                return `<tr>${baseRow}${licenseTypeCell}${remainingRow}</tr>`;
            }).join('');

            // Build filter info section
            const filterInfo = hasLicenseTypeFilter
                ? `<div class="filter-info" style="background-color: #e3f2fd; padding: 15px; margin-bottom: 20px; border-radius: 4px; border-left: 4px solid #2196F3; font-size: 16px; font-weight: 500;">
                    ${displayName}
                </div>`
                : '';

            const htmlContent = `
                <html>
                <head>
                    <title>Applications Report</title>
                    <style>
                        @media print {
                            body { margin: 0; }
                            .no-print { display: none; }
                        }
                        body { font-family: Arial, sans-serif; margin: 20px; font-size: 12px; }
                        h1 { text-align: center; color: #2c3e50; margin-bottom: 20px; }
                        .info { text-align: center; margin-bottom: 20px; color: #666; }
                        table { width: 100%; border-collapse: collapse; }
                        th { border: 1px solid #ddd; padding: 8px; text-align: left; background-color: #f2f2f2; font-weight: bold; font-size: 13px; }
                        td { border: 1px solid #ddd; padding: 8px; text-align: left; font-weight: 300; font-size: 12px; }
                        tr:nth-child(even) { background-color: #f9f9f9; }
                        .print-btn { margin: 20px 0; text-align: center; }
                    </style>
                </head>
                <body>
                    <div class="no-print print-btn">
                        <button onclick="window.print()" style="padding: 10px 20px; font-size: 14px; background: #2196F3; color: white; border: none; border-radius: 4px; cursor: pointer;">Print/Save as PDF</button>
                        <button onclick="window.close()" style="padding: 10px 20px; font-size: 14px; background: #f44336; color: white; border: none; border-radius: 4px; cursor: pointer; margin-left: 10px;">Close</button>
                    </div>
                    <h1>Water Permit Applications Report</h1>
                    <div class="info">
                        <p>Export Date: ${new Date().toLocaleDateString()} | Records: ${this.filteredApplications.length}</p>
                    </div>
                    ${filterInfo}
                    <table>
                        <thead>
                            ${tableHeaders}
                        </thead>
                        <tbody>
                            ${tableRows}
                        </tbody>
                    </table>
                </body>
                </html>
            `;

            printWindow.document.write(htmlContent);
            printWindow.document.close();
            printWindow.focus();

            this.notificationService.success('Export', 'PDF preview opened. Use Print/Save as PDF button to download.');
        } catch (error) {
            console.error('PDF export error:', error);
            this.notificationService.error('Export', 'Failed to generate PDF export');
        }
    }

    // Helper method to generate PDF HTML content
    private generatePdfHtmlContent(): string {
        return `
            <div class="pdf-content">
                <h1>Water Permit Applications Report</h1>
                <div class="export-info">
                    <p>Export Date: ${new Date().toLocaleDateString()}</p>
                    <p>Total Applications: ${this.filteredApplications.length}</p>
                    ${this.getActiveFiltersCount() > 0 ? `<p>Filters Applied: ${this.getActiveFiltersCount()}</p>` : ''}
                </div>
                
                <table>
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Applicant Name & Address</th>
                            <th>Source & Location</th>
                            <th>Coordinates (UTM)</th>
                            <th>Purpose</th>
                            <th>Priority</th>
                            <th>Assessment Notes</th>
                            <th>Rental Quantity</th>
                            <th>Rental Rate</th>
                            <th>Annual Rental</th>
                            <th>Application Date</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${this.filteredApplications.map(app => `
                            <tr>
                                <td>${app.id || 'N/A'}</td>
                                <td>${this.getApplicantNameAndAddress(app)}</td>
                                <td>${this.getSourceAndLocation(app)}</td>
                                <td>${this.getCoordinates(app)}</td>
                                <td>${this.getPurpose(app)}</td>
                                <td>${app.applicationPriority || 'NORMAL'}</td>
                                <td>${(app.assessmentData?.assessmentNotes || 'N/A').substring(0, 30)}${(app.assessmentData?.assessmentNotes?.length > 30) ? '...' : ''}</td>
                                <td>${app.assessmentData?.rentalQuantity || 'N/A'}</td>
                                <td>${app.assessmentData?.rentalRate || 'N/A'}</td>
                                <td>${app.assessmentData?.calculatedAnnualRental || 'N/A'}</td>
                                <td>${this.formatDate(app.applicationDate)}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    }

    // Helper methods for new columns - Comprehensive field mapping across all form schemas
    getApplicantNameAndAddress(app: any): string {
        const name = app.applicantName || 'N/A';
        const email = app.applicantEmail || '';

        // Parse clientInfo JSON to get address - handles multiple field names across different forms
        let address = '';
        try {
            if (app.clientInfo) {
                const clientInfo = typeof app.clientInfo === 'string' ? JSON.parse(app.clientInfo) : app.clientInfo;
                // Field variations: address, clientAddress, physicalAddress, postalAddress, correspondenceAddress, companyAddress
                address = clientInfo.address ||
                         clientInfo.clientAddress ||
                         clientInfo.physicalAddress ||
                         clientInfo.postalAddress ||
                         clientInfo.correspondenceAddress ||
                         clientInfo.companyAddress || '';
            }
        } catch (e) {
            console.warn('Failed to parse clientInfo for address:', e);
        }

        // Build result with labels
        let result = `Name: ${name}`;
        if (email) result += `\nEmail: ${email}`;
        if (address) result += `\nAddress: ${address}`;

        return result;
    }

    getSourceAndLocation(app: any): string {
        let source = 'N/A';
        let village = 'N/A';
        let district = 'N/A';

        try {
            // Parse locationInfo for location details - handles source/dest variations
            if (app.locationInfo) {
                const locationInfo = typeof app.locationInfo === 'string' ? JSON.parse(app.locationInfo) : app.locationInfo;
                // Village variations: village, sourceVillage, destVillage, villageSource
                village = locationInfo.village ||
                         locationInfo.sourceVillage ||
                         locationInfo.destVillage ||
                         locationInfo.villageSource || 'N/A';

                // District variations: district, clientDistrict, landDistrict, districtSource, coreDistrict
                district = locationInfo.district ||
                          locationInfo.clientDistrict ||
                          locationInfo.landDistrict ||
                          locationInfo.districtSource ||
                          locationInfo.coreDistrict || 'N/A';
            }

            // Parse applicationMetadata for water source name - handles multiple variations
            if (app.applicationMetadata) {
                const metadata = typeof app.applicationMetadata === 'string' ? JSON.parse(app.applicationMetadata) : app.applicationMetadata;
                // Water source variations: waterSourceName, coreWaterSource, waterSource, otherWaterSource, waterSourceDetail
                source = metadata.waterSourceName ||
                        metadata.coreWaterSource ||
                        metadata.waterSource ||
                        metadata.otherWaterSource ||
                        metadata.waterSourceDetail || 'N/A';
            }

            // Fallback to clientInfo for some form types
            if (app.clientInfo && source === 'N/A') {
                const clientInfo = typeof app.clientInfo === 'string' ? JSON.parse(app.clientInfo) : app.clientInfo;
                source = clientInfo.waterSourceName ||
                        clientInfo.coreWaterSource ||
                        clientInfo.waterSource || source;
            }
        } catch (e) {
            console.warn('Failed to parse location data:', e);
        }

        return `Source: ${source}\nVillage: ${village}\nDistrict: ${district}`;
    }

    getCoordinates(app: any): string {
        try {
            // Check locationInfo first - handles all coordinate field variations
            if (app.locationInfo) {
                const locationInfo = typeof app.locationInfo === 'string' ? JSON.parse(app.locationInfo) : app.locationInfo;

                // Coordinate variations: gpsCoordinates, waterSourceCoordinates, dischargePointCoordinates, locationCoordinates
                const coords = locationInfo.gpsCoordinates ||
                              locationInfo.waterSourceCoordinates ||
                              locationInfo.dischargePointCoordinates ||
                              locationInfo.locationCoordinates ||
                              locationInfo.coordinates;
                if (coords) return coords;

                // Try to construct from separate easting/northing fields
                // Variations: eastingSource/northingSource, sourceEasting/sourceNorthing, destEasting/destNorthing, easting/northing
                const easting = locationInfo.eastingSource ||
                               locationInfo.sourceEasting ||
                               locationInfo.destEasting ||
                               locationInfo.easting;
                const northing = locationInfo.northingSource ||
                                locationInfo.sourceNorthing ||
                                locationInfo.destNorthing ||
                                locationInfo.northing;
                if (easting && northing) {
                    return `${easting}, ${northing}`;
                }
            }

            // Fallback to applicationMetadata
            if (app.applicationMetadata) {
                const metadata = typeof app.applicationMetadata === 'string' ? JSON.parse(app.applicationMetadata) : app.applicationMetadata;
                const coords = metadata.gpsCoordinates ||
                              metadata.waterSourceCoordinates ||
                              metadata.dischargePointCoordinates ||
                              metadata.locationCoordinates ||
                              metadata.coordinates;
                if (coords) return coords;

                // Try separate fields in metadata
                const easting = metadata.eastingSource || metadata.sourceEasting || metadata.destEasting || metadata.easting;
                const northing = metadata.northingSource || metadata.sourceNorthing || metadata.destNorthing || metadata.northing;
                if (easting && northing) {
                    return `${easting}, ${northing}`;
                }
            }
        } catch (e) {
            console.warn('Failed to parse coordinates:', e);
        }

        return 'N/A';
    }

    getPurpose(app: any): string {
        try {
            // Check applicationMetadata for water uses - handles all purpose field variations
            if (app.applicationMetadata) {
                const metadata = typeof app.applicationMetadata === 'string' ? JSON.parse(app.applicationMetadata) : app.applicationMetadata;

                // Check for waterUses array variations: waterUses, coreLicenseWaterUses
                if (metadata.waterUses && Array.isArray(metadata.waterUses)) {
                    const purposes = metadata.waterUses.map((use: any) =>
                        use.useType || use.use || use.coreWaterUse || use.purpose || use
                    ).filter(Boolean);
                    if (purposes.length > 0) return purposes.join(', ');
                }

                if (metadata.coreLicenseWaterUses && Array.isArray(metadata.coreLicenseWaterUses)) {
                    const purposes = metadata.coreLicenseWaterUses.map((use: any) =>
                        use.useType || use.use || use.coreWaterUse || use.purpose || use
                    ).filter(Boolean);
                    if (purposes.length > 0) return purposes.join(', ');
                }

                // Check for single purpose field variations: purposeType, purpose, waterUseType, coreWaterUse
                if (metadata.purposeType) return metadata.purposeType;
                if (metadata.purpose) return metadata.purpose;
                if (metadata.waterUseType) return metadata.waterUseType;
                if (metadata.coreWaterUse) return metadata.coreWaterUse;
            }
        } catch (e) {
            console.warn('Failed to parse purpose data:', e);
        }

        return 'N/A';
    }

    getApplicantAddress(app: any): string {
        try {
            if (app.clientInfo) {
                const clientInfo = typeof app.clientInfo === 'string' ? JSON.parse(app.clientInfo) : app.clientInfo;
                // Handle all address field variations
                return clientInfo.address ||
                       clientInfo.clientAddress ||
                       clientInfo.physicalAddress ||
                       clientInfo.postalAddress ||
                       clientInfo.correspondenceAddress ||
                       clientInfo.companyAddress || '';
            }
        } catch (e) {
            console.warn('Failed to parse clientInfo for address:', e);
        }
        return '';
    }

    getSourceAndLocationDisplay(app: any): string {
        let source = 'N/A';
        let village = 'N/A';
        let district = 'N/A';

        try {
            if (app.locationInfo) {
                const locationInfo = typeof app.locationInfo === 'string' ? JSON.parse(app.locationInfo) : app.locationInfo;
                // Handle all location field variations
                village = locationInfo.village ||
                         locationInfo.sourceVillage ||
                         locationInfo.destVillage ||
                         locationInfo.villageSource || 'N/A';

                district = locationInfo.district ||
                          locationInfo.clientDistrict ||
                          locationInfo.landDistrict ||
                          locationInfo.districtSource ||
                          locationInfo.coreDistrict || 'N/A';
            }

            if (app.applicationMetadata) {
                const metadata = typeof app.applicationMetadata === 'string' ? JSON.parse(app.applicationMetadata) : app.applicationMetadata;
                // Handle all water source field variations
                source = metadata.waterSourceName ||
                        metadata.coreWaterSource ||
                        metadata.waterSource ||
                        metadata.otherWaterSource ||
                        metadata.waterSourceDetail || 'N/A';
            }
        } catch (e) {
            console.warn('Failed to parse location display data:', e);
        }

        return `${source} | ${village}, ${district}`;
    }

    getApplicantNameAndAddressHTML(app: any): string {
        const name = app.applicantName || 'N/A';
        const email = app.applicantEmail || '';

        // Parse clientInfo JSON to get address
        let address = '';
        try {
            if (app.clientInfo) {
                const clientInfo = typeof app.clientInfo === 'string' ? JSON.parse(app.clientInfo) : app.clientInfo;
                address = clientInfo.address ||
                         clientInfo.clientAddress ||
                         clientInfo.physicalAddress ||
                         clientInfo.postalAddress ||
                         clientInfo.correspondenceAddress ||
                         clientInfo.companyAddress || '';
            }
        } catch (e) {
            console.warn('Failed to parse clientInfo for address:', e);
        }

        // Build HTML result with labels
        let result = `<div><strong>Name:</strong> ${name}</div>`;
        if (email) result += `<div><strong>Email:</strong> ${email}</div>`;
        if (address) result += `<div><strong>Address:</strong> ${address}</div>`;

        return result;
    }

    getSource(app: any): string {
        try {
            if (app.applicationMetadata) {
                const metadata = typeof app.applicationMetadata === 'string' ? JSON.parse(app.applicationMetadata) : app.applicationMetadata;
                return metadata.waterSourceName ||
                       metadata.coreWaterSource ||
                       metadata.waterSource ||
                       metadata.otherWaterSource ||
                       metadata.waterSourceDetail || 'N/A';
            }

            if (app.clientInfo) {
                const clientInfo = typeof app.clientInfo === 'string' ? JSON.parse(app.clientInfo) : app.clientInfo;
                return clientInfo.waterSourceName ||
                       clientInfo.coreWaterSource ||
                       clientInfo.waterSource || 'N/A';
            }
        } catch (e) {
            console.warn('Failed to parse source data:', e);
        }
        return 'N/A';
    }

    getLocationHTML(app: any): string {
        let village = 'N/A';
        let district = 'N/A';
        let traditionalAuthority = 'N/A';

        try {
            if (app.locationInfo) {
                const locationInfo = typeof app.locationInfo === 'string' ? JSON.parse(app.locationInfo) : app.locationInfo;
                village = locationInfo.village ||
                         locationInfo.sourceVillage ||
                         locationInfo.destVillage ||
                         locationInfo.villageSource || 'N/A';

                district = locationInfo.district ||
                          locationInfo.clientDistrict ||
                          locationInfo.landDistrict ||
                          locationInfo.districtSource ||
                          locationInfo.coreDistrict || 'N/A';

                traditionalAuthority = locationInfo.traditionalAuthority ||
                                     locationInfo.coreTraditionalAuthority ||
                                     locationInfo.ta || 'N/A';
            }
        } catch (e) {
            console.warn('Failed to parse location data:', e);
        }

        return `<div><strong>Village:</strong> ${village}</div>
                <div><strong>T/A:</strong> ${traditionalAuthority}</div>
                <div><strong>District:</strong> ${district}</div>`;
    }

    getLocationForExport(app: any): string {
        let village = 'N/A';
        let district = 'N/A';
        let traditionalAuthority = 'N/A';

        try {
            if (app.locationInfo) {
                const locationInfo = typeof app.locationInfo === 'string' ? JSON.parse(app.locationInfo) : app.locationInfo;
                village = locationInfo.village ||
                         locationInfo.sourceVillage ||
                         locationInfo.destVillage ||
                         locationInfo.villageSource || 'N/A';

                district = locationInfo.district ||
                          locationInfo.clientDistrict ||
                          locationInfo.landDistrict ||
                          locationInfo.districtSource ||
                          locationInfo.coreDistrict || 'N/A';

                traditionalAuthority = locationInfo.traditionalAuthority ||
                                     locationInfo.coreTraditionalAuthority ||
                                     locationInfo.ta || 'N/A';
            }
        } catch (e) {
            console.warn('Failed to parse location data:', e);
        }

        return `Village: ${village}\nT/A: ${traditionalAuthority}\nDistrict: ${district}`;
    }

    getSourceAndLocationHTML(app: any): string {
        let source = 'N/A';
        let village = 'N/A';
        let district = 'N/A';

        try {
            if (app.locationInfo) {
                const locationInfo = typeof app.locationInfo === 'string' ? JSON.parse(app.locationInfo) : app.locationInfo;
                village = locationInfo.village ||
                         locationInfo.sourceVillage ||
                         locationInfo.destVillage ||
                         locationInfo.villageSource || 'N/A';

                district = locationInfo.district ||
                          locationInfo.clientDistrict ||
                          locationInfo.landDistrict ||
                          locationInfo.districtSource ||
                          locationInfo.coreDistrict || 'N/A';
            }

            if (app.applicationMetadata) {
                const metadata = typeof app.applicationMetadata === 'string' ? JSON.parse(app.applicationMetadata) : app.applicationMetadata;
                source = metadata.waterSourceName ||
                        metadata.coreWaterSource ||
                        metadata.waterSource ||
                        metadata.otherWaterSource ||
                        metadata.waterSourceDetail || 'N/A';
            }
        } catch (e) {
            console.warn('Failed to parse location display data:', e);
        }

        return `<div><strong>Source:</strong> ${source}</div>
                <div><strong>Village:</strong> ${village}</div>
r                <div><strong>District:</strong> ${district}</div>`;
    }

    // Helper method to format license type for display (e.g., "New Borehole Construction Permit" -> "Borehole Construction Application")
    private formatLicenseTypeForDisplay(licenseTypeName: string): string {
        return licenseTypeName
            .replace(/^New\s+/i, '')  // Remove "New " prefix
            .replace(/Permit$/i, 'Application');  // Replace "Permit" suffix with "Application"
    }

    // Helper method to get overall payment status
    private getOverallPaymentStatus(app: any): string {
        if (['VARIATION', 'TRANSFER'].includes(app.type)) {
            return 'Unavailable';
        }
        
        if (!app.payments || !Array.isArray(app.payments) || app.payments.length === 0) {
            return 'No Payments';
        }
        
        if (this.areAllPaymentsPaid(app)) {
            return 'Paid';
        }
        
        const statuses = app.payments.map((payment: any) => payment.paymentStatus || 'Unknown');
        const uniqueStatuses = [...new Set(statuses)];
        
        if (uniqueStatuses.length === 1) {
            return this.getPaymentStatusDisplay(uniqueStatuses[0] as string);
        }
        
        return uniqueStatuses.map(status => this.getPaymentStatusDisplay(status as string)).join(', ');
    }

    // Check if current user can reject applications
    canRejectApplication(app: any): boolean {
        if (!app || !this.currentUserRole) {
            return false;
        }

        // Only licensing officers, senior licensing officers, DRS, licensing managers, and CEOs can reject applications
        const allowedRoles = ['licensing_officer', 'senior_licensing_officer', 'drs', 'licensing_manager', 'ceo'];
        const canReject = allowedRoles.includes(this.currentUserRole.toLowerCase());

        // Don't show reject option for already rejected applications
        const isNotRejected = app.status?.toLowerCase() !== 'rejected';

        return canReject && isNotRejected;
    }

    // Reject application method
    async rejectApplication(app: any) {
        if (!app) return;
        
        const dialogRef = this.dialog.open(RejectApplicationDialogComponent, {
            width: '600px',
            maxWidth: '90vw',
            disableClose: true,
            data: { application: app }
        });
        
        dialogRef.afterClosed().subscribe(async (result) => {
            if (result && result.action === 'reject' && result.reason) {
                try {
                    const response = await this.apiService.post(`/workflow/reject/${app.id}`, {
                        comment: result.reason
                    });
                    
                    if (response) {
                        this.notificationService.success('Success', 'Application rejected successfully');
                        await this.loadApplications(); // Refresh the list
                    }
                } catch (error) {
                    console.error('Error rejecting application:', error);
                    this.notificationService.error('Error', 'Failed to reject application');
                }
            }
        });
    }
}