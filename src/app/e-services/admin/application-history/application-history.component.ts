import {Component, OnInit} from '@angular/core';
import {CommonModule} from '@angular/common';
import {MatDialog} from '@angular/material/dialog';
import {SelectionModel} from '@angular/cdk/collections';
import {COMMON_MODULES} from '../../../custom-material/custom-material.module';
import {NotificationService} from '../../../shared/services/notification.service';
import {ApplicationDetailsDialogComponent} from '../all-applications/application-details-dialog.component';
import {PaymentReceiptsDialogComponent} from '../all-applications/dialogs/payment-receipts-dialog.component';
import {EmailApplicantDialogComponent} from '../all-applications/dialogs/email-applicant-dialog.component';
import {StatusDetailsDialogComponent} from '../../my-applications/dialogs/status-details-dialog.component';
import {PaymentDetailsDialogComponent} from '../../my-applications/dialogs/payment-details-dialog.component';
import {ApiService} from "../../../shared/services/api.service";
import {MatMenu, MatMenuContent, MatMenuItem, MatMenuTrigger} from "@angular/material/menu";
import {CoreLicenseTypeService} from '../../../shared/services/core-license-type.service';

@Component({
    selector: 'app-application-history',
    standalone: true,
    imports: [CommonModule, ...COMMON_MODULES, MatMenu, MatMenuTrigger, MatMenuItem, MatMenuContent],
    templateUrl: './application-history.component.html',
    styleUrls: ['./application-history.component.scss', '../all-applications/all-applications.component.scss']
})
export class ApplicationHistoryComponent implements OnInit {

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
    displayedColumns: string[] = ['select', 'applicant', 'type', 'priority', 'status', 'payment', 'date', 'actions'];
    selection = new SelectionModel<any>(true, []);

    // Filters
    selectedPaymentStatus: string = '';
    selectedLicenseType: string = '';
    selectedApplicationType: string = '';
    searchTerm: string = '';
    selectedApp: any = null;
    dateFrom: Date | null = null;
    dateTo: Date | null = null;

    constructor(
        private licenseTypeService: CoreLicenseTypeService,
        private apiService: ApiService,
        private notificationService: NotificationService,
        private dialog: MatDialog
    ) {
    }

    async ngOnInit() {
        try {
            await this.loadLicenseTypes();
            await this.loadApplicationHistory();
        } catch (error) {
            console.error('Error loading data:', error);
            this.notificationService.error('Error', 'Failed to load application history');
        } finally {
            this.loading = false;
        }
    }

    async loadApplicationHistory(useBackendDateFilter: boolean = false) {
        try {
            this.loading = true;

            // Build URL - only add date parameters when doing deep search
            let url = `/license-applications/application-history?page=${this.currentPage}&limit=${this.pageSize}`;

            if (useBackendDateFilter) {
                if (this.dateFrom) {
                    url += `&dateFrom=${this.formatDateForBackend(this.dateFrom)}`;
                }
                if (this.dateTo) {
                    url += `&dateTo=${this.formatDateForBackend(this.dateTo)}`;
                }
            }

            const response = await this.apiService.get<any>(url);

            console.log('=== APPLICATION HISTORY RESPONSE ===');
            console.log('Response:', response);

            if (response && response.applications && Array.isArray(response.applications)) {
                this.applications = response.applications.map((ap: any) => {
                    if (ap.applicationMetadata) {
                        try {
                            ap.metadata = JSON.parse(ap.applicationMetadata);
                            ap.type = ap.metadata.applicationType || ap.type;
                        } catch (e) {
                            console.warn('Failed to parse applicationMetadata for app', ap.id, e);
                            ap.metadata = {};
                        }
                    } else {
                        ap.metadata = {};
                    }
                    return ap;
                });

                this.totalElements = response.totalElements || 0;
                this.totalPages = response.totalPages || 0;
                this.currentPage = response.currentPage || 0;
            } else {
                console.error('Unexpected response format:', response);
                this.applications = [];
                this.totalElements = 0;
                this.totalPages = 0;
            }

            this.filteredApplications = [...this.applications];

            console.log('Total applications in history:', this.applications.length);
            console.log('Pagination:', {
                currentPage: this.currentPage,
                pageSize: this.pageSize,
                totalElements: this.totalElements,
                totalPages: this.totalPages
            });

        } catch (error: any) {
            console.error('Error loading application history:', error);
            this.notificationService.error('Error', 'Failed to load application history');
            this.applications = [];
            this.filteredApplications = [];
        } finally {
            this.loading = false;
        }
    }

