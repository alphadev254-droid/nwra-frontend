import {ChangeDetectorRef, Component, Inject, OnInit} from '@angular/core';
import {CommonModule, NgOptimizedImage} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {MAT_DIALOG_DATA, MatDialog, MatDialogRef} from '@angular/material/dialog';
import {MatButton} from '@angular/material/button';
import {MatIcon, MatIconModule} from '@angular/material/icon';
import {MatTabsModule} from '@angular/material/tabs';
import {NotificationService} from '../../../shared/services/notification.service';
import {ApiService} from '../../../shared/services/api.service';
import {AuthService} from '../../../shared/services/auth.service';
import {CoreLicenseApplicationService} from "../../../shared/services/core-license-application.service";
import {SysUserAccountManager} from "../../../shared/managers/user.manager";
import {CoreApplicationStep} from "../../../shared/schema/core-application-step";
import {CoreLicenseApplication} from "../../../shared/schema/core-license-application";
import {ReviewComponent} from "./review.component";
import {ApproveAssessmentComponent} from "./approve-assessment.component";
import {ImageViewerDialogComponent} from "./image-viewer-dialog.component";
import {InvoicePreviewDialogComponent} from "../../my-applications/dialogs/invoice-preview-dialog.component";
import {environment} from "../../../../environments/environment";
import {Browser} from "leaflet";
import retina = Browser.retina;

type ValueType = {
    displayable: string,
    data?: any
}

@Component({
    selector: 'app-application-details-dialog',
    standalone: true,
    imports: [CommonModule, FormsModule, MatButton, MatIconModule, MatTabsModule, ReviewComponent, MatIcon, ApproveAssessmentComponent],
    templateUrl: './application-details-dialog.component.html',
    styleUrls: ['./application-details-dialog.component.scss', './error-overlay.scss']
})
export class ApplicationDetailsDialogComponent implements OnInit {

    selectedApplication: any;
    step: CoreApplicationStep;
    currentApplicationIndex: number = 0;
    filteredApplications: any[] = [];
    showSidePanel: boolean = false;
    licenseOfficerComment: string = '';
    selectedFile: File | null = null;
    predefinedComments: string[] = [];
    commentSuggestions: string[] = [];
    customLicenseFee: number | null = null;
    isSavingFee: boolean = false;
    
    // Easement details fields
    burdenedLandDescription: string = '';
    benefittedLandDescription: string = '';
    permitConditions: string = '';
    natureOfBurden: string = '';
    isSavingEasementDetails: boolean = false;
    
    // Helper method to check if current application is easement
    isEasementApplication(): boolean {
        return this.selectedApplication?.licenseType?.toLowerCase().includes('easement') || false;
    }

    // Method to preview easement certificate
    async previewEasementCertificate() {
        if (!this.isEasementApplication()) {
            this.notificationService.error('Error', 'This is not an easement application');
            return;
        }

        try {
            // Prepare easement data for preview
            const easementData = {
                license: {
                    licenseNumber: this.selectedApplication.id || 'EASEMENT-' + Date.now(),
                    firstName: this.clientInfo?.firstName || this.clientInfo?.companyName || 'Not specified',
                    lastName: this.clientInfo?.lastName || '',
                    dateIssued: new Date().toISOString(),
                    expirationDate: new Date(Date.now() + 5 * 365 * 24 * 60 * 60 * 1000).toISOString() // 5 years
                },
                applicantName: this.clientInfo?.companyName || this.clientInfo?.firstName + ' ' + this.clientInfo?.lastName,
                companyAddress: this.clientInfo?.companyAddress || this.clientInfo?.address || 'Address not specified',
                benefittedLandDescription: this.benefittedLandDescription,
                burdenedLandDescription: this.burdenedLandDescription,
                permitConditions: this.permitConditions
            };

            // Open the invoice preview dialog with easement data
            const dialogRef = this.dialog.open(InvoicePreviewDialogComponent, {
                width: '900px',
                maxWidth: '95vw',
                data: {
                    application: this.selectedApplication,
                    license: easementData.license,
                    invoiceType: 'license',
                    benefittedLandDescription: this.benefittedLandDescription,
                    burdenedLandDescription: this.burdenedLandDescription,
                    permitConditions: this.permitConditions
                }
            });

        } catch (error) {
            console.error('Error previewing easement certificate:', error);
            this.notificationService.error('Error', 'Failed to preview easement certificate');
        }
    }
    selectedAction: string = 'review';
    backAction: string = '';
    referBack: boolean = false; // previous approver to refer back to
    referBackTargetStepId: string = ''; // target step ID for refer back
    availableSteps: any[] = []; // available previous steps
    currentUserRole: string = ''; // current logged in user role
    applicationActivities: any[] = []; // activity history
    loadingActivities: boolean = false;
    nextSteps: any[] = []; // upcoming workflow steps
    applicationDocuments: any[] = [];
    showReviewMode: boolean = false;
    applicationReviewData: any = null;
    fieldValidationResults: any = {};
    loadingReview: boolean = false;
    showWorkflowActions: boolean = false;
    workflowError: string = '';
    assessmentData: any = null;
    isOpeningWorkflowActions: boolean = false;
    isProcessingAction: boolean = false;
    environment: any = environment;
    referralInfo: any = null;

    // JSON field data properties
    clientInfo: any = null;
    locationInfo: any = null;
    applicationMetadata: any = null;
    formSpecificData: any = null;

    user: SysUserAccountManager;

    // Board minutes file properties
    boardMinutesFile: File | null = null;
    selectedFiles: File[] = [];
    uploadProgress: number = 0;
    maxFileSize: number = 5 * 1024 * 1024; // 5MB in bytes
    allowedFileTypes: string[] = ['application/pdf', 'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'];
  loadingFormSpecificData: boolean;


    constructor(
        public dialogRef: MatDialogRef<ApplicationDetailsDialogComponent>,
        @Inject(MAT_DIALOG_DATA) public data: any,
        private notificationService: NotificationService,
        private apiService: ApiService,
        private authService: AuthService,
        private applicationService: CoreLicenseApplicationService,
        private dialog: MatDialog,
        private cdr: ChangeDetectorRef
    ) {
        this.selectedApplication = data.selectedApplication;
        this.currentApplicationIndex = data.currentApplicationIndex;
        this.filteredApplications = data.filteredApplications;

        // Parse JSON fields immediately with the initial data
        console.log('🚀 Constructor: Parsing JSON fields immediately with initial data');
        this.parseJsonFields();
        
        // Load assessment data immediately in constructor
        this.loadAssessmentDataSync();

        // Force change detection to update the UI immediately
        setTimeout(() => {
            this.cdr.detectChanges();
        }, 0);
    }

    async ngOnInit() {
        console.log('🚀 ApplicationDetailsDialogComponent ngOnInit started');
        console.log('Initial selected application:', this.selectedApplication);

        this.loadPredefinedComments();
        await this.loadCurrentStep();
        await this.loadAvailableSteps();
        await this.loadCurrentUserRole();
        await this.loadApplicationActivities();
        // Assessment data already loaded in constructor
        await this.loadNextSteps();
        await this.loadApplicationDocuments();
        await this.loadReferralInfo();

        // Initialize license fee if already set
        console.log('License Fee Data:', {
            licenseFee: this.selectedApplication?.licenseFee,
            licenseFeeSetByUserId: this.selectedApplication?.licenseFeeSetByUserId,
            licenseFeeSetDate: this.selectedApplication?.licenseFeeSetDate
        });

        if (this.selectedApplication?.licenseFee != null) {
            this.customLicenseFee = this.selectedApplication.licenseFee;
        } else {
            this.customLicenseFee = null;
        }

        // Add delay and explicit call for board minutes
        console.log('About to load existing board minutes...');
        // await this.loadExistingBoardMinutes();
        
        // Load easement details if available
        await this.loadEasementDetails();

        this.parseJsonFields();
        console.log('✅ ApplicationDetailsDialogComponent ngOnInit completed');
    }

    async loadCurrentStep() {
        if (this.selectedApplication?.id) {
            try {
                this.step = await this.applicationService.getApplicationStep(this.selectedApplication?.step);
            } catch (error) {
                console.error('Error loading available steps:', error);
            }
        }
    }

