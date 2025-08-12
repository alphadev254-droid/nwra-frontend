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

    // Table configuration
    displayedColumns: string[] = ['select', 'applicant', 'type', 'status', 'payment', 'date', 'actions'];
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
            this.applications = (await this.applicationService.getAll() || []).map((ap: any
            ) => {
                ap.metadata = JSON.parse(ap.applicationMetadata)
                ap.type = ap.metadata.applicationType
                return ap;
            });


            // Check for license payment status for approved applications
            for (let app of this.applications) {
                if (app.status?.toLowerCase() === 'approved') {
                    try {
                        // Check if there are pending license fee payments
                        const pendingPayments = await this.apiService.get<any>('/workflow/pending-payments');

                        const appPayment = pendingPayments.pendingPayments?.find((payment: any) =>
                            payment.applicationId === app.id
                        );

                        if (appPayment) {
                            app.licensePaymentStatus = 'PENDING';
                        }
                    } catch (error) {
                        console.warn('Could not check license payment status for app:', app.id);
                    }
                }
            }

            this.filteredApplications = [...this.applications];
        } catch (error) {
            console.error('Error loading applications:', error);
            throw error;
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

    viewApplication(application: any) {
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
                filteredApplications: this.filteredApplications
            }
        });

        dialogRef.afterClosed().subscribe(result => {
            // Handle any data returned from the dialog if needed
            // console.log('Dialog was closed');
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
}