    async loadLicenseTypes() {
        try {
            const types = await this.licenseTypeService.getAll();
            this.licenseTypes = types || [];
        } catch (error) {
            console.error('Error loading license types:', error);
            this.licenseTypes = [];
        }
    }

    applyFilters() {
        this.filteredApplications = this.applications.filter(app => {
            const matchesSearch = this.searchTerm === '' ||
                app.applicantName?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                app.applicantEmail?.toLowerCase().includes(this.searchTerm.toLowerCase());

            const matchesPaymentStatus = this.selectedPaymentStatus === '' ||
                this.matchesPaymentFilter(app, this.selectedPaymentStatus);

            const matchesLicenseType = this.selectedLicenseType === '' ||
                app.licenseType?.toLowerCase() === this.selectedLicenseType.toLowerCase();

            const matchesApplicationType = this.selectedApplicationType === '' ||
                app.type?.toLowerCase() === this.selectedApplicationType.toLowerCase();

            // Frontend date filtering
            const matchesDateRange = this.matchesDateFilter(app);

            return matchesSearch && matchesPaymentStatus && matchesLicenseType && matchesApplicationType && matchesDateRange;
        });
    }

    matchesDateFilter(app: any): boolean {
        if (!this.dateFrom && !this.dateTo) {
            return true; // No date filter applied
        }

        if (!app.applicationDate) {
            return false; // No date on application
        }

        const appDate = new Date(app.applicationDate);
        appDate.setHours(0, 0, 0, 0); // Reset time for date-only comparison

        if (this.dateFrom) {
            const fromDate = new Date(this.dateFrom);
            fromDate.setHours(0, 0, 0, 0);
            if (appDate < fromDate) {
                return false;
            }
        }

        if (this.dateTo) {
            const toDate = new Date(this.dateTo);
            toDate.setHours(23, 59, 59, 999); // End of day
            if (appDate > toDate) {
                return false;
            }
        }

        return true;
    }

    matchesPaymentFilter(app: any, filterStatus: string): boolean {
        if (!app.payments || app.payments.length === 0) {
            return filterStatus === 'pending';
        }

        const paymentStatuses = app.payments.map((p: any) => p.paymentStatus?.toLowerCase() || 'pending');

        if (filterStatus === 'paid') {
            return paymentStatuses.every((status: string) => status === 'paid');
        }

        return paymentStatuses.some((status: string) => status === filterStatus.toLowerCase());
    }

    clearFilters() {
        this.searchTerm = '';
        this.selectedPaymentStatus = '';
        this.selectedLicenseType = '';
        this.selectedApplicationType = '';
        this.dateFrom = null;
        this.dateTo = null;
        this.currentPage = 0;
        this.loadApplicationHistory();
    }

    getActiveFiltersCount(): number {
        let count = 0;
        if (this.searchTerm) count++;
        if (this.selectedPaymentStatus) count++;
        if (this.selectedLicenseType) count++;
        if (this.selectedApplicationType) count++;
        if (this.dateFrom) count++;
        if (this.dateTo) count++;
        return count;
    }

    deepSearch() {
        if (!this.dateFrom && !this.dateTo) {
            this.notificationService.error('Error', 'Please select at least one date filter for deep search.');
            return;
        }
        this.currentPage = 0;
        // Pass true to use backend date filtering
        this.loadApplicationHistory(true);
    }