    async loadAvailableSteps() {
        if (this.selectedApplication?.id) {
            try {
                const response = await this.apiService.get<any>(`/workflow/available-steps/${this.selectedApplication.id}`);
                this.availableSteps = response.availableSteps || [];
            } catch (error) {
                console.error('Error loading available steps:', error);
            }
        }
    }

    closeDialog() {
        this.dialogRef.close();
    }

    navigateApplication(direction: 'next' | 'prev') {
        if (direction === 'next' && this.currentApplicationIndex < this.filteredApplications.length - 1) {
            this.currentApplicationIndex++;
        } else if (direction === 'prev' && this.currentApplicationIndex > 0) {
            this.currentApplicationIndex--;
        }
        this.selectedApplication = this.filteredApplications[this.currentApplicationIndex];

        // Initialize license fee if already set
        console.log('License Fee Data:', {
            licenseFee: this.selectedApplication?.licenseFee,
            licenseFeeSetByUserId: this.selectedApplication?.licenseFeeSetByUserId,
            licenseFeeSetDate: this.selectedApplication?.licenseFeeSetDate
        });

        if (this.selectedApplication?.licenseFee != null) {
            this.customLicenseFee = this.selectedApplication.licenseFee;
        } else {
            this.customLicenseFee = null;
        }

        this.parseJsonFields(); // Re-parse JSON fields for the new application
        this.loadAssessmentDataSync(); // Reload assessment data for the new application
        this.loadEasementDetails(); // Reload easement details for new application
        this.cdr.detectChanges(); // Force UI update
    }

    parseJsonFields() {
        try {
            console.log('🔍 parseJsonFields called with selectedApplication:', this.selectedApplication);
            console.log('📍 Raw locationInfo from selectedApplication:', this.selectedApplication?.locationInfo);
            console.log('👤 Raw clientInfo from selectedApplication:', this.selectedApplication?.clientInfo);

            // Parse clientInfo JSON
            if (this.selectedApplication?.clientInfo) {
                this.clientInfo = typeof this.selectedApplication.clientInfo === 'string'
                    ? JSON.parse(this.selectedApplication.clientInfo)
                    : this.selectedApplication.clientInfo;
                console.log('✅ Parsed clientInfo:', this.clientInfo);
            } else {
                console.log('❌ No clientInfo found in selectedApplication');
                this.clientInfo = null;
            }

            // Parse locationInfo JSON
            if (this.selectedApplication?.locationInfo) {
                this.locationInfo = typeof this.selectedApplication.locationInfo === 'string'
                    ? JSON.parse(this.selectedApplication.locationInfo)
                    : this.selectedApplication.locationInfo;
                console.log('✅ Parsed locationInfo:', this.locationInfo);
            } else {
                console.log('❌ No locationInfo found in selectedApplication');
                this.locationInfo = null;
            }

            // Parse applicationMetadata JSON
            if (this.selectedApplication?.applicationMetadata) {
                this.applicationMetadata = typeof this.selectedApplication.applicationMetadata === 'string'
                    ? JSON.parse(this.selectedApplication.applicationMetadata)
                    : this.selectedApplication.applicationMetadata;
            }

            // Parse formSpecificData JSON
            if (this.selectedApplication?.formSpecificData) {
                this.formSpecificData = typeof this.selectedApplication.formSpecificData === 'string'
                    ? JSON.parse(this.selectedApplication.formSpecificData)
                    : this.selectedApplication.formSpecificData;
            }

            // FIX ASSESSMENT FILES URL HERE
            console.log('🔧 Checking assessmentData for file URL fix:', this.selectedApplication?.assessmentData);
            if (this.selectedApplication?.assessmentData) {
                const assessmentData = this.selectedApplication.assessmentData;
                console.log('📂 assessmentData.files BEFORE fix:', assessmentData.files);
                console.log('📂 assessmentData.assessmentFilesUpload:', assessmentData.assessmentFilesUpload);

                // If files array exists with wrong URL format, or if assessmentFilesUpload exists, fix it
                if (assessmentData.assessmentFilesUpload) {
                    const filePath = assessmentData.assessmentFilesUpload;
                    const fileName = filePath.split(/[/\\]/).pop() || 'Assessment Document';
                    const correctUrl = `/api/nwra-apis/ewaterpermit-ws/v1/workflow/download-assessment-file/${this.selectedApplication.id}/${fileName}`;

                    // FORCE OVERRIDE
                    this.selectedApplication.assessmentData.files = [{
                        name: fileName,
                        url: correctUrl
                    }];

                    console.log('✅✅✅ FIXED assessmentData.files:', this.selectedApplication.assessmentData.files);
                }
            }

            console.log('Parsed JSON fields:', {
                clientInfo: this.clientInfo,
                locationInfo: this.locationInfo,
                applicationMetadata: this.applicationMetadata,
                formSpecificData: this.formSpecificData
            });
        } catch (error) {
            console.error('Error parsing JSON fields:', error);
        }
    }

    // Utility methods for displaying JSON field data
    hasClientInfo(): boolean {
        return this.clientInfo && Object.keys(this.clientInfo).length > 0;
    }

    hasLocationInfo(): boolean {
        return this.locationInfo && Object.keys(this.locationInfo).length > 0;
    }

    hasApplicationMetadata(): boolean {
        return this.applicationMetadata && Object.keys(this.applicationMetadata).length > 0;
    }

    hasFormSpecificData(): boolean {
        return this.formSpecificData && Object.keys(this.formSpecificData).length > 0;
    }

    getClientInfoEntries(): { key: string, value: ValueType }[] {
        if (!this.clientInfo) return [];
        return Object.entries(this.clientInfo)
            .filter(([_, value]) => value !== null && value !== undefined && value !== '')
            .map(([key, value]) => ({
                key,
                value: this.formatComplexValue(value)
            }));
    }

    getLocationInfoEntries(): { key: string, value: ValueType }[] {
        if (!this.locationInfo) return [];
        return Object.entries(this.locationInfo)
            .filter(([_, value]) => value !== null && value !== undefined && value !== '')
            .map(([key, value]) => ({
                key,
                value: this.formatComplexValue(value)
            }));
    }

    getApplicationMetadataEntries(): { key: string, value: ValueType }[] {
        if (!this.applicationMetadata) return [];
        return Object.entries(this.applicationMetadata)
            .filter(([_, value]) => value !== null && value !== undefined && value !== '')
            .map(([key, value]) => ({
                key,
                value: this.formatComplexValue(value)
            }));
    }

    getFormSpecificDataEntries(): { key: string, value: ValueType }[] {
        if (!this.formSpecificData) return [];

        // Fields to exclude from display (internal or redundant fields)
        const excludeFields = [
            'formType', 'submissionTimestamp', 'license_type_id', 'licenseTypeId',
            'applicationType', 'lastHandledByUserId', 'originalLicenseId'
        ];

        return Object.entries(this.formSpecificData)
            .filter(([key, value]) =>
                value !== null &&
                value !== undefined &&
                value !== '' &&
                !excludeFields.includes(key)
            )
            .map(([key, value]) => ({
                key: this.formatFieldName(key),
                value: this.formatComplexValue(value)
            }));
    }

    formatFieldName(fieldName: string): string {
        return fieldName
            .replace(/([A-Z])/g, ' $1') // Insert space before capital letters
            .replace(/([a-z])([A-Z])/g, '$1 $2') // Insert space between camelCase
            .replace(/_/g, ' ') // Replace underscores with spaces
            .replace(/^./, str => str.toUpperCase()); // Capitalize first letter
    }

    formatComplexValue(value: any): ValueType {
        if (value === null || value === undefined) {
            return {displayable: 'Not specified'};
        }

        // Handle signature/image data
        if (typeof value === 'string' && value.startsWith('data:image/')) {
            return {displayable: 'Signature',data:value};
        }

        // Handle arrays
        if (Array.isArray(value)) {
            if (value.length === 0) return {displayable: 'None'};

            // For simple arrays of strings/numbers
            if (typeof value[0] !== 'object') {
                return {displayable: value.join(', '), data: value};
            }

            // For arrays of objects
            return {displayable: value.length + ' items', data: value};
        }

        // Handle objects
        if (typeof value === 'object') {
            return {displayable: 'Complex data'};
        }

        // Handle dates that look like timestamps
        if (typeof value === 'number' && value > 1000000000000) {
            return {displayable: new Date(value).toLocaleDateString()};
        }

        // Handle boolean values
        if (typeof value === 'boolean') {
            return {displayable: value ? 'Yes' : 'No'};
        }

        // Return simple values as is
        return {displayable: value.toString(), data: value};
    }

