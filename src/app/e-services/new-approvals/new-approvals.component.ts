import {Component, OnInit} from '@angular/core';
import {CommonModule} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {MatButtonModule} from '@angular/material/button';
import {MatIconModule} from '@angular/material/icon';
import {MatMenuModule} from '@angular/material/menu';
import {MatDialog} from '@angular/material/dialog';
import {ApiService} from '../../shared/services/api.service';
import {NotificationService} from '../../shared/services/notification.service';
import {AssessmentDialogComponent} from './assessment-dialog.component';
import {ViewAssessmentDialogComponent} from './view-assessment-dialog.component';
import {CEOApprovalDialogComponent} from './ceo-approval-dialog.component';
import {DRSAuthorizationDialogComponent} from './drs-authorization-dialog.component';
import {AuthService} from '../../shared/services/auth.service';
import {InvoicePreviewDialogComponent} from '../my-applications/dialogs/invoice-preview-dialog.component';

@Component({
    selector: 'app-new-approvals',
    standalone: true,
    imports: [CommonModule, FormsModule, MatButtonModule, MatIconModule, MatMenuModule],
    templateUrl: './new-approvals.component.html',
    styleUrls: ['./new-approvals.component.scss']
})
export class NewApprovalsComponent implements OnInit {
    applications: any[] = [];
    loading: boolean = false;
    selectedApp: any = null;
    currentUserRole: string = '';
    isOpeningAssessment: boolean = false;

    constructor(
        private apiService: ApiService,
        private notificationService: NotificationService,
        private dialog: MatDialog,
        private authService: AuthService
    ) {
    }

    async ngOnInit() {
        await this.loadCurrentUserRole();
        this.loadApprovedApplications();
    }

    async loadCurrentUserRole() {
        try {
            const user = this.authService.getCurrentUser();
            this.currentUserRole = user?.sysUserGroup?.name?.toLowerCase() || '';
            console.log('=== USER ROLE LOADED ===');
            console.log('Current user:', user);
            console.log('User role:', this.currentUserRole);
        } catch (error) {
            console.error('Error loading user role:', error);
        }
    }

    async loadApprovedApplications() {
        this.loading = true;
        try {
            let status = ['FIELD_ASSESSMENT_APPROVED', 'AWAITING_MANAGER_REVIEW','SUBMITTED'];
            let workFlowStep = 1

            console.log('=== LOADING APPLICATIONS ===');
            console.log('Current user role:', this.currentUserRole);

            // License managers see PENDING_SCHEDULE applications
            if (this.currentUserRole === 'licensing_manager' || this.currentUserRole === 'license_manager') {
                status = ['PENDING_SCHEDULE','APPROVED'];
                workFlowStep = 2
            }
            // DRS sees PENDING_SCHEDULE_AUTHORIZATION applications
            else if (this.currentUserRole === 'drs') {
                status = ['PENDING_SCHEDULE_AUTHORIZATION'];
                workFlowStep = 3
            }
            // CEO sees AUTHORIZED_SCHEDULE applications
            else if (this.currentUserRole === 'ceo') {
                status = ['AUTHORIZED_SCHEDULE'];
                workFlowStep = 4
            }

            console.log('Fetching applications with status:', status);
            this.applications = await this.apiService.get<any[]>(`/license-applications/by-status`, {
                status,
                workflowStep: workFlowStep
            });
            console.log('Applications loaded:', this.applications);
        } catch (error) {
            console.error('Error loading applications:', error);
            this.notificationService.error('Error', 'Failed to load applications');
        } finally {
            this.loading = false;
        }
    }

    setSelectedApp(app: any) {
        this.selectedApp = app;
        console.log('=== SELECTED APP ===');
        console.log('Selected application:', app);
        console.log('Current user role:', this.currentUserRole);
        console.log('Should show DRS action?', this.currentUserRole === 'drs');
    }

    async openAssessmentDialog() {
        if (this.isOpeningAssessment) return;
        
        this.isOpeningAssessment = true;
        try {
            console.log('=== OPENING ASSESSMENT DIALOG ===');
            console.log('Application ID:', this.selectedApp.id);

            // Get assessment data if it exists
            let existingAssessment = null;
            let isEditMode = false;
            
            try {
                existingAssessment = await this.apiService.get(`/workflow/assessment/${this.selectedApp.id}`);
                console.log('Raw assessment response:', existingAssessment);
                
                // Check if it's valid assessment data - focus on actual data values
                const isValidAssessment = existingAssessment && 
                    existingAssessment.calculatedRental > 0 &&
                    existingAssessment.quantity > 0 &&
                    existingAssessment.rate > 0;
                
                if (isValidAssessment) {
                    isEditMode = true;
                    console.log('Found existing valid assessment:', existingAssessment);
                } else {
                    // Reset to null if it's just placeholder data
                    existingAssessment = null;
                    isEditMode = false;
                    console.log('No valid assessment found (placeholder or incomplete data), will create new one');
                }
            } catch (error) {
                console.log('No assessment found, will create new one');
            }

            const dialogRef = this.dialog.open(AssessmentDialogComponent, {
                width: '800px',
                maxHeight: '90vh',
                data: {
                    application: this.selectedApp,
                    existingAssessment: existingAssessment,
                    isEditMode: isEditMode
                }
            });
            
            // Reset loading state after dialog opens
            this.isOpeningAssessment = false;

            dialogRef.afterClosed().subscribe(async (result) => {
                if (result) {
                    try {
                        // Use appropriate endpoint based on edit mode
                        await this.submitAssessment(result, isEditMode);
                    } catch (error) {
                        // Reset loading state in dialog if it's still open
                        if (dialogRef.componentInstance) {
                            dialogRef.componentInstance.isSubmitting = false;
                        }
                        // Reopen dialog to allow user to try again
                        this.openAssessmentDialog();
                    }
                }
            });
        } catch (error) {
            console.error('Error opening assessment dialog:', error);
            this.notificationService.error('Error', 'Failed to load assessment data');
            this.isOpeningAssessment = false;
        }
    }