    formatDateForBackend(date: Date): string {
        // Format: YYYY-MM-DD
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    // Pagination methods
    changePage(page: number) {
        if (page >= 0 && page < this.totalPages) {
            this.currentPage = page;
            this.loadApplicationHistory();
        }
    }

    changePageSize(newSize: number) {
        this.pageSize = newSize;
        this.currentPage = 0;
        this.loadApplicationHistory();
    }

    nextPage() {
        if (this.hasNextPage) {
            this.changePage(this.currentPage + 1);
        }
    }

    previousPage() {
        if (this.hasPreviousPage) {
            this.changePage(this.currentPage - 1);
        }
    }

    get hasNextPage(): boolean {
        return this.currentPage < this.totalPages - 1;
    }

    get hasPreviousPage(): boolean {
        return this.currentPage > 0;
    }

    getPageNumbers(): number[] {
        const maxVisiblePages = 5;
        const pages: number[] = [];

        let startPage = Math.max(0, this.currentPage - Math.floor(maxVisiblePages / 2));
        let endPage = Math.min(this.totalPages - 1, startPage + maxVisiblePages - 1);

        if (endPage - startPage < maxVisiblePages - 1) {
            startPage = Math.max(0, endPage - maxVisiblePages + 1);
        }

        for (let i = startPage; i <= endPage; i++) {
            pages.push(i);
        }

        return pages;
    }

    getPaginationInfo(): string {
        const start = this.currentPage * this.pageSize + 1;
        const end = Math.min((this.currentPage + 1) * this.pageSize, this.totalElements);
        return `Showing ${start}-${end} of ${this.totalElements} applications`;
    }

    // Application details
    viewApplication(app: any) {
        const dialogRef = this.dialog.open(ApplicationDetailsDialogComponent, {
            width: '90%',
            maxWidth: '1200px',
            data: {
                selectedApplication: app,
                currentApplicationIndex: this.filteredApplications.indexOf(app),
                filteredApplications: this.filteredApplications
            }
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result && result.success) {
                this.loadApplicationHistory();
            }
        });
    }

    // Payment methods
    viewPaymentReceipts(app: any) {
        this.dialog.open(PaymentReceiptsDialogComponent, {
            width: '800px',
            data: { application: app }
        });
    }

    viewLicensePaymentReceipts(app: any) {
        this.dialog.open(PaymentReceiptsDialogComponent, {
            width: '800px',
            data: { application: app, isLicensePayment: true }
        });
    }

    hasApplicationPaymentAwaitingVerification(app: any): boolean {
        if (!app.payments || app.payments.length === 0) return false;
        return app.payments.some((payment: any) =>
            payment.coreFeesType?.name === 'APPLICATION_FEE' &&
            payment.paymentStatus === 'AWAITING_APPROVAL'
        );
    }

    hasLicensePaymentAwaitingVerification(app: any): boolean {
        if (!app.payments || app.payments.length === 0) return false;
        return app.payments.some((payment: any) =>
            payment.coreFeesType?.name === 'LICENSE_FEE' &&
            payment.paymentStatus === 'AWAITING_APPROVAL'
        );
    }

    emailApplicant(app: any) {
        this.dialog.open(EmailApplicantDialogComponent, {
            width: '600px',
            data: { application: app }
        });
    }

    showStatusDetails(app: any) {
        this.dialog.open(StatusDetailsDialogComponent, {
            width: '500px',
            data: { application: app }
        });
    }

    showPaymentDetails(app: any) {
        this.dialog.open(PaymentDetailsDialogComponent, {
            width: '600px',
            data: { application: app }
        });
    }

    // Payment display helpers
    areAllPaymentsPaid(app: any): boolean {
        if (['VARIATION', 'TRANSFER'].includes(app.type)) return false;
        if (!app.payments || app.payments.length === 0) return false;
        return app.payments.every((payment: any) => payment.paymentStatus === 'PAID');
    }

    getPaymentTypeLabel(typeName: string): string {
        if (!typeName) return 'Payment';
        return typeName.replace('_', ' ').toLowerCase()
            .replace(/\b\w/g, (l: string) => l.toUpperCase());
    }

    getPaymentStatusDisplay(status: string): string {
        if (!status) return 'Pending';
        return status.replace('_', ' ').toLowerCase()
            .replace(/\b\w/g, (l: string) => l.toUpperCase());
    }

    getPaymentStatusClass(status: string): string {
        const statusLower = status?.toLowerCase() || 'pending';
        return `payment-status-${statusLower}`;
    }

    getStatusColor(status: string): string {
        switch (status?.toLowerCase()) {
            case 'submitted': return '#2196F3';
            case 'under_review': return '#FF9800';
            case 'approved': return '#4CAF50';
            case 'rejected': return '#F44336';
            case 'pending': return '#9E9E9E';
            default: return '#9E9E9E';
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

    setSelectedApp(app: any) {
        this.selectedApp = app;
    }

    // Export functionality (can be added later)
    exportToCsv() {
        this.notificationService.info('Export', 'CSV export functionality coming soon');
    }

    exportToPdf() {
        this.notificationService.info('Export', 'PDF export functionality coming soon');
    }
}