    formatFieldValue(value: any): string {
        if (value === null || value === undefined) return 'N/A';
        if (typeof value === 'boolean') return value ? 'Yes' : 'No';
        if (Array.isArray(value)) return value.join(', ');
        if (typeof value === 'object') return JSON.stringify(value, null, 2);
        if (typeof value === 'string' && value.length > 100) {
            return value.substring(0, 100) + '...';
        }
        return String(value);
    }

    isComplexValue(value: any): boolean {
        return typeof value === 'object' && value !== null && !Array.isArray(value);
    }

    getApplicationTypeName(): string {
        return this.applicationMetadata?.applicationType ||
            this.selectedApplication?.licenseType ||
            'Unknown';
    }

    getFormSpecificTabLabel(): string {
        const applicationType = this.applicationMetadata?.applicationType || '';
        const licenseType = this.selectedApplication?.licenseType?.toLowerCase() || '';

        // Check license type first for specific cases
        if (licenseType.includes('easement')) {
            return 'Easement Details';
        }

        if (licenseType.includes('rehabilitation')) {
            return 'Borehole Rehabilitation Details';
        }

        switch (applicationType.toLowerCase()) {
            case 'surface_water':
                return 'Surface Water Details';
            case 'ground_water':
                return 'Ground Water Details';
            case 'effluent_discharge':
                return 'Effluent Discharge Details';
            case 'drilling_construction':
                return 'Drilling Details';
            case 'bore_completion':
                return 'Borehole Details';
            case 'borehole_rehabilitation':
            case 'rehabilitation':
                return 'Borehole Rehabilitation Details';
            case 'easement':
                return 'Easement Details';
            case 'transfer':
                return 'Transfer Details';
            case 'renewal':
                return 'Renewal Details';
            case 'variation':
                return 'Variation Details';
            default:
                return 'Core Data';
        }
    }

    canNavigateNext(): boolean {
        return this.currentApplicationIndex < this.filteredApplications.length - 1;
    }

    canNavigatePrev(): boolean {
        return this.currentApplicationIndex > 0;
    }

    getEmergencyFileUrl(filePath: string): string {
        if (!filePath) return '';

        // If it's already a full URL, return it
        if (filePath.startsWith('http://') || filePath.startsWith('https://')) {
            return filePath;
        }

        // Normalize path - replace backslashes with forward slashes (Windows compatibility)
        const normalizedPath = filePath.replace(/\\/g, '/');

        // Construct URL: environment.apiURL + normalized file path
        // Example: http://localhost:8080/api/nwra-apis/ewaterpermit-ws/v1/uploads/emergency/{id}/file.pdf
        return `${environment.apiURL}/${normalizedPath}`;
    }

    openLicenseOfficerActions() {
        console.log('=== OPENING ASSESSMENT DIALOG ===');
        if (this.isOpeningWorkflowActions) return;

        this.isOpeningWorkflowActions = true;
        console.log('Loading state set to true');
        this.cdr.detectChanges(); // Force change detection

        // Add a small delay to show loading state
        setTimeout(() => {
            this.showSidePanel = true;
            this.isOpeningWorkflowActions = false;
            console.log('Loading state set to false');
            this.cdr.detectChanges(); // Force change detection
        }, 300);
    }

    closeSidePanel() {
        setTimeout(() => {
            this.selectedAction = this.backAction || ''
        }, 200)
        this.showSidePanel = false;
    }

    onFileSelected(event: any) {
        this.selectedFile = event.target.files[0] || null;
    }

    loadPredefinedComments() {
        const stored = localStorage.getItem('licenseOfficerComments');
        this.predefinedComments = stored ? JSON.parse(stored) : [];
        this.updateCommentSuggestions();
    }

    updateCommentSuggestions() {
        const input = this.licenseOfficerComment.toLowerCase();
        if (input.length > 2) {
            this.commentSuggestions = this.predefinedComments.filter(comment =>
                comment.toLowerCase().includes(input)
            );
        } else {
            this.commentSuggestions = [];
        }
    }

    selectSuggestion(suggestion: string) {
        this.licenseOfficerComment = suggestion;
        this.commentSuggestions = [];
    }

    saveCommentForFuture() {
        if (this.licenseOfficerComment.trim() && !this.predefinedComments.includes(this.licenseOfficerComment.trim())) {
            this.predefinedComments.push(this.licenseOfficerComment.trim());
            localStorage.setItem('licenseOfficerComments', JSON.stringify(this.predefinedComments));
            this.notificationService.success('Saved', 'Comment saved for future use');
        }
    }

    getCommentPlaceholder(): string {
        switch (this.selectedAction) {
            case 'approve':
                return 'Enter approval comments (optional)...';
            case 'refer_back':
                return 'Specify what clarification is needed...';
            case 'reject':
                return 'Provide reason for rejection...';
            default:
                return 'Enter your comments...';
        }
    }

    async submitWorkflowAction() {
        // Validation
        if (this.referBack && !this.licenseOfficerComment.trim()) {
            this.notificationService.error('Error', `Please provide ${this.selectedAction === 'refer_back' ? 'clarification details' : 'rejection reason'}`);
            return;
        }

        // Save comment for future use
        if (this.licenseOfficerComment.trim()) {
            this.saveCommentForFuture();
        }

        this.isProcessingAction = true;
        try {
            const actionData = {
                applicationId: this.selectedApplication?.id,
                action: this.selectedAction,
                comment: this.licenseOfficerComment,
                hasDocument: !!this.selectedFile,
                fileName: this.selectedFile?.name
            };

            if (this.referBack)
                return await this.referBackApplication(actionData);
            if (this.backAction && this.backAction == "review")
                return await this.handleRequestReview(actionData)
            // Call the appropriate API based on action
            switch (this.selectedAction) {
                case 'check_schedule':
                    await this.forwardToDRS(actionData);
                    break;
                case 'authorize_schedule':
                    await this.authorizeDRS(actionData);
                    break;
                case 'board_approval':
                    await this.boardApproval(actionData);
                    break;
                case 'approve':
                case 'review_documents':
                case 'recommend_field_assessment':
                case 'upload_field_results':
                case 'calculate_rentals':
                case 'schedule_approval':
                case 'approve_field_assessment':
                case 'prepare_invoice':
                    await this.approveApplication(actionData);
                    break;
                case 'refer_back':
                    await this.referBackApplication(actionData);
                    break;
                case 'reject':
                    await this.rejectApplication(actionData);
                    break;
                default:
                    // Handle any custom role-specific actions that need special handling
                    await this.handleRoleSpecificAction(actionData);
                    break;
            }

        } catch (error) {
            console.error('Error submitting workflow action:', error);
            this.notificationService.error('Error', 'Failed to submit workflow action');
        } finally {
            this.isProcessingAction = false;
        }
    }

    async approveApplication(actionData: any) {
        try {
            let response;

            if (this.selectedFile) {
                // Use multipart form data when file is uploaded
                const formData = new FormData();
                formData.append('license_application_id', actionData.applicationId);
                formData.append('notes', actionData.comment || '');
                formData.append('document', this.selectedFile);

                response = await this.apiService.postFormData('/workflow/confirm-document', formData);
            } else {
                // Use JSON when no file is uploaded
                response = await this.apiService.post(`/workflow/confirm-document`, {
                    license_application_id: actionData.applicationId,
                    notes: actionData.comment,
                    documentUrl: null,
                    action: actionData.action

                });
            }

            this.notificationService.success('Success', 'Document confirmed and application forwarded to next stage');
            setTimeout(() => {
                this.closeSidePanel();
                this.dialogRef.close({action: 'approved', success: true, data: actionData});
            }, 1500);
        } catch (error: any) {
            console.error('Error confirming document:', error);
            const errorMessage = error.error?.error || 'Failed to confirm document';

            // Show workflow configuration errors in overlay
            if (errorMessage.includes('No steps found for license type') ||
                errorMessage.includes('workflow') ||
                errorMessage.includes('configuration')) {
                this.workflowError = errorMessage;
            } else {
                this.notificationService.error('Error', errorMessage);
            }
        }
    }