    async submitAssessment(result: any, isEditMode: boolean = false) {
        try {
            console.log('Submitting assessment...');
            console.log('Assessment result:', result);
            console.log('Assessment result:', result);
            const formData = new FormData();
            
            // Add assessment data with correct action
            formData.append('action', isEditMode ? 'update' : 'submit');
            formData.append('assessmentNotes', result.assessmentNotes || '');
            formData.append('rentalQuantity', result.rentalQuantity?.toString() || '0');
            formData.append('rentalRate', result.rentalRate?.toString() || '0');
            formData.append('calculatedRental', result.calculatedRental?.toString() || '0');
            formData.append('recommendedDate', result.recommendedDate ? result.recommendedDate.toISOString() : new Date().toISOString());
            formData.append('scheduleNotes', result.scheduleNotes || '');
            
            // Add existing file paths for transfer applications
            if (result.existingFilePaths) {
                formData.append('existingFilePaths', result.existingFilePaths);
                console.log('Added existingFilePaths:', result.existingFilePaths);
            }
            
            // Add existing file paths for transfer applications
            if (result.existingFilePaths) {
                formData.append('existingFilePaths', result.existingFilePaths);
                console.log('Added existingFilePaths:', result.existingFilePaths);
            }
            
            // Add files to remove if any
            if (result.filesToRemove && result.filesToRemove.length > 0) {
                formData.append('filesToRemove', JSON.stringify(result.filesToRemove));
            }
            
            // Add files with size check - one at a time to avoid 413 errors
            if (result.files && result.files.length > 0) {
                // Check individual file sizes
                const maxFileSize = 2 * 1024 * 1024; // 2MB per file limit
                const largeFiles = result.files.filter(file => file.size > maxFileSize);
                
                if (largeFiles.length > 0) {
                    const fileNames = largeFiles.map(f => f.name).join(', ');
                    this.notificationService.error('Error', `Files too large (max 2MB each): ${fileNames}`);
                    throw new Error('File size validation failed');
                }
                
                // Add files individually
                for (let i = 0; i < result.files.length; i++) {
                    formData.append('assessmentFiles', result.files[i]);
                }
            }
            
            // Use appropriate endpoint based on edit mode
            const endpoint = isEditMode ? 
                `/workflow/update-assessment/${this.selectedApp.id}` : 
                `/workflow/complete-assessment/${this.selectedApp.id}`;
            
            await this.apiService.postFormData(endpoint, formData);
            this.notificationService.success('Success', isEditMode ? 'Assessment updated successfully' : 'Assessment created successfully');
            await this.loadApprovedApplications();
        } catch (error: any) {
            console.error('Assessment save error:', error);
            const errorMessage = error?.error?.error || error?.message || 'Failed to save assessment';
            this.notificationService.error('Error', errorMessage);
            throw error; // Re-throw to trigger error handling in dialog
        }
    }

    // Method removed as it's now integrated into submitAssessment

    async viewAssessment() {
        try {
            console.log('=== FETCHING ASSESSMENT DATA ===');
            console.log('Application ID:', this.selectedApp.id);

            // Fetch real assessment data from backend
            const assessmentData = await this.apiService.get(`/workflow/assessment/${this.selectedApp.id}`);
            console.log('Assessment data received:', assessmentData);

            const dialogRef = this.dialog.open(ViewAssessmentDialogComponent, {
                width: '900px',
                maxHeight: '90vh',
                data: {application: this.selectedApp, assessment: assessmentData}
            });

            dialogRef.afterClosed().subscribe(async (result) => {
                if (result) {
                    try {
                        await this.handleManagerReview(result);
                    } catch (error) {
                        // Reset loading states in dialog if it's still open
                        if (dialogRef.componentInstance) {
                            dialogRef.componentInstance.isApproving = false;
                            dialogRef.componentInstance.isRejecting = false;
                        }
                        // Reopen dialog to allow user to try again
                        this.viewAssessment();
                    }
                }
            });
        } catch (error) {
            console.error('Error fetching assessment data:', error);
            this.notificationService.error('Error', 'Failed to load assessment data');
        }
    }

