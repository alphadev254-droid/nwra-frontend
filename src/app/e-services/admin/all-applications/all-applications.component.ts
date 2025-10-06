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
import {ApiService} from "../../../shared/services/api.service";
import {MatMenu, MatMenuContent, MatMenuItem, MatMenuTrigger} from "@angular/material/menu";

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
    
    // Pagination
    currentPage: number = 0;
    pageSize: number = 50;
    totalElements: number = 0;
    totalPages: number = 0;
    pageSizeOptions: number[] = [10, 25, 50, 100];

    // Table configuration
    displayedColumns: string[] = ['select', 'applicant', 'type', 'priority', 'status', 'payment', 'assessmentNotes', 'rentalQuantity', 'rentalRate', 'calculatedAnnualRental', 'date', 'actions'];
    selection = new SelectionModel<any>(true, []);

    // Filters
    selectedPaymentStatus: string = '';
    selectedLicenseType: string = '';
    selectedApplicationType: string = '';
    searchTerm: string = '';
    selectedApp: any = null;

    // Payment receipts dialog - properties removed since handled by MatDialog


    constructor(
        private applicationService: CoreLicenseApplicationService,
        private licenseTypeService: CoreLicenseTypeService,
        private apiService: ApiService,
        private notificationService: NotificationService,
        private dialog: MatDialog
    ) {
    }

    async ngOnInit() {
        try {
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
                this.applications = response.data.map((ap: any) => {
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

            return searchMatch && paymentMatch && licenseMatch && applicationTypeMatch;
        });
    }

    clearFilters() {
        this.selectedPaymentStatus = '';
        this.selectedLicenseType = '';
        this.selectedApplicationType = '';
        this.searchTerm = '';
        this.filteredApplications = [...this.applications];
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
        if (this.searchTerm) count++;
        return count;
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
        const headers = ['Application ID', 'Applicant Name', 'Email', 'License Type', 'Application Type', 'Status', 'Payment Status', 'Assessment Notes', 'Rental Quantity', 'Rental Rate', 'Annual Rental', 'Application Date'];
        const csvData = this.filteredApplications.map(app => [
            app.id || 'N/A',
            app.applicantName || 'N/A',
            app.applicantEmail || 'N/A',
            app.licenseType || 'N/A',
            app.type || 'N/A',
            app.status || 'N/A',
            this.getOverallPaymentStatus(app),
            app.assessmentData?.assessmentNotes || 'N/A',
            app.assessmentData?.rentalQuantity || 'N/A',
            app.assessmentData?.rentalRate || 'N/A',
            app.assessmentData?.calculatedAnnualRental || 'N/A',
            this.formatDate(app.applicationDate)
        ]);

        const csvContent = [headers, ...csvData]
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
                        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                        th { background-color: #f2f2f2; font-weight: bold; }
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
                    <table>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Applicant Name</th>
                                <th>Email</th>
                                <th>License Type</th>
                                <th>App Type</th>
                                <th>Status</th>
                                <th>Payment Status</th>
                                <th>Assessment Notes</th>
                                <th>Rental Quantity</th>
                                <th>Rental Rate</th>
                                <th>Annual Rental</th>
                                <th>Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${this.filteredApplications.map(app => `
                                <tr>
                                    <td>${app.id || 'N/A'}</td>
                                    <td>${app.applicantName || 'N/A'}</td>
                                    <td>${app.applicantEmail || 'N/A'}</td>
                                    <td>${app.licenseType || 'N/A'}</td>
                                    <td>${app.type || 'N/A'}</td>
                                    <td>${app.status || 'N/A'}</td>
                                    <td>${this.getOverallPaymentStatus(app)}</td>
                                    <td>${(app.assessmentData?.assessmentNotes || 'N/A').substring(0, 50)}${(app.assessmentData?.assessmentNotes?.length > 50) ? '...' : ''}</td>
                                    <td>${app.assessmentData?.rentalQuantity || 'N/A'}</td>
                                    <td>${app.assessmentData?.rentalRate || 'N/A'}</td>
                                    <td>${app.assessmentData?.calculatedAnnualRental || 'N/A'}</td>
                                    <td>${this.formatDate(app.applicationDate)}</td>
                                </tr>
                            `).join('')}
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
                            <th>Applicant Name</th>
                            <th>Email</th>
                            <th>License Type</th>
                            <th>App Type</th>
                            <th>Status</th>
                            <th>Payment Status</th>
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
                                <td>${app.applicantName || 'N/A'}</td>
                                <td>${app.applicantEmail || 'N/A'}</td>
                                <td>${app.licenseType || 'N/A'}</td>
                                <td>${app.type || 'N/A'}</td>
                                <td>${app.status || 'N/A'}</td>
                                <td>${this.getOverallPaymentStatus(app)}</td>
                                <td>${(app.assessmentData?.assessmentNotes || 'N/A').substring(0, 50)}${(app.assessmentData?.assessmentNotes?.length > 50) ? '...' : ''}</td>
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
}