    async referBackApplication(actionData: any) {
        try {
            await this.apiService.post(`/workflow/refer-back/${actionData.applicationId}`, {
                comment: actionData.comment,
                targetStepId: actionData.targetStepId
            });

            const targetStep = this.availableSteps.find(step => step.id === actionData.targetStepId);
            const stepName = targetStep ? targetStep.name : 'previous step';

            this.notificationService.info('Referred', `Application referred back to ${stepName} for clarification`);
            setTimeout(() => {
                this.closeSidePanel();
                this.dialogRef.close({action: 'referred_back', success: true, data: actionData});
            }, 1500);
        } catch (error: any) {
            console.error('Error referring back application:', error);
            this.notificationService.error('Error', error.error?.error || 'Failed to refer back application');
        }
    }

    trackByValue(_index: number, item: any) {
        return item.value;
    }

    async rejectApplication(actionData: any) {
        try {
            // const response = await this.apiService.post(`/v1/workflow/reject/${actionData.applicationId}`, {
            //   comment: actionData.comment
            // });

            this.notificationService.error('Rejected', 'Application has been rejected');
            setTimeout(() => {
                this.closeSidePanel();
                this.dialogRef.close({action: 'rejected', success: true, data: actionData});
            }, 1500);
        } catch (error: any) {
            console.error('Error rejecting application:', error);
            this.notificationService.error('Error', error.error?.error || 'Failed to reject application');
        }
    }