    async handleManagerReview(result: any) {
        try {
            const formData = new FormData();
            formData.append('action', result.action);
            formData.append('managerNotes', result.managerNotes);

            result.files.forEach((file: File) => {
                formData.append('managerFiles', file);
            });

            await this.apiService.postFormData(`/workflow/manager-review/${this.selectedApp.id}`, formData);

            const message = result.action === 'approve' ? 'Schedule approved successfully' : 'Schedule rejected';
            this.notificationService.success('Success', message);
            this.loadApprovedApplications();
        } catch (error) {
            this.notificationService.error('Error', 'Failed to process review');
            throw error; // Re-throw to trigger error handling in dialog
        }
    }

    async viewScheduleForAuthorization() {
        try {
            console.log('=== DRS VIEWING SCHEDULE FOR AUTHORIZATION ===');
            console.log('Application ID:', this.selectedApp.id);

            // Fetch real assessment data from backend
            const assessmentData = await this.apiService.get(`/workflow/assessment/${this.selectedApp.id}`);
            console.log('DRS - Assessment data received:', assessmentData);

            const dialogRef = this.dialog.open(DRSAuthorizationDialogComponent, {
                width: '1000px',
                maxHeight: '90vh',
                data: {
                    application: this.selectedApp,
                    assessment: assessmentData
                }
            });

            dialogRef.afterClosed().subscribe(async (result) => {
                if (result) {
                    try {
                        await this.handleDRSAuthorization(result);
                    } catch (error) {
                        // Reopen dialog to allow user to try again
                        this.viewScheduleForAuthorization();
                    }
                }
            });
        } catch (error) {
            console.error('Error fetching assessment data for DRS:', error);
            this.notificationService.error('Error', 'Failed to load assessment data');
        }
    }

    async handleDRSAuthorization(result: any) {
        try {
            const formData = new FormData();
            formData.append('action', result.action);
            formData.append('drsNotes', result.drsNotes || '');

            await this.apiService.postFormData(`/workflow/drs-authorization/${this.selectedApp.id}`, formData);

            const message = result.action === 'approve' ? 'Application authorized for CEO approval' : 'Application referred back';
            this.notificationService.success('Success', message);
            this.loadApprovedApplications();
        } catch (error) {
            this.notificationService.error('Error', 'Failed to process DRS authorization');
        }
    }

    async viewForCEOApproval() {
        try {
            console.log('=== CEO VIEWING FOR APPROVAL ===');
            console.log('Application ID:', this.selectedApp.id);

            // Fetch assessment data for CEO review
            const assessmentData = await this.apiService.get(`/workflow/assessment/${this.selectedApp.id}`);
            console.log('CEO - Assessment data received:', assessmentData);

            const dialogRef = this.dialog.open(CEOApprovalDialogComponent, {
                width: '1000px',
                maxHeight: '90vh',
                data: {
                    application: this.selectedApp,
                    assessment: assessmentData
                }
            });

            dialogRef.afterClosed().subscribe(async (result) => {
                if (result) {
                    try {
                        await this.handleCEODecision(result);
                    } catch (error) {
                        // Reopen dialog to allow user to try again
                        this.viewForCEOApproval();
                    }
                }
            });
        } catch (error) {
            console.error('Error loading data for CEO approval:', error);
            this.notificationService.error('Error', 'Failed to load application data');
        }
    }

    async handleCEODecision(result: any) {
        try {
            const formData = new FormData();
            formData.append('action', result.action);
            formData.append('boardMinutes', result.boardMinutes || '');
            formData.append('boardApprovalDate', result.boardApprovalDate || '');

            if (result.boardMinutes) {
                formData.append('boardMinutes', result.boardMinutes);
            }

            result.files.forEach((file: File) => {
                formData.append('ceoFiles', file);
            });

            await this.apiService.postFormData(`/workflow/ceo-decision/${this.selectedApp.id}`, formData);

            const message = result.action === 'approve' ? 'Application approved by CEO' : 'Application referred back by CEO';
            this.notificationService.success('Success', message);
            this.loadApprovedApplications();
        } catch (error) {
            this.notificationService.error('Error', 'Failed to process CEO decision');
        }
    }

    formatDate(dateString: string): string {
        return dateString ? new Date(dateString).toLocaleDateString() : 'N/A';
    }

    previewLicense(application: any) {
        console.log('=== PREVIEWING LICENSE ===');
        console.log('Application:', application);

        const dialogRef = this.dialog.open(InvoicePreviewDialogComponent, {
            width: '900px',
            maxWidth: '95vw',
            data: {
                application,
                invoiceUrl: '',
                invoiceType: 'license'
            }
        });

        dialogRef.afterClosed().subscribe(async (result) => {
            if (result === 'download') {
                console.log('License download requested');
            } else if (result && result.action === 'payment') {
                console.log('Payment requested from license preview:', result.application);
            }
        });
    }
}