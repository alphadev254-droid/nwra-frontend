import {Component, OnInit, OnDestroy, ViewChild, ElementRef} from '@angular/core';
import {CommonModule} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {COMMON_MODULES} from '../../custom-material/custom-material.module';
import {MatMenuModule} from '@angular/material/menu';
import {MatIconModule} from '@angular/material/icon';
import {MatButtonModule} from '@angular/material/button';
import {MatDialog} from '@angular/material/dialog';
import {Router} from '@angular/router';
import {CoreLicenseApplicationService} from '../../shared/services/core-license-application.service';
import {SurfaceWaterPermitService} from '../../shared/services/surface-water-permit.service';
import {AuthService} from '../../shared/services/auth.service';
import {NotificationService} from '../../shared/services/notification.service';
import {CoreLicenseTypeService} from '../../shared/services/core-license-type.service';
import {CacheStorageService} from '../../shared/services/cache-storage.service';
import {environment} from '../../../environments/environment';
import {Subscription} from 'rxjs';

// Dialog components
import {PaymentDialogComponent} from './dialogs/payment-dialog.component';
import {ApplicationDetailsDialogComponent} from './dialogs/application-details-dialog.component';
import {InvoicePreviewDialogComponent} from './dialogs/invoice-preview-dialog.component';
import {ReceiptUploadDialogComponent} from './dialogs/receipt-upload-dialog.component';
import {StatusDetailsDialogComponent} from './dialogs/status-details-dialog.component';
import {PaymentDetailsDialogComponent} from './dialogs/payment-details-dialog.component';
import {RenewalConfirmationDialogComponent} from './dialogs/renewal-confirmation-dialog.component';
import {LicenseSelectionDialogService} from '../../shared/services/license-selection-dialog.service';

@Component({
    selector: 'app-my-applications',
    standalone: true,
    imports: [CommonModule, FormsModule, ...COMMON_MODULES, MatMenuModule, MatIconModule, MatButtonModule],
    templateUrl: './my-applications.component.html',
    styleUrl: './my-applications.component.scss'
})
export class MyApplicationsComponent implements OnInit, OnDestroy {

    applications: any[] = [];
    filteredApplications: any[] = [];
    selectedApplications: any[] = [];
    loading: boolean = true;
    currentUser: any = null;
    selectedApp: any = null;
    private showPaymentDialog: boolean;
    selectedFilterTab: number = 0;

    // Table configuration
    displayedColumns: string[] = ['select', 'type', 'priority', 'status', 'payment', 'date', 'actions'];

    // Filter configuration
filters = {
        status: {
            all: true,
            submitted: false,
            under_review: false,
            approved: false,
            rejected: false,
            paid: false,
            pending: false,
            needs_revision: false
        },
        payment: {
            all: true,
            paid: false,
            pending: false,
            completed: false,
            failed: false,
            awaiting_approval: false
        },
        dateRange: {
            all: true,
            last_week: false,
            last_month: false,
            last_3_months: false,
            last_6_months: false,
            last_year: false
        }
    };

    availableStatuses = [
        { key: 'submitted', label: 'Submitted', color: '#28a745' },
        { key: 'under_review', label: 'Under Review', color: '#ffc107' },
        { key: 'approved', label: 'Approved', color: '#007bff' },
        { key: 'rejected', label: 'Rejected', color: '#dc3545' },
        { key: 'paid', label: 'Paid', color: '#28a745' },
        { key: 'pending', label: 'Pending Payment', color: '#6c757d' },
        { key: 'needs_revision', label: 'Needs Revision', color: '#ff6b35' }
    ];

    availablePaymentStatuses = [
        { key: 'paid', label: 'Paid', color: '#28a745' },
        { key: 'pending', label: 'Pending - Awaiting Payment', color: '#ffc107' },
        { key: 'completed', label: 'Completed', color: '#28a745' },
        { key: 'failed', label: 'Failed', color: '#dc3545' },
        { key: 'awaiting_approval', label: 'Awaiting Approval', color: '#0000FF' }
    ];

    availableDateRanges = [
        { key: 'last_week', label: 'Last Week' },
        { key: 'last_month', label: 'Last Month' },
        { key: 'last_3_months', label: 'Last 3 Months' },
        { key: 'last_6_months', label: 'Last 6 Months' },
        { key: 'last_year', label: 'Last Year' }
    ];

    private cacheSubscription: Subscription;

    constructor(
      private applicationService: CoreLicenseApplicationService,
      private surfaceWaterPermitService: SurfaceWaterPermitService,
      private authService: AuthService,
      private notificationService: NotificationService,
      private licenseTypeService: CoreLicenseTypeService,
      private licenseSelectionDialogService: LicenseSelectionDialogService,
      private cacheService: CacheStorageService,
      private dialog: MatDialog,
      protected router: Router
    ) {
    }