    // Keep the old method for backward compatibility
    async submitLicenseOfficerAction() {
        await this.submitWorkflowAction();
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
            case 'awaiting_approval':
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

    async loadCurrentUserRole() {
        try {
            const user = this.authService.getCurrentUser();
            this.currentUserRole = user?.sysUserGroup?.name?.toLowerCase() || '';
            this.user = new SysUserAccountManager(user)

            // Set default action based on role
            const actions = this.getRoleBasedActions();
            if (actions.length > 0) {
                this.selectedAction = actions[0].value;
            }
        } catch (error) {
            console.error('Error loading current user role:', error);
        }
    }

    getRoleBasedActions(): any[] {
        const role = this.currentUserRole;
        const isStep = (num: number) => {
            return this.step?.sequenceNumber !== num
        }

        switch (role) {
            case 'licensing_officer':
                return [
                    {
                        value: 'review',
                        icon: '🔍',
                        label: 'Recommend Field Assessment',
                        disabled: isStep(0)
                    },
                    {
                        value: 'upload_field_results',
                        icon: '📤',
                        label: 'Upload Field Assessment Results',
                        disabled: isStep(1)
                    },
                    {value: 'calculate_rentals', icon: '💰', label: 'Calculate Annual Rentals', disabled: isStep(1)},
                    {value: 'schedule_approval', icon: '📅', label: 'Schedule for Approval', disabled: isStep(1)},
                    {value: 'refer_back', icon: '⬅️', label: 'Refer Back for Clarification', disabled: false},
                    {value: 'reject', icon: '❌', label: 'Reject Application', disabled: false}
                ];

            case 'senior_licensing_officer':
                // Different actions based on application status
                const seniorAppStatus = this.selectedApplication?.status?.toUpperCase();

                if (['AWAITING_MANAGER_REVIEW'].includes(seniorAppStatus)) {
                    // Senior License Officer reviewing assessment data
                    return [
                        {
                            value: 'check_schedule',
                            icon: '🗓️',
                            label: 'Review Assessment Data',
                            disabled: false
                        },
                        {
                            value: 'approve',
                            icon: '✅',
                            label: 'Approve & Forward to Manager',
                            disabled: false
                        },
                        {
                            value: 'refer_back',
                            icon: '⬅️',
                            label: 'Refer Back to Licensing Officer',
                            disabled: false
                        },
                        {
                            value: 'reject',
                            icon: '❌',
                            label: 'Reject Application',
                            disabled: false
                        }
                    ];
                } else {
                    return [
                        {
                            value: 'review',
                            icon: '🔍',
                            label: 'Review Application',
                            disabled: false
                        },
                        {
                            value: 'approve',
                            icon: '✅',
                            label: 'Approve & Forward to Manager',
                            disabled: false
                        },
                        {
                            value: 'refer_back',
                            icon: '⬅️',
                            label: 'Refer Back to Licensing Officer',
                            disabled: false
                        },
                        {
                            value: 'reject',
                            icon: '❌',
                            label: 'Reject Application',
                            disabled: false
                        }
                    ];
                }

            case 'licensing_manager':
                // Different actions based on application status
                const appStatus = this.selectedApplication?.status?.toUpperCase();

                if (['AWAITING_MANAGER_REVIEW', 'PENDING_SCHEDULE_AUTHORIZATION'].includes(appStatus)) {
                    // License Manager checking schedule for recommended applications
                    return [
                        {
                            value: 'check_schedule',
                            icon: '🗓️',
                            label: 'Check Schedule for Recommended Applications',
                            disabled: false
                        },
                        {
                            value: 'forward_to_drs',
                            icon: '➡️',
                            label: 'Forward to DRS for Authorization',
                            disabled: false
                        },
                        {
                            value: 'refer_back',
                            icon: '⬅️',
                            label: 'Refer Back to Senior License Officer',
                            disabled: false
                        },
                        {
                            value: 'reject',
                            icon: '❌',
                            label: 'Reject Application',
                            disabled: false
                        }
                    ];
                } else {
                    return [
                        {
                            value: 'approve_field_assessment',
                            icon: '✅',
                            label: 'Approve Field Assessment',
                            disabled: isStep(3)
                        },
                        {
                            value: 'refer_back',
                            icon: '⬅️',
                            label: 'Refer Back to Senior License Officer',
                            disabled: false
                        },
                        {
                            value: 'reject',
                            icon: '❌',
                            label: 'Reject Application',
                            disabled: false
                        }
                    ];
                }

            case 'drs':
                return [
                    {value: 'authorize_schedule', icon: '🔐', label: 'Authorize Schedule for CEO', disabled: false},
                    {value: 'refer_back', icon: '⬅️', label: 'Refer Back for Revision', disabled: false},
                    {value: 'reject', icon: '❌', label: 'Reject Application', disabled: false}
                ];

            case 'ceo':
                return [
                    {value: 'board_approval', icon: '👑', label: 'Update Board Approval Status', disabled: false},
                    {value: 'refer_back', icon: '⬅️', label: 'Refer Back for Revision', disabled: false},
                    {value: 'reject', icon: '❌', label: 'Reject Application', disabled: false}
                ];

            case 'accountant':
                return [
                    {value: 'prepare_invoice', icon: '🧾', label: 'Prepare Invoice', disabled: true},
                    {value: 'refer_back', icon: '⬅️', label: 'Refer Back for Correction', disabled: true}
                ];

            default:
                // Generic actions for unknown roles
                return [
                    {value: 'approve', icon: '✅', label: 'Approve & Forward', disabled: true},
                    {value: 'refer_back', icon: '⬅️', label: 'Refer Back for Clarification', disabled: true},
                    {value: 'reject', icon: '❌', label: 'Reject Application', disabled: true}
                ];
        }
    }

    getCommentLabel(): string {
        const action = this.selectedAction;

        switch (action) {
            case 'review_documents':
                return 'Document Review Comments:';
            case 'recommend_field_assessment':
                return 'Field Assessment Recommendations:';
            case 'upload_field_results':
                return 'Field Assessment Results:';
            case 'calculate_rentals':
                return 'Rental Calculation Notes:';
            case 'schedule_approval':
                return 'Scheduling Notes:';
            case 'approve_field_assessment':
                return 'Field Assessment Approval Notes:';
            case 'check_schedule':
                return 'Schedule Review Comments:';
            case 'forward_to_drs':
                return 'Forwarding to DRS Notes:';
            case 'authorize_schedule':
                return 'Authorization Comments:';
            case 'board_approval':
                return 'Board Minutes and Approval Details:';
            case 'prepare_invoice':
                return 'Invoice Preparation Notes:';
            case 'refer_back':
                return 'Clarification Required:';
            case 'reject':
                return 'Rejection Reason:';
            case 'approve':
                return 'Approval Comments:';
            default:
                return 'Comments:';
        }
    }

    // getActionButtonText(): string {
    //     const action = this.getRoleBasedActions().find(a => a.value === this.selectedAction);
    //     return action ? `${action.icon} ${action.label}` : 'Submit Action';
    // }

    getActionButtonClass(): string {
        switch (this.selectedAction) {
            case 'reject':
                return 'primary-btn reject-btn';
            case 'refer_back':
                return 'primary-btn refer-btn';
            case 'approve':
            case 'review_documents':
            case 'recommend_field_assessment':
            case 'upload_field_results':
            case 'calculate_rentals':
            case 'schedule_approval':
            case 'approve_field_assessment':
            case 'check_schedule':
            case 'forward_to_drs':
            case 'authorize_schedule':
            case 'board_approval':
            case 'prepare_invoice':
                return 'primary-btn approve-btn';
            default:
                return 'primary-btn';
        }
    }

    getRoleActionButtonText(): string {
        switch (this.currentUserRole) {
            case 'licensing_officer':
                return 'Licensing Officer Actions';
            case 'senior_licensing_officer':
                return 'Senior Licensing Officer Actions';
            case 'licensing_manager':
                return 'Licensing Manager Actions';
            case 'license_manager':
                return 'License Manager Actions';
            case 'drs':
                return 'DRS Actions';
            case 'ceo':
                return 'CEO Actions';
            case 'accountant':
                return 'Accountant Actions';
            default:
                return 'Workflow Actions';
        }
    }

    async handleRoleSpecificAction(actionData: any) {
        // Handle any role-specific actions that need special processing
        try {
            // For now, just treat as a standard approval workflow
            // In future, specific actions like upload_field_results could have custom handling
            await this.approveApplication(actionData);
        } catch (error) {
            console.error('Error handling role-specific action:', error);
            this.notificationService.error('Error', 'Failed to process action');
        }
    }

    // Activity History Methods
    async loadApplicationActivities() {
        if (!this.selectedApplication?.id) return;

        this.loadingActivities = true;
        try {
            const response = await this.apiService.get<any>(`/workflow/activities/${this.selectedApplication.id}`);
            this.applicationActivities = response.activities || [];
            // Sort by most recent first
            this.applicationActivities.sort((a, b) => new Date(b.dateCreated).getTime() - new Date(a.dateCreated).getTime());
        } catch (error) {
            console.error('Error loading application activities:', error);
            this.applicationActivities = [];
        } finally {
            this.loadingActivities = false;
        }
    }

    async loadNextSteps() {
        if (!this.selectedApplication?.id || !this.step) return;

        try {
            const response = await this.apiService.get<any>(`/workflow/next-steps/${this.selectedApplication.id}`);
            this.nextSteps = response.nextSteps || [];
        } catch (error) {
            console.error('Error loading next steps:', error);
            this.nextSteps = [];
        }
    }

    async loadApplicationDocuments() {
        if (!this.selectedApplication?.id) return;

        try {
            const response = await this.apiService.get<any>(`/application-documents/application/${this.selectedApplication.id}`);
            this.applicationDocuments = response || [];
        } catch (error) {
            console.error('Error loading application documents:', error);
            // Set empty array for application documents
            this.applicationDocuments = [];
            // Only show notification for errors other than 404
            if (error.status !== 404) {
                this.notificationService.error('Error', 'Failed to load application documents');
            }
        }
    }

    trackByActivityId(index: number, activity: any): any {
        return activity.id || index;
    }

    getActivityIcon(activityType: string): string {
        switch (activityType?.toUpperCase()) {
            case 'APPROVE':
                return '✅';
            case 'REJECT':
                return '❌';
            case 'REFER_BACK':
                return '⬅️';
            case 'SUBMIT':
                return '📤';
            case 'REVIEW':
                return '👀';
            case 'UPLOAD':
                return '📁';
            case 'CALCULATE':
                return '💰';
            case 'SCHEDULE':
                return '📅';
            default:
                return '📝';
        }
    }

    getActivityClass(activity: any): string {
        const baseClass = 'activity-item';
        const activityType = activity.activity?.toUpperCase();

        switch (activityType) {
            case 'APPROVE':
                return `${baseClass} activity-approve`;
            case 'REJECT':
                return `${baseClass} activity-reject`;
            case 'REFER_BACK':
                return `${baseClass} activity-refer-back`;
            default:
                return `${baseClass} activity-default`;
        }
    }

    isReferredBack(activity: any): boolean {
        return activity.activity?.toUpperCase() === 'REFER_BACK';
    }

    isCurrentUserTarget(activity: any): boolean {
        // Check if this refer-back is targeting the current user's role
        const description = activity.description?.toLowerCase() || '';
        const currentRole = this.currentUserRole.toLowerCase();
        return description.includes(currentRole) || description.includes('your role');
    }

    // Step Status Methods
    getStepStatusClass(): string {
        if (!this.step) return 'step-status-unknown';

        const status = this.selectedApplication?.status?.toLowerCase();
        switch (status) {
            case 'approved':
                return 'step-status-completed';
            case 'rejected':
                return 'step-status-rejected';
            case 'under_review':
                return 'step-status-active';
            case 'pending':
                return 'step-status-pending';
            default:
                return 'step-status-active';
        }
    }

    getStepStatusText(): string {
        const status = this.selectedApplication?.status?.toLowerCase();
        switch (status) {
            case 'approved':
                return 'Completed';
            case 'rejected':
                return 'Rejected';
            case 'under_review':
                return 'In Progress';
            case 'pending':
                return 'Pending';
            default:
                return 'Active';
        }
    }

    getRoleDisplayName(): string {
        if (!this.step) return 'Unknown';

        // Map step sequence to role names based on workflow
        switch (this.step.sequenceNumber) {
            case 1:
                return 'Licensing Officer';
            case 2:
                return 'Senior Licensing Officer';
            case 3:
                return 'Licensing Manager';
            case 4:
                return 'DRS';
            case 5:
                return 'CEO';
            case 6:
                return 'Accountant';
            default:
                return 'System';
        }
    }

    getStepDisplayName(step?: any): string {
        const currentStep = step || this.step;
        if (!currentStep) return 'Not Started';

        // If step sequence is 5, show "Payment Approval" instead of "Board Approval"
        if (currentStep.sequenceNumber === 5) {
            return 'Payment Approval';
        }

        return currentStep.name;
    }

    // Document Status Methods
    getDocumentStatusClass(doc: any): string {
        const status = doc.status?.toLowerCase();
        switch (status) {
            case 'approved':
                return 'doc-status-approved';
            case 'pending':
                return 'doc-status-pending';
            case 'rejected':
                return 'doc-status-rejected';
            case 'paid':
                return 'doc-status-approved';
            case 'uploaded':
                return 'doc-status-pending';
            default:
                return 'doc-status-pending';
        }
    }

    getDocumentStatusText(doc: any): string {
        const status = doc.status?.toLowerCase();
        switch (status) {
            case 'approved':
                return '✅ Approved';
            case 'pending':
                return '⏳ Pending Review';
            case 'rejected':
                return '❌ Rejected';
            case 'paid':
                return '✅ Paid';
            case 'uploaded':
                return '📁 Uploaded';
            default:
                return '📄 Available';
        }
    }

    getStepHandler(step: any): string {
        // Map step sequence to handler role
        switch (step.sequenceNumber) {
            case 1:
                return 'Licensing Officer';
            case 2:
                return 'Senior Licensing Officer';
            case 3:
                return 'Licensing Manager';
            case 4:
                return 'DRS';
            case 5:
                return 'CEO';
            case 6:
                return 'Accountant';
            default:
                return 'System';
        }
    }

    async saveLicenseFee() {
        if (!this.customLicenseFee || this.customLicenseFee <= 0) {
            this.notificationService.error('Invalid Amount', 'Please enter a valid license fee amount');
            return;
        }

        try {
            this.isSavingFee = true;

            await this.apiService.post(`/workflow/set-license-fee/${this.selectedApplication.id}`, {
                licenseFee: this.customLicenseFee
            });

            // Update the selected application with the new fee
            this.selectedApplication.licenseFee = this.customLicenseFee;

            this.notificationService.success('Success', `License fee set to ${this.formatCurrency(this.customLicenseFee)}`);

            // Reset the input field
            this.customLicenseFee = null;
        } catch (error: any) {
            console.error('Error saving license fee:', error);
            this.notificationService.error('Error', error.error?.error || 'Failed to save license fee');
        } finally {
            this.isSavingFee = false;
        }
    }

    async handleProceed(referBack: boolean = false) {
        if (this.isProcessingAction) return;

        this.isProcessingAction = true;
        this.cdr.detectChanges();

        try {
            if (referBack) {
                // Handle refer back action
                return await this.handleReferBack();
            } else if (this.selectedAction === 'approve_field_assessment') {
                // If this is field assessment approval completion, close the dialog
                this.closeSidePanel();
                this.dialogRef.close({action: 'approved_field_assessment', data: this.selectedApplication});
            } else if (this.selectedAction === 'check_schedule') {
                // Handle different actions based on user role
                if (this.currentUserRole === 'senior_licensing_officer') {
                    // Senior License Officer approving and forwarding to Manager
                    await this.handleSeniorOfficerApproval();
                } else {
                    // Manager forwarding to DRS
                    await this.handleForwardToDRS();
                }
            } else if (this.selectedAction === 'authorize_schedule') {
                // Handle DRS authorization for CEO
                await this.handleDRSAuthorization();
            } else if (this.selectedAction === 'board_approval') {
                // Handle CEO board approval
                await this.handleCEOApproval();
            } else {
                // Original continue anyway logic for review component
                this.referBack = referBack
                this.backAction = this.selectedAction
                this.selectedAction = "finalise"
                this.showWorkflowActions = true
            }
        } finally {
            this.isProcessingAction = false;
            this.cdr.detectChanges();
        }
    }

    getStatus() {
        const appStatus = this.selectedApplication?.status?.toUpperCase();
        if (!this.step) return appStatus;
        const step = this.step.sequenceNumber

        if (step == 2 && appStatus == "AWAITING_MANAGER_REVIEW")
            return "FIELD_ASSESSMENT_APPROVED";
        if (step == 3 && appStatus == "PENDING_SCHEDULE_AUTHORIZATION")
            return "AWAITING_MANAGER_REVIEW";
        if (step == 4 && appStatus == "READY_FOR_APPROVAL")
            return "PENDING_SCHEDULE_AUTHORIZATION";
      
        if (step == 1 && appStatus == "AWAITING_MANAGER_REVIEW")
            return "FIELD_ASSESSMENT_APPROVED";
        if (step == 1 && appStatus == "FIELD_ASSESSMENT_APPROVED")
            return "NEEDS_REVISION";
        return appStatus;

        // Map step sequence to role names based on workflow
        // switch (this.step.sequenceNumber) {
        //     case 0:
        //         return 'Licensing Officer';
        //     case 1:
        //         return 'Licensing Manager';
        //     case 2:
        //         return 'License Manager';
        //     case 3:
        //         return 'DRS';
        //     case 4:
        //         return 'CEO';
        //     case 5:
        //         return 'Accountant';
        //     default:
        //         return 'System';
        // }
    }

    async handleReferBack() {

        try {
            const referralData = {
                comment: this.licenseOfficerComment || 'Clarification needed',
                action: this.selectedAction,
                status: this.getStatus()
            };

            await this.apiService.post(`/workflow/refer-back/${this.selectedApplication.id}`, referralData);

            this.closeSidePanel();
            this.notificationService.success('Success', 'Application has been referred back successfully');
            this.dialogRef.close({action: 'referred_back', data: this.selectedApplication});
        } catch (error) {
            console.error('Error referring back application:', error);
            this.notificationService.error('Error', 'Failed to refer back application');
        }
    }

    async handleSeniorOfficerApproval() {
        try {
            const approvalData = {
                action: 'request_field_assessment',
                notes: this.licenseOfficerComment || 'Assessment reviewed and approved by Senior License Officer'
            };

            await this.apiService.post(`/workflow/manager-review/${this.selectedApplication.id}`, approvalData);

            this.closeSidePanel();
            this.notificationService.success('Success', 'Assessment approved and forwarded to Manager successfully');
            this.dialogRef.close({action: 'approved_by_senior_officer', data: this.selectedApplication});
        } catch (error) {
            console.error('Error approving assessment:', error);
            this.notificationService.error('Error', 'Failed to approve assessment');
        }
    }

    async handleForwardToDRS() {
        try {
            const forwardData = {
                action: 'forward_to_drs',
                managerNotes: this.licenseOfficerComment || 'Schedule approved for DRS authorization'
            };

            await this.apiService.post(`/workflow/manager-review/${this.selectedApplication.id}`, forwardData);

            this.closeSidePanel();
            this.notificationService.success('Success', 'Schedule forwarded to DRS for authorization successfully');
            this.dialogRef.close({action: 'forwarded_to_drs', data: this.selectedApplication});
        } catch (error) {
            console.error('Error forwarding to DRS:', error);
            this.notificationService.error('Error', 'Failed to forward to DRS');
        }
    }

    async handleDRSAuthorization() {
        try {
            const authorizationData = {
                action: 'authorize_schedule',
                drsNotes: this.licenseOfficerComment || 'Schedule authorized for CEO board approval'
            };

            await this.apiService.post(`/workflow/drs-authorization/${this.selectedApplication.id}`, authorizationData);

            this.closeSidePanel();
            this.notificationService.success('Success', 'Schedule authorized and forwarded to CEO successfully');
            this.dialogRef.close({action: 'authorized_for_ceo', data: this.selectedApplication});
        } catch (error) {
            console.error('Error authorizing for CEO:', error);
            this.notificationService.error('Error', 'Failed to authorize for CEO');
        }
    }

    async handleCEOApproval() {
        try {
            const approvalData = {
                action: 'approve',
                boardMinutes: this.licenseOfficerComment || 'Application approved by CEO board',
                boardApprovalDate: new Date().toISOString()
            };
            await this.apiService.post(`/workflow/ceo-decision/${this.selectedApplication.id}`, approvalData);

            this.closeSidePanel();
            this.notificationService.success('Success', 'Application approved by CEO successfully');
            this.dialogRef.close({action: 'approved_by_ceo', data: this.selectedApplication});
        } catch (error) {
            console.error('Error approving application:', error);
            this.notificationService.error('Error', 'Failed to approve application');
        }
    }

    clearWorkflowError() {
        this.workflowError = '';
    }

    contactAdmin() {
        this.notificationService.info('Contact Admin', 'Please contact your system administrator to configure workflow steps for this license type.');
        this.clearWorkflowError();
    }

    handleReviewActionCompleted(event: { action: string, success: boolean }) {
        console.log('Review action completed:', event);
        if (event.success) {
            // Close the side panel and dialog after successful action
            this.closeSidePanel();
            this.dialogRef.close({ action: event.action, success: true });
        }
    }

    loadAssessmentDataSync() {
        console.log("🔵 loadAssessmentDataSync() CALLED");
        console.log("🔵 selectedApplication:", this.selectedApplication);
        console.log("🔵 selectedApplication?.id:", this.selectedApplication?.id);
        console.log("🔵 selectedApplication?.assessmentData:", this.selectedApplication?.assessmentData);

        if (!this.selectedApplication?.id) {
            console.warn("⚠️ Returning early: No selectedApplication.id");
            return;
        }

        // Use assessment data that's already included with the application
        if (this.selectedApplication.assessmentData && Object.keys(this.selectedApplication.assessmentData).length > 0) {
            this.assessmentData = { ...this.selectedApplication.assessmentData };  // Create a copy

            console.log("=== LOADING ASSESSMENT DATA ===");
            console.log("Raw assessment data:", JSON.parse(JSON.stringify(this.assessmentData)));
            console.log("assessmentFilesUpload:", this.assessmentData.assessmentFilesUpload);
            console.log("Existing files array (BEFORE fix):", this.assessmentData.files);

            // Always ensure files array has correct URL format
            if (this.assessmentData.assessmentFilesUpload) {
                const filePath = this.assessmentData.assessmentFilesUpload;
                // Extract filename from path (handles both forward and backward slashes)
                const fileName = filePath.split(/[/\\]/).pop() || 'Assessment Document';

                // Create URL for the download-assessment-file endpoint
                // The downloadFile method will add environment.apiURL prefix
                // So we need: /api/nwra-apis/ewaterpermit-ws/v1/workflow/download-assessment-file/{applicationId}/{filename}
                const downloadUrl = `/api/nwra-apis/ewaterpermit-ws/v1/workflow/download-assessment-file/${this.selectedApplication.id}/${fileName}`;

                // FORCE OVERRIDE - always replace any existing files array
                this.assessmentData.files = [{
                    name: fileName,
                    url: downloadUrl
                }];

                console.log("✅ CORRECTED FILES ARRAY:", this.assessmentData.files);
                console.log("✅ URL should be:", downloadUrl);
            }

            console.log("Final assessment data:", JSON.parse(JSON.stringify(this.assessmentData)));
        } else {
            this.assessmentData = null;
            console.log("⚠️ No assessment data available: assessmentData is empty or doesn't exist");
        }
    }

    async loadAssessmentData() {
        // This method is kept for compatibility but now just calls the sync version
        this.loadAssessmentDataSync();
    }

    async forwardToDRS(actionData: any) {


        try {
            const formData = new FormData();
            formData.append('action', 'forward_to_drs');
            formData.append('managerNotes', actionData.comment || '');
            const response = await this.apiService.postFormData(`/workflow/manager-review/${actionData.applicationId}`, formData);

            this.notificationService.success('Success', 'Schedule forwarded to DRS for authorization');
            this.closeSidePanel();
            this.dialogRef.close({action: 'forwarded_to_drs', data: actionData});
        } catch (error: any) {
            console.error('Error forwarding to DRS:', error);
            this.notificationService.error('Error', error.error?.error || 'Failed to forward to DRS');
        }
    }

    async handleRequestReview(actionData: any) {
        try {
            // Check if application status is FIELD_ASSESSMENT_APPROVED
            const appStatus = this.selectedApplication?.status?.toUpperCase();
            const action = appStatus === 'FIELD_ASSESSMENT_APPROVED' ? 'approve_assessment' : 'request_field_assessment';
            
            const formData = {
                action: action,
                notes: actionData.comment || ''
            }
            const response = await this.apiService.post<any>(`/workflow/manager-review/${actionData.applicationId}`, formData);
            
            const successMessage = action === 'approve_assessment' ? 
                'Field assessment approved successfully' : 
                'Field assessment requested successfully';
            
            this.notificationService.success('Success', successMessage);
            this.closeSidePanel();
            this.dialogRef.close({action: 'none'});
        } catch (error: any) {
            console.error('Error occurred:', error);
            this.notificationService.error('Error', error.error?.error || 'Failed to process request');
        }
    }


    async authorizeDRS(actionData: any) {
        try {
            const formData = new FormData();
            formData.append('action', 'authorize_schedule');
            formData.append('drsNotes', actionData.comment || '');

            const response = await this.apiService.postFormData(`/workflow/drs-authorization/${actionData.applicationId}`, formData);

            this.notificationService.success('Success', 'Schedule authorized and forwarded to CEO for board approval');
            this.closeSidePanel();
            this.dialogRef.close({action: 'authorized_schedule', data: actionData});
        } catch (error: any) {
            console.error('Error authorizing schedule:', error);
            this.notificationService.error('Error', error.error?.error || 'Failed to authorize schedule');
        }
    }

    async boardApproval(actionData: any) {
        try {
            const formData = new FormData();
            formData.append('action', this.referBack ? 'refer_back' : 'approve');
            formData.append('boardMinutes', actionData.comment || '');

            const response = await this.apiService.postFormData(`/workflow/ceo-decision/${actionData.applicationId}`, formData);

            const message = this.referBack ? 'Application referred back to DRS' : 'Application approved by CEO and forwarded to Accountant';
            this.notificationService.success('Success', message);
            this.closeSidePanel();
            this.dialogRef.close({action: 'board_decision', data: actionData});
        } catch (error: any) {
            console.error('Error processing board approval:', error);
            this.notificationService.error('Error', error.error?.error || 'Failed to process board approval');
        }
    }

    async loadReferralInfo() {
        if (!this.selectedApplication?.id) return;

        try {
            this.referralInfo = await this.apiService.get(`/workflow/referral-info/${this.selectedApplication.id}`);
            console.log('Referral info loaded:', this.referralInfo);
        } catch (error) {
            console.error('Error loading referral info:', error);
            this.referralInfo = null;
        }
    }

    shouldDisableWorkflowActions(): boolean {
        return this.referralInfo?.hasActiveReferral && !this.referralInfo?.isReferredToCurrentUser;
    }

    getFileName(file: any) {
        return environment.apiURL + file.url.replace("/api/nwra-apis/ewaterpermit-ws/v1", '')
    }

    async downloadFile(file: any): Promise<void> {
        try {
            console.log("=== DOWNLOAD FILE CLICKED ===");
            console.log("File object:", file);
            console.log("File.url:", file.url);
            console.log("File.name:", file.name);
            console.log("environment.apiURL:", environment.apiURL);

            const cleanUrl = file.url.replace('/api/nwra-apis/ewaterpermit-ws/v1', "");
            console.log("Clean URL after replace:", cleanUrl);

            const finalUrl = environment.apiURL + cleanUrl;
            console.log("Final URL:", finalUrl);

            const link = document.createElement('a');
            link.href = finalUrl;
            link.download = file.name;
            document.body.appendChild(link);
            link.click();

            // Cleanup
            document.body.removeChild(link);
        } catch (error) {
            console.error('Error downloading file:', error);
            this.notificationService.error('Error', 'Failed to download file');
        }
    }


    onBoardMinutesFileSelected(event: any): void {
        console.log('Board minutes file selection triggered');
        const file = event.target.files[0] as File;
        console.log('Selected file:', file);

        if (file) {
            console.log('File details:', {name: file.name, size: file.size, type: file.type});
            if (this.validateFile(file)) {
                console.log('File validation passed, uploading...');
                this.uploadBoardMinutesFile(file);
            } else {
                console.log('File validation failed');
            }
        } else {
            console.log('No file selected');
        }
        event.target.value = '';
    }

    async uploadBoardMinutesFile(file: File): Promise<void> {
        console.log('Starting board minutes upload for file:', file.name);
        this.uploadProgress = 10;

        try {
            const formData = new FormData();
            formData.append('file', file);

            console.log('Uploading to:', `/workflow/upload-board-minutes/${this.selectedApplication.id}`);
            this.uploadProgress = 50;

            const response = await this.apiService.postFormData(`/workflow/upload-board-minutes/${this.selectedApplication.id}`, formData);
            console.log('Upload response:', response);

            this.uploadProgress = 100;
            this.notificationService.success('Success', 'Board minutes uploaded successfully');

            // Set the uploaded file in UI
            this.boardMinutesFile = {
                name: file.name,
                size: file.size,
                type: file.type,
                lastModified: file.lastModified,
                isExisting: false
            } as any;

            // Reset progress after a short delay
            setTimeout(() => {
                this.uploadProgress = 0;
            }, 2000);

        } catch (error) {
            console.error('Error uploading board minutes:', error);
            this.uploadProgress = 0;
            this.notificationService.error('Error', 'Failed to upload board minutes');
        }
    }

    // async loadExistingBoardMinutes(): Promise<void> {
    //     console.log('=== LOADING EXISTING BOARD MINUTES ===');
    //     console.log('Selected application:', this.selectedApplication);
    //     console.log('Application ID:', this.selectedApplication?.id);
    //
    //     if (!this.selectedApplication?.id) {
    //         console.log('No application ID available, skipping board minutes load');
    //         return;
    //     }
    //
    //     try {
    //         console.log('Making API call to load existing board minutes for application:', this.selectedApplication.id);
    //         const apiUrl = `/workflow/board-minutes/${this.selectedApplication.id}`;
    //         console.log('API URL:', apiUrl);
    //
    //         const response = await this.apiService.get(apiUrl);
    //         console.log('Board minutes API response:', response);
    //
    //         if (response && response.exists) {
    //             // Create a mock File object for display purposes
    //             // @ts-ignore
    //             this.boardMinutesFile = {
    //                 name: response.filename,
    //                 size: response.size,
    //                 type: 'application/octet-stream',
    //                 lastModified: Date.now(),
    //                 isExisting: true,
    //                 downloadUrl: response.url
    //             } as any;
    //             console.log('✅ Successfully loaded existing board minutes file:', this.boardMinutesFile);
    //         } else {
    //             this.boardMinutesFile = null;
    //             console.log('ℹ️ No existing board minutes found for this application');
    //         }
    //     } catch (error: any) {
    //         console.error('❌ Error loading existing board minutes:', error);
    //         console.error('Error details:', {
    //             message: error.message,
    //             status: error.status,
    //             statusText: error.statusText,
    //             url: error.url
    //         });
    //         this.boardMinutesFile = null;
    //     }
    // }

    async removeBoardMinutesFile(): Promise<void> {
        try {
            console.log('Removing board minutes file');
            await this.apiService.api('DELETE', `/workflow/delete-board-minutes/${this.selectedApplication.id}`);
            this.boardMinutesFile = null;
            this.notificationService.success('Success', 'Board minutes removed successfully');
        } catch (error) {
            console.error('Error removing board minutes:', error);
            this.notificationService.error('Error', 'Failed to remove board minutes');
        }
    }

    validateFile(file: File): boolean {
        console.log('Validating file:', file.name);

        // Check file size
        if (file.size > this.maxFileSize) {
            console.log('File too large:', file.size, 'vs max:', this.maxFileSize);
            this.notificationService.error('Error', `File "${file.name}" is too large. Maximum size is 5MB.`);
            return false;
        }

        // Check file type
        if (!this.allowedFileTypes.includes(file.type)) {
            console.log('Invalid file type:', file.type, 'allowed:', this.allowedFileTypes);
            this.notificationService.error('Error', `File "${file.name}" is not a supported format. Please upload PDF, DOC, DOCX, or TXT files.`);
            return false;
        }

        // Check for duplicates with current board minutes file
        if (this.boardMinutesFile && this.boardMinutesFile.name === file.name && this.boardMinutesFile.size === file.size) {
            console.log('Duplicate file detected');
            // this.notificationService.warning('Warning', `File "${file.name}" is already selected.`);
            return false;
        }

        console.log('File validation passed');
        return true;
    }

    removeFile(index: number): void {
        this.selectedFiles.splice(index, 1);
    }

    formatFileSize(bytes: number): string {
        if (bytes === 0) return '0 Bytes';

        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));

        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    private async uploadFiles(): Promise<void> {
        return new Promise((resolve, reject) => {
            const formData = new FormData();

            // Add files to FormData
            this.selectedFiles.forEach((file, index) => {
                formData.append(`boardMinutes_${index}`, file, file.name);
            });

            // Add other form data if needed
            formData.append('licenseOfficerComment', this.licenseOfficerComment || '');

            // Simulate upload progress (replace with actual HTTP call)
            this.uploadProgress = 0;
            const interval = setInterval(() => {
                this.uploadProgress += 10;
                if (this.uploadProgress >= 100) {
                    clearInterval(interval);
                    resolve();
                }
            }, 200);

            // Replace the above simulation with actual HTTP call like:
            /*
            this.http.post('/api/upload-board-minutes', formData, {
              reportProgress: true,
              observe: 'events'
            }).subscribe({
              next: (event) => {
                if (event.type === HttpEventType.UploadProgress) {
                  this.uploadProgress = Math.round(100 * event.loaded / event.total!);
                } else if (event.type === HttpEventType.Response) {
                  resolve();
                }
              },
              error: (error) => {
                this.uploadProgress = 0;
                reject(error);
              }
            });
            */
        });
    }

    // async downloadBoardMinutes(): Promise<void> {
    //     if (!this.boardMinutesFile || !this.boardMinutesFile.isExisting) {
    //         this.notificationService.error('Error', 'No board minutes file to download');
    //         return;
    //     }
    //
    //     try {
    //         console.log('Downloading board minutes file');
    //         // Create a temporary link and trigger download
    //         const link = document.createElement('a');
    //         link.href = `${this.environment.apiURL}${this.boardMinutesFile.downloadUrl}`;
    //         link.download = this.boardMinutesFile.name;
    //         link.target = '_blank';
    //
    //         // Add authorization header by opening in new tab (browser will handle auth)
    //         document.body.appendChild(link);
    //         link.click();
    //         document.body.removeChild(link);
    //
    //     } catch (error) {
    //         console.error('Error downloading board minutes:', error);
    //         this.notificationService.error('Error', 'Failed to download board minutes');
    //     }
    // }

    hasFiles({key, value}: { key: string; value: any }) {
        return [
                "Sketch Map", "Signature"
            ].map(item => item.toLowerCase()).includes(key.toLowerCase());
    }
    isValidImageDataUrl(data: string): boolean {
        return typeof data === 'string' && data.startsWith('data:image/');
    }
    isString(value: any): boolean {
        return typeof value === 'string';
    }