    async ngOnInit() {
        try {
            this.currentUser = await this.authService.getCurrentUser();
            this.setupCacheSubscription();
            await this.loadApplications();
        } catch (error) {
            console.error('Error loading applications:', error);
            this.notificationService.error('Error', 'Failed to load applications');
        } finally {
            this.loading = false;
        }
    }

    private setupCacheSubscription() {
        const cacheKey = 'my-applications';
        this.cacheSubscription = this.cacheService.subscribeToKey<any[]>(cacheKey, 'my-applications').subscribe(event => {
            if (event.action === 'SET' || event.action === 'UPDATE') {
                this.applications = event.data!.map((app: any) => ({
                    ...app,
                    applicationMetadata: JSON.parse(app.applicationMetadata),
                    applicantEmail: this.currentUser?.emailAddress || app.applicantEmail
                }));
                this.applyFilters();
            }
        });
    }

    async loadApplications() {
        const cacheKey = 'my-applications';

        // Check cache first
        const cachedData = this.cacheService.get<any[]>(cacheKey);
        if (cachedData) {
            this.applications = cachedData.map((app: any) => ({
                ...app,
                applicationMetadata: JSON.parse(app.applicationMetadata),
                applicantEmail: this.currentUser?.emailAddress || app.applicantEmail
            }));
            this.applyFilters();
            this.loading = false;
        }

        try {
            // Always fetch fresh data
            const freshData = await this.applicationService.getMyApplications();
            this.cacheService.set(cacheKey, freshData, 5);

            if (!cachedData) {
                this.applications = freshData.map((app: any) => ({
                    ...app,
                    applicationMetadata: JSON.parse(app.applicationMetadata),
                    applicantEmail: this.currentUser?.emailAddress || app.applicantEmail
                }));
                this.applyFilters();
            }
        } catch (error) {
            console.error('Error loading applications:', error);
            throw error;
        }
    }