    protected readonly Array = Array;

    async loadEasementDetails() {
        if (!this.selectedApplication?.id) return;
        
        try {
            const response = await this.apiService.get<any>(`/license-applications/easement-details/${this.selectedApplication.id}`);
            if (response && response.success) {
                this.burdenedLandDescription = response.burdenedLandDescription || '';
                this.benefittedLandDescription = response.benefittedLandDescription || '';
                this.permitConditions = response.permitConditions || '';
                this.natureOfBurden = response.natureOfBurden || '';
            }
        } catch (error) {
            console.error('Error loading easement details:', error);
        }
    }

    async saveEasementDetails() {
        if (!this.selectedApplication?.id) {
            this.notificationService.error('Error', 'No application selected');
            return;
        }

        try {
            this.isSavingEasementDetails = true;

            const easementData = {
                burdenedLandDescription: this.burdenedLandDescription,
                benefittedLandDescription: this.benefittedLandDescription,
                permitConditions: this.permitConditions,
                natureOfBurden: this.natureOfBurden
            };

            const response = await this.apiService.post<any>(`/license-applications/set-easement-details/${this.selectedApplication.id}`, easementData);

            if (response && response.success) {
                this.notificationService.success('Success', 'Easement details saved successfully');
            } else {
                throw new Error(response?.message || 'Failed to save easement details');
            }
        } catch (error: any) {
            console.error('Error saving easement details:', error);
            this.notificationService.error('Error', error.error?.message || 'Failed to save easement details');
        } finally {
            this.isSavingEasementDetails = false;
        }
    }

    isFileBased(thumb: any) {
        return thumb.content && thumb.content.startsWith('data:');
    }

    isImageFileBased(thumb: any) {
        return thumb.type && thumb.type.startsWith('image/');
    }

    // New methods for improved file handling
    downloadOrViewFile(fileName: string, fieldKey: string): void {
        if (typeof fileName === 'string' && fileName.startsWith('data:')) {
            // Handle data URL files - convert to blob and download
            try {
                const byteCharacters = atob(fileName.split(',')[1]);
                const byteNumbers = new Array(byteCharacters.length);
                for (let i = 0; i < byteCharacters.length; i++) {
                    byteNumbers[i] = byteCharacters.charCodeAt(i);
                }
                const byteArray = new Uint8Array(byteNumbers);
                const blob = new Blob([byteArray]);

                const url = window.URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.download = `${fieldKey}_file.${this.getFileExtensionFromDataUrl(fileName)}`;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                window.URL.revokeObjectURL(url);
            } catch (error) {
                console.error('Error downloading data URL file:', error);
                this.notificationService.error('Error', 'Failed to download file');
            }
        } else {
            // Handle regular file names - open in new tab as temporary solution
            window.open(fileName, '_blank');
        }
    }

    openImageDialog(imageData: string, fieldKey: string): void {
        console.log('🖼️ Opening image dialog for:', fieldKey, 'Image data length:', imageData.length);

        // Create and open a fullscreen image dialog
        const dialogData = {
            imageData: imageData,
            title: `${fieldKey} Image`,
            fieldKey: fieldKey
        };

        const dialogRef = this.dialog.open(ImageViewerDialogComponent, {
            data: dialogData,
            maxWidth: '90vw',
            maxHeight: '90vh',
            panelClass: 'image-viewer-dialog',
            hasBackdrop: true,
            disableClose: false
        });

        console.log('📱 Image dialog opened:', dialogRef);
    }

    private getFileExtensionFromDataUrl(dataUrl: string): string {
        const mimeType = dataUrl.split(';')[0].split(':')[1];
        switch (mimeType) {
            case 'image/jpeg':
            case 'image/jpg':
                return 'jpg';
            case 'image/png':
                return 'png';
            case 'image/gif':
                return 'gif';
            case 'image/webp':
                return 'webp';
            case 'application/pdf':
                return 'pdf';
            case 'text/plain':
                return 'txt';
            default:
                return 'file';
        }
    }
}