    async getPaymentStatus(applicationId: string) {
        try {
            // Use generic payment status endpoint only
            const response = await fetch(`${environment.apiURL}/license-applications/${applicationId}/payment-status`);
            if (response.ok) {
                return await response.json();
            }
            return null;
        } catch (error) {
            console.error('Error getting payment status:', error);
            return null;
        }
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
            case 'needs_revision':
                return '#ff6b35';
            case 'needs revision':
                return '#ff6b35';
            default:
                return '#6c757d';
        }
    }

    getStatusText(status: string): string {
        switch (status?.toLowerCase()) {
            case 'submitted':
                return 'Submitted';
            case 'under_review':
                return 'Under Review';
            case 'approved':
                return 'Approved';
            case 'rejected':
                return 'Rejected';
            case 'paid':
                return 'Paid';
            case 'pending':
                return 'Pending';
            case 'needs_revision':
                return 'Needs Revision';
            case 'needs revision':
                return 'Needs Revision';
            default:
                return status || 'Unknown';
        }
    }

    ngOnDestroy() {
        if (this.cacheSubscription) {
            this.cacheSubscription.unsubscribe();
        }
    }

    getStatusIcon(status: string): string {
        switch (status?.toLowerCase()) {
            case 'submitted':
                return 'check';
            case 'under_review':
                return 'hourglass_empty';
            case 'approved':
                return 'check_circle';
            case 'rejected':
                return 'cancel';
            case 'paid':
                return 'payment';
            case 'pending':
                return 'schedule';
            case 'needs_revision':
            case 'needs revision':
                return 'edit';
            default:
                return 'help';
        }
    }

    getStatusDescription(status: string): string {
        switch (status?.toLowerCase()) {
            case 'submitted':
                return 'Your application has been successfully submitted and is awaiting initial review by our team.';
            case 'under_review':
                return 'Your application is currently being reviewed by our technical team. This process typically takes 5-10 business days.';
            case 'approved':
                return 'Congratulations! Your application has been approved. Please proceed with the license fee payment to complete the process.';
            case 'rejected':
                return 'Unfortunately, your application has been rejected. Please review the feedback sent on your email as to why your application got rejected.';
            case 'paid':
                return 'Payment has been received and verified. Your license will be processed and issued shortly.';
            case 'pending':
                return 'Your application requires payment to proceed. Please complete the payment process to continue.';
            case 'needs_revision':
            case 'needs revision':
                return 'Your application requires some modifications before it can be approved. Please review the feedback and make the necessary changes.';
            default:
                return 'Status information is not available at this time. Please contact support for more details.';
        }
    }

    showStatusDetails(application: any): void {
        const status = application.status;
        const dialogRef = this.dialog.open(StatusDetailsDialogComponent, {
            width: '500px',
            maxWidth: '95vw',
            data: {
                status: this.getStatusText(status),
                icon: this.getStatusIcon(status),
                description: this.getStatusDescription(status),
                color: this.getStatusColor(status),
                application: application,
                isRejected: status?.toLowerCase() === 'rejected'
            }
        });
    }

    getPaymentStatusColor(status: string): string {
        switch (status?.toLowerCase()) {
            case 'awaiting_approval':
                return '#0000FF';
            case 'paid':
                return '#28a745';
            case 'completed':
                return '#28a745';
            case 'pending':
                return '#9c640c';
            case 'rejected':
                return '#dc3545';
            case 'failed':
                return '#dc3545';
            default:
                return '#6c757d';
        }
    }

    getPaymentStatusText(status: string): string {
        switch (status?.toLowerCase()) {
            case 'awaiting_approval':
                return 'Awaiting Approval';
            case 'paid':
                return 'Paid';
            case 'completed':
                return 'Completed';
            case 'pending':
                return 'Pending - Awaiting Payment';
            case 'rejected':
                return 'Rejected';
            case 'failed':
                return 'Failed';
            default:
                return status || 'Pending - Awaiting Payment';
        }
    }

    getPaymentIcon(status: string): string {
        switch (status?.toLowerCase()) {
            case 'awaiting_approval':
                return 'hourglass_empty';
            case 'paid':
                return 'check_circle';
            case 'completed':
                return 'done_all';
            case 'pending':
                return 'schedule';
            case 'rejected':
                return 'cancel';
            case 'failed':
                return 'error';
            default:
                return 'payment';
        }
    }

    showPaymentDetails(application: any): void {
      console.log("oppp",application)
        // Determine application fee details with safe navigation and fallbacks
        const applicationFee = {
            amount: application.paymentStatus?.amount ||
                    application.applicationFees ||
                    application.coreLicenseType?.applicationFees ||
                    5000,
            status: this.getApplicationFeeStatus(application),
            description: 'Fee for processing your water permit application'
        };

        // Determine license fee details - use application-specific license fee
        const licenseFee = {
            amount: application.licenseFee ||
                    application.licenseFeeStatus?.amount ||
                    null, // Use manager-set license fee (can be null)
            status: application.licenseFeeStatus?.status || 'PENDING',
            description: 'Fee for issuing your water permit license upon approval'
        };

        // Calculate total, excluding license fee if not yet set
        const totalAmount = applicationFee.amount + (licenseFee.amount || 0);

        const dialogRef = this.dialog.open(PaymentDetailsDialogComponent, {
            width: '600px',
            maxWidth: '95vw',
            data: {
                application,
                applicationFee,
                licenseFee,
                totalAmount
            }
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result && result.action === 'payment') {
                this.payNow(result.application);
            }
        });
    }

    private getApplicationFeeStatus(application: any): string {
        const status = application.status?.toLowerCase();
        const paymentStatus = application.paymentStatus?.status?.toLowerCase();

        if (paymentStatus === 'paid' || paymentStatus === 'completed') {
            return 'PAID';
        } else if (status === 'submitted' || status === 'under_review') {
            return 'PENDING';
        } else if (status === 'rejected') {
            return 'NOT_REQUIRED';
        }
        return 'PENDING';
    }

    // Get the payment status to display in the Payment column
    getDisplayPaymentStatus(application: any): string {
        const status = application.status?.toLowerCase();

        if (status === 'approved') {
            // For approved applications, show license fee status
            return application.licenseFeeStatus?.status || 'PENDING';
        } else {
            // For other applications, show application fee status
            return application.paymentStatus?.status || 'PENDING';
        }
    }

    private getLicenseFeeStatus(application: any): string {
        const status = application.status?.toLowerCase();
        const paymentStatus = application.paymentStatus?.status?.toLowerCase();

        if (status === 'approved') {
            if (paymentStatus === 'paid' || paymentStatus === 'completed') {
                return 'PAID';
            } else {
                return 'PENDING';
            }
        } else if (status === 'paid') {
            return 'PAID';
        } else {
            return 'NOT_REQUIRED';
        }
    }

    viewApplication(application: any) {
        console.log('=== VIEWING APPLICATION ===');
        console.log('Application:', application);

        const dialogRef = this.dialog.open(ApplicationDetailsDialogComponent, {
            width: '800px',
            maxWidth: '90vw',
            data: {application}
        });

        dialogRef.afterClosed().subscribe(result => {
            console.log('Application details dialog closed');
        });
    }

    async payNow(application: any) {
        try {
            const dialogRef = this.dialog.open(PaymentDialogComponent, {
                width: '480px',
                maxWidth: '95vw',
                data: {
                    application,
                    paymentType: application?.status?.toLowerCase() === 'approved' ? 'LICENSE_FEE' : 'APPLICATION_FEE'
                }
            });

            dialogRef.afterClosed().subscribe(async (result) => {
                if (result && result.action === 'pay_online') {
                    await this.initiateSecurePayment(application, result.invoiceAmount);
                } else if (result && result.action === 'upload_receipt') {
                    this.uploadReceipt(application, result.invoiceAmount);
                }
            });

        } catch (error) {
            console.error('Error initiating payment:', error);
            this.notificationService.error('Error', 'Failed to initiate payment');
        }
    }

    async initiateSecurePayment(application: any, invoiceAmount?: number) {
        try {
            // Use invoice amount from dialog if provided, otherwise fetch from backend
            let licenseAmount = invoiceAmount || 10000.00; // Default

            if (!invoiceAmount) {
                try {
                    const response = await fetch(`${environment.apiURL}/workflow/invoice-data/${application.id}?type=LICENSE_FEE`, {
                        headers: {
                            'Authorization': `Bearer ${localStorage.getItem('token')}`
                        }
                    });
                    if (response.ok) {
                        const invoiceData = await response.json();
                        licenseAmount = invoiceData.amount || licenseAmount;
                    }
                } catch (invoiceError) {
                    console.warn('Could not load invoice data, using fallback amount:', invoiceError);
                    // Fallback to license type fees
                    licenseAmount = application.licenseType?.licenseFees ||
                        application.licenseFees ||
                        licenseAmount;
                }
            }

            const paymentData = {
                amount: licenseAmount,
                currency: 'MWK',
                paymentMethod: 'BOMAPAY',
                orderNumber: 'NWRA-' + Date.now(),
                description: `License fee for ${application.licenseType} - Application ${application.id}`
            };

            console.log('Processing payment:', paymentData);

            const result = await this.surfaceWaterPermitService.processPayment(application.id, paymentData);
            console.log('Payment processed:', result);

            // Step 2: Handle payment response
            if (result.status === 'COMPLETED') {
                this.notificationService.success('Success', 'Payment completed successfully!');

                // Reload applications to reflect payment
                await this.loadApplications();

            } else {
                this.notificationService.info('Info', 'Payment is being processed. Please check back later.');
            }

        } catch (error) {
            console.error('Error initiating secure payment:', error);
            this.notificationService.error('Error', 'Failed to initiate secure payment');
        }
    }

    // Payment method selection no longer needed since users choose on BOMAPay's secure page

    downloadInvoice(application: any) {
        console.log('=== DOWNLOADING INVOICE ===');
        console.log('Application:', application);

        // Check if this is for license fees (post-approval) or application fees (pre-approval)
        if (application.status?.toLowerCase() === 'approved') {
            // Use new license invoice endpoint
            const invoiceUrl = `${environment.apiURL}/workflow/license-invoice/${application.id}/download`;
            window.open(invoiceUrl, '_blank');
        } else {
            // Use existing application invoice endpoint
            const invoiceUrl = `${environment.apiURL}/applications/${application.id}/invoice/download`;
            window.open(invoiceUrl, '_blank');
        }
    }

    previewInvoice(application: any) {
        console.log('=== PREVIEWING INVOICE ===');
        console.log('Application:', application);

        const dialogRef = this.dialog.open(InvoicePreviewDialogComponent, {
            width: '900px',
            maxWidth: '95vw',
            data: {
                application,
                invoiceUrl: '', // Not needed since we use template
                invoiceType: 'application'
            }
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result === 'download') {
                this.downloadInvoice(application);
            }
        });
    }

    previewLicense(application: any) {
        console.log('=== PREVIEWING LICENSE ===');
        console.log('Application:', application);

        const dialogRef = this.dialog.open(InvoicePreviewDialogComponent, {
            width: '900px',
            maxWidth: '95vw',
            data: {
                application,
                invoiceUrl: '', // Not needed since we use template
                invoiceType: 'license'
            }
        });

        dialogRef.afterClosed().subscribe(async (result) => {
            if (result === 'download') {
                // For license download, we could implement license PDF generation
                console.log('License download requested');
            } else if (result && result.action === 'payment') {
                // User clicked Make Payment button from license preview
                console.log('Payment requested from license preview:', result.application);
                await this.payLicenseFee(result.application);
            }
        });
    }

    uploadReceipt(application: any, invoiceAmount?: number) {
        console.log('=== UPLOADING RECEIPT ===');
        console.log('Application:', application);
        console.log('Invoice Amount:', invoiceAmount);

        const dialogRef = this.dialog.open(ReceiptUploadDialogComponent, {
            width: '600px',
            disableClose: true, // Prevent closing during upload
            data: {application, invoiceAmount}
        });

        dialogRef.afterClosed().subscribe(async (result) => {
            if (result && result.success) {
                // Receipt was uploaded successfully from within the dialog
                this.notificationService.success('Upload Successful', result.message);

                // Show loading indicator while refreshing
                this.loading = true;

                try {
                    // Refresh the applications list to show updated payment status
                    await this.loadApplications();

                    // Remove the application from the list if payment is now pending verification
                    // This creates the "row removal" effect you want
                    const updatedApp = this.applications.find(app => app.id === application.id);
                    if (updatedApp && (updatedApp.paymentStatus?.status === 'PENDING' ||
                                     updatedApp.paymentStatus?.status === 'AWAITING_APPROVAL' ||
                                     updatedApp.status?.toLowerCase() === 'payment_submitted')) {
                        // Show notification that application moved to verification
                        this.notificationService.info('Status Updated',
                            'Your application has been moved to payment verification queue.');
                    }
                } catch (error) {
                    console.error('Error refreshing applications:', error);
                } finally {
                    this.loading = false;
                }
            } else if (result && !result.success) {
                // Handle any additional error cases if needed
                this.notificationService.error('Upload Failed', result.message || 'Failed to upload receipt');
            }
            // If result is null/undefined, user cancelled the dialog
        });
    }

    async submitReceiptUpload(application: any, uploadData: any, invoiceAmount?: number) {
        try {
            const formData = new FormData();
            formData.append('receipt', uploadData.file);
            formData.append('paymentMethod', uploadData.paymentMethod);
            formData.append('notes', uploadData.notes);

            // Add license requirement ID if available
            if (application.licenseRequirementId) {
                formData.append('license_requirement_id', application.licenseRequirementId);
            }

            // Use invoice amount from dialog if provided, otherwise fetch from backend
            let licenseAmount = invoiceAmount || 10000.00; // Default

            if (!invoiceAmount) {
                try {
                    const response = await fetch(`${environment.apiURL}/workflow/invoice-data/${application.id}?type=LICENSE_FEE`, {
                        headers: {
                            'Authorization': `Bearer ${localStorage.getItem('token')}`
                        }
                    });
                    if (response.ok) {
                        const invoiceData = await response.json();
                        licenseAmount = invoiceData.amount || licenseAmount;
                    }
                } catch (invoiceError) {
                    console.warn('Could not load invoice data for receipt upload, using fallback amount:', invoiceError);
                    // Fallback to license type fees
                    licenseAmount = application.licenseType?.licenseFees ||
                        application.licenseFees ||
                        licenseAmount;
                }
            }

            formData.append('amount', licenseAmount.toString());

            // Upload receipt to backend
            const response = await fetch(`${environment.apiURL}/workflow/upload-receipt/${application.id}`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: formData
            });

            if (response.ok) {
                this.notificationService.success('Success', 'Receipt uploaded successfully! Your payment will be verified shortly.');

                // Reload applications to reflect changes
                await this.loadApplications();
            } else {
                throw new Error('Upload failed');
            }

        } catch (error) {
            console.error('Error uploading receipt:', error);
            this.notificationService.error('Error', 'Failed to upload receipt. Please try again.');
        }
    }

    formatDate(dateString: string): string {
        if (!dateString) return 'N/A';

        // Handle different date formats from backend
        let date: Date;
        if (dateString.includes('-') && dateString.length === 10) {
            // Format: 2025-08-09
            date = new Date(dateString);
        } else if (dateString.includes(' ')) {
            // Format: 2025-07-09 19:17:48 or Wed Jul 09 22:17:48 EAT 2025
            date = new Date(dateString);
        } else {
            date = new Date(dateString);
        }

        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }

    async checkPaymentStatus(orderId: string, applicationId: string) {
        try {
            console.log('Checking payment status for order:', orderId);

            const statusResponse = await fetch(`${environment.apiURL}/application-payments/bomapay/status/${orderId}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            if (statusResponse.ok) {
                const statusResult = await statusResponse.json();
                console.log('Payment status:', statusResult);

                if (statusResult.orderStatus === 2) { // Payment successful
                    this.notificationService.success('Success', 'Payment completed successfully!');
                    this.showPaymentDialog = false;

                    // Reload applications to reflect payment
                    await this.loadApplications();

                } else if (statusResult.orderStatus === 6) { // Payment failed
                    this.notificationService.error('Error', 'Payment failed. Please try again.');
                } else {
                    this.notificationService.info('Info', 'Payment is being processed. Please wait.');

                    // Poll for status updates every 5 seconds
                    setTimeout(() => {
                        this.checkPaymentStatus(orderId, applicationId);
                    }, 5000);
                }
            } else {
                throw new Error('Status check failed');
            }

        } catch (error) {
            console.error('Error checking payment status:', error);
            this.notificationService.error('Error', 'Unable to check payment status');
        }
    }

    async payLicenseFee(application: any) {
        console.log('=== INITIATING LICENSE FEE PAYMENT ===');
        console.log('Application for license payment:', application);

        try {
            const dialogRef = this.dialog.open(PaymentDialogComponent, {
                width: '480px',
                maxWidth: '95vw',
                data: {application, paymentType: 'LICENSE_FEE'}
            });

            dialogRef.afterClosed().subscribe(async (result) => {
                if (result && result.action === 'pay_online') {
                    await this.initiateSecurePayment(application, result.invoiceAmount);
                } else if (result && result.action === 'upload_receipt') {
                    this.uploadReceipt(application, result.invoiceAmount);
                }
            });

        } catch (error) {
            console.error('Error initiating license fee payment:', error);
            this.notificationService.error('Error', 'Failed to initiate license fee payment');
        }
    }

    formatCurrency(amount: number): string {
        if (!amount) return 'N/A';
        return `MWK ${new Intl.NumberFormat('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(amount)}`;
    }

    setSelectedApp(app: any) {
        this.selectedApp = app;
    }

    downloadReceiptTemplate() {
        // This could be a template or instructions for payment
        const templateUrl = `${environment.apiURL}/templates/payment-receipt-template.pdf`;
        window.open(templateUrl, '_blank');
    }

    isApplicationNeedsRevision(application: any): boolean {
        const status = application?.status?.toLowerCase();
        return status === 'needs_revision' || status === 'needs revision';
    }

    editApplication(application: any) {
        console.log('=== EDITING APPLICATION FOR REVISION ===');
        console.log('Application:', application);

        // Get license type ID from the application
        const licenseTypeId = application.licenseTypeId || application.coreLicenseType?.id || application.licenseType?.id;

        console.log('License Type ID extracted:', licenseTypeId);
        console.log('Application ID:', application.id);
        console.log('Available fields in application:', Object.keys(application));

        if (!licenseTypeId) {
            console.error('No license type ID found for application:', application);
            this.notificationService.error('Error', 'Unable to determine license type for this application.');
            return;
        }

        if (!application.id) {
            console.error('No application ID found for application:', application);
            this.notificationService.error('Error', 'Unable to determine application ID.');
            return;
        }

        // Construct the navigation path
        const navigationPath = ['/e-services/home', licenseTypeId, 'edit', application.id];
        console.log('Navigating to:', navigationPath);

        // Navigate to edit form with license type ID and application ID
        this.router.navigate(navigationPath, {
            queryParams: {
                revision: 'true',
                from: 'my-applications'
            }
        }).then(success => {
            console.log('Navigation success:', success);
        }).catch(error => {
            console.error('Navigation error:', error);
            this.notificationService.error('Navigation Error', 'Failed to open edit form. Please try again.');
        });
    }

    // Filter methods
    hasActiveFilters(): boolean {
        return !this.filters.status.all || !this.filters.payment.all || !this.filters.dateRange.all;
    }

    getActiveFilterCount(): number {
        let count = 0;

        if (!this.filters.status.all) {
            count += Object.entries(this.filters.status)
                .filter(([key, value]) => key !== 'all' && value).length;
        }

        if (!this.filters.payment.all) {
            count += Object.entries(this.filters.payment)
                .filter(([key, value]) => key !== 'all' && value).length;
        }

        if (!this.filters.dateRange.all) {
            count += Object.entries(this.filters.dateRange)
                .filter(([key, value]) => key !== 'all' && value).length;
        }

        return count;
    }

    onStatusAllChange(event: any): void {
        if (event.checked) {
            // Uncheck all individual status filters
            Object.keys(this.filters.status).forEach(key => {
                if (key !== 'all') {
                    this.filters.status[key] = false;
                }
            });
        }
    }

    onStatusFilterChange(): void {
        // If any individual filter is checked, uncheck "all"
        const hasIndividualFilters = Object.entries(this.filters.status)
            .some(([key, value]) => key !== 'all' && value);

        if (hasIndividualFilters) {
            this.filters.status.all = false;
        }
    }

    onPaymentAllChange(event: any): void {
        if (event.checked) {
            // Uncheck all individual payment filters
            Object.keys(this.filters.payment).forEach(key => {
                if (key !== 'all') {
                    this.filters.payment[key] = false;
                }
            });
        }
    }

    onPaymentFilterChange(): void {
        // If any individual filter is checked, uncheck "all"
        const hasIndividualFilters = Object.entries(this.filters.payment)
            .some(([key, value]) => key !== 'all' && value);

        if (hasIndividualFilters) {
            this.filters.payment.all = false;
        }
    }

    onDateRangeAllChange(event: any): void {
        if (event.checked) {
            // Uncheck all individual date range filters
            Object.keys(this.filters.dateRange).forEach(key => {
                if (key !== 'all') {
                    this.filters.dateRange[key] = false;
                }
            });
        }
    }

    onDateRangeFilterChange(): void {
        // If any individual filter is checked, uncheck "all"
        const hasIndividualFilters = Object.entries(this.filters.dateRange)
            .some(([key, value]) => key !== 'all' && value);

        if (hasIndividualFilters) {
            this.filters.dateRange.all = false;
        }
    }

    clearAllFilters(): void {
        this.filters = {
            status: {
                all: true,
                submitted: false,
                under_review: false,
                approved: false,
                rejected: false,
                paid: false,
                pending: false,
                needs_revision: false
            },
            payment: {
                all: true,
                paid: false,
                pending: false,
                completed: false,
                failed: false,
                awaiting_approval: false
            },
            dateRange: {
                all: true,
                last_week: false,
                last_month: false,
                last_3_months: false,
                last_6_months: false,
                last_year: false
            }
        };
        this.applyFilters();
    }

    applyFilters(): void {
        let filtered = [...this.applications];

        // Apply status filters
        if (!this.filters.status.all) {
            const selectedStatuses = Object.entries(this.filters.status)
                .filter(([key, value]) => key !== 'all' && value)
                .map(([key]) => key);

            if (selectedStatuses.length > 0) {
                filtered = filtered.filter(app => {
                    const appStatus = app.status?.toLowerCase().replace(' ', '_');
                    return selectedStatuses.includes(appStatus);
                });
            }
        }

        // Apply payment filters
        if (!this.filters.payment.all) {
            const selectedPayments = Object.entries(this.filters.payment)
                .filter(([key, value]) => key !== 'all' && value)
                .map(([key]) => key);

            if (selectedPayments.length > 0) {
                filtered = filtered.filter(app => {
                    // For APPROVED applications, check license fee status; for others, check payment status
                    const paymentStatus = (app.status?.toLowerCase() === 'approved')
                        ? app.licenseFeeStatus?.status?.toLowerCase()
                        : app.paymentStatus?.status?.toLowerCase();
                    return selectedPayments.includes(paymentStatus);
                });
            }
        }

        // Apply date range filters
        if (!this.filters.dateRange.all) {
            const selectedRanges = Object.entries(this.filters.dateRange)
                .filter(([key, value]) => key !== 'all' && value)
                .map(([key]) => key);

            if (selectedRanges.length > 0) {
                const now = new Date();
                filtered = filtered.filter(app => {
                    const appDate = new Date(app.applicationDate);

                    return selectedRanges.some(range => {
                        switch (range) {
                            case 'last_week':
                                const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                                return appDate >= weekAgo;
                            case 'last_month':
                                const monthAgo = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
                                return appDate >= monthAgo;
                            case 'last_3_months':
                                const threeMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 3, now.getDate());
                                return appDate >= threeMonthsAgo;
                            case 'last_6_months':
                                const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 6, now.getDate());
                                return appDate >= sixMonthsAgo;
                            case 'last_year':
                                const yearAgo = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
                                return appDate >= yearAgo;
                            default:
                                return false;
                        }
                    });
                });
            }
        }

        this.filteredApplications = filtered;
        // Clear selection when filters change
        this.selectedApplications = [];
    }

    // Selection methods
    isAllSelected(): boolean {
        return this.filteredApplications.length > 0 &&
               this.selectedApplications.length === this.filteredApplications.length;
    }

    isIndeterminate(): boolean {
        return this.selectedApplications.length > 0 &&
               this.selectedApplications.length < this.filteredApplications.length;
    }

    masterToggle(): void {
        if (this.isAllSelected()) {
            this.selectedApplications = [];
        } else {
            this.selectedApplications = [...this.filteredApplications];
        }
    }

    toggleSelection(application: any): void {
        const index = this.selectedApplications.findIndex(app => app.id === application.id);
        if (index > -1) {
            this.selectedApplications.splice(index, 1);
        } else {
            this.selectedApplications.push(application);
        }
    }

    isSelected(application: any): boolean {
        return this.selectedApplications.some(app => app.id === application.id);
    }

    clearSelection(): void {
        this.selectedApplications = [];
    }

    // Bulk actions
    renewSelected(): void {
        if (this.selectedApplications.length === 0) {
            this.notificationService.warn('Warning', 'Please select applications to renew');
            return;
        }

        const renewableApps = this.selectedApplications.filter(app =>
            app.status?.toLowerCase() === 'approved' || app.status?.toLowerCase() === 'paid'
        );

        if (renewableApps.length === 0) {
            this.notificationService.warn('Warning', 'No renewable applications selected. Only approved or paid applications can be renewed.');
            return;
        }

        const dialogRef = this.dialog.open(RenewalConfirmationDialogComponent, {
            width: '500px',
            data: {
                applications: renewableApps,
                count: renewableApps.length
            }
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result) {
                this.processRenewals(renewableApps);
            }
        });
    }

    private async processRenewals(applications: any[]): Promise<void> {
        try {
            // For now, handle single application renewal
            if (applications.length > 1) {
                this.notificationService.warn('Warning', 'Please select one application at a time for renewal');
                return;
            }

            const app = applications[0];

            // Get the renewal license type ID for this application
            const renewalLicenseTypeId = await this.findRenewalLicenseTypeId(app.licenseTypeId);

            if (!renewalLicenseTypeId) {
                this.notificationService.error('Error', 'No renewal type found for this license type');
                return;
            }

            // Navigate to renewal form with proper parameters
            this.router.navigate(['/e-services/home', renewalLicenseTypeId, 'renew'], {
                queryParams: {
                    autofill: 'true',
                    sourceApplicationId: app.id,
                    licenseNumber: app.licenseNumber || app.license?.licenseNumber
                }
            });

            this.clearSelection();

        } catch (error) {
            console.error('Error processing renewal:', error);
            this.notificationService.error('Error', 'Failed to start renewal process');
        }
    }

    private async findRenewalLicenseTypeId(originalLicenseTypeId: string): Promise<string | null> {
        try {
            // Get the original license type name
            const originalLicenseType = await this.licenseTypeService.getById(originalLicenseTypeId);
            if (!originalLicenseType) {
                return null;
            }

            // Map original type name to renewal type name
            const originalName = originalLicenseType.name;
            let renewalName = '';

            if (originalName.startsWith('New ')) {
                renewalName = originalName.replace('New ', 'Renewal ');
            } else {
                // Handle other patterns if needed
                renewalName = 'Renewal ' + originalName;
            }

            // Find the renewal license type by name
            const allLicenseTypes = await this.licenseTypeService.getAll();
            const renewalType = allLicenseTypes.find(type =>
                type.name === renewalName ||
                type.name === renewalName.replace('Renewal ', 'Renewal of ')
            );

            return renewalType ? renewalType.id : null;

        } catch (error) {
            console.error('Error finding renewal license type:', error);
            return null;
        }
    }

    exportSelected(): void {
        if (this.selectedApplications.length === 0) {
            this.notificationService.warn('Warning', 'Please select applications to export');
            return;
        }

        const exportData = this.selectedApplications.map(app => ({
            'Application ID': app.id,
            'Type': app.licenseType || 'Water Permit Application',
            'Applicant': app.applicantName || app.clientName,
            'Status': this.getStatusText(app.status),
            'Payment Status': this.getPaymentStatusText(app.paymentStatus?.status),
            'Amount': this.formatCurrency(app.paymentStatus?.amount || app.applicationFees || 5000),
            'Date Submitted': this.formatDate(app.applicationDate)
        }));

        this.downloadCSV(exportData, 'selected-applications.csv');
        this.notificationService.success('Success', 'Applications exported successfully');
    }

    private downloadCSV(data: any[], filename: string): void {
        if (data.length === 0) return;

        const headers = Object.keys(data[0]);
        const csvContent = [
            headers.join(','),
            ...data.map(row => headers.map(header =>
                `"${(row[header] || '').toString().replace(/"/g, '""')}"`
            ).join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);

        link.setAttribute('href', url);
        link.setAttribute('download', filename);
        link.style.visibility = 'hidden';

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    async openLicenseSelectionDialog(): Promise<void> {
        try {
            const dialogResult = await this.licenseSelectionDialogService.openNewLicenseDialog();

            dialogResult.subscribe(result => {
                if (result) {
                    switch (result.action) {
                        case 'apply':
                            this.navigateToApplication(result.license);
                            break;
                        case 'details':
                            this.showLicenseDetails(result.license);
                            break;
                        case 'view_all':
                            this.router.navigate(['/e-services/home']);
                            break;
                    }
                }
            });

        } catch (error) {
            // Error handling is already done in the service
            console.error('Error opening license selection dialog:', error);
        }
    }

    private navigateToApplication(license: any): void {
        // Navigate to the appropriate application form based on license type
        // This would be your existing navigation logic
        console.log('Navigating to application for license:', license);

        // Example navigation - adjust based on your routing structure
        switch (license.id) {
            case 1:
                this.router.navigate(['/e-services/surface-water-permit']);
                break;
            case 2:
                this.router.navigate(['/e-services/groundwater-permit']);
                break;
            case 3:
                this.router.navigate(['/e-services/effluent-discharge-permit']);
                break;
            case 4:
                this.router.navigate(['/e-services/water-storage-permit']);
                break;
            default:
                this.router.navigate(['/e-services/home']);
        }
    }

    private showLicenseDetails(license: any): void {
        // Show detailed information about the license
        this.notificationService.info('License Details',
            `${license.name}: ${license.description}`);
    }

    /**
     * Helper method to safely get application type from applicationMetadata
     * Handles both string and object formats
     */
    getApplicationType(app: any): string | null {
        if (!app) return null;

        // First try to get from direct applicationType field
        if (app.applicationType) {
            return app.applicationType;
        }

        // Then try to parse from applicationMetadata if it's a string
        if (app.applicationMetadata) {
            try {
                if (typeof app.applicationMetadata === 'string') {
                    const parsed = JSON.parse(app.applicationMetadata);
                    return parsed.applicationType || null;
                } else if (typeof app.applicationMetadata === 'object') {
                    return app.applicationMetadata.applicationType || null;
                }
            } catch (error) {
                console.warn('Error parsing applicationMetadata:', error);
            }
        }

        return null;
    }

    protected readonly JSON = JSON;
}
