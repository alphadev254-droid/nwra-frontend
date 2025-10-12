import {Component, EventEmitter, Input, OnInit, Output, Inject} from "@angular/core";
import {CommonModule} from "@angular/common";
import {FormsModule} from "@angular/forms";
import {MatButton} from "@angular/material/button";
import {MatIcon, MatIconModule} from "@angular/material/icon";
import {MatTabsModule} from "@angular/material/tabs";
import {MatDialog, MatDialogRef, MAT_DIALOG_DATA} from "@angular/material/dialog";
import {MatDialogModule} from "@angular/material/dialog";
import {MatFormFieldModule} from "@angular/material/form-field";
import {MatInputModule} from "@angular/material/input";
import {CoreLicenseApplicationService} from "../../../shared/services/core-license-application.service";
import {LicenseApplicationManager} from "../../../shared/managers/core-license-application.manager";
import {NotificationService} from "../../../shared/services/notification.service";
import {ApiService} from "../../../shared/services/api.service";
import {AuthService} from "../../../shared/services/auth.service";
import {AssessmentDialogComponent} from "../../new-approvals/assessment-dialog.component";

// Import form schemas
import {SURFACE_WATER_APPLICATION_FORM} from "../../../shared/schema/form-schema/surface_water_form";
import {GROUND_WATER_APPLICATION_FORM} from "../../../shared/schema/form-schema/ground_water_form";
import {EFFLUENT_DISCHARGE_PERMIT_FORM} from "../../../shared/schema/form-schema/effluent_discharge_permit_form";
import {DRILLING_APPLICATION_FORM} from "../../../shared/schema/form-schema/drilling_app_form";
import {BOREHORE_COMPLETION_FORM} from "../../../shared/schema/form-schema/bore_completion_form";

interface ValidationResult {
    icon: string;
    message: string;
    valid: boolean;
    value: string;
    isRequired: boolean;
    fieldType: string;
    fieldName: string;
    category: string;
}

interface ValidationSummary {
    valid: number;
    invalid: number;
    percentage: number;
    requiredMissing: number;
    optionalMissing: number;
    totalRequired: number;
    totalOptional: number;
    categories: { [key: string]: ValidationCategorySummary };
}

interface ValidationCategorySummary {
    valid: number;
    invalid: number;
    requiredMissing: number;
    optionalMissing: number;
    totalFields: number;
}

interface FieldDefinition {
    name: string;
    title: string;
    isRequired: boolean;
    type: string;
    choices?: any[];
    visibleIf?: string;
    inputType?: string;
    category?: string;
}

interface SchemaField {
    name: string;
    title?: string;
    type: string;
    isRequired?: boolean;
    inputType?: string;
    choices?: any[];
    visibleIf?: string;
    elements?: any[];
    templateElements?: any[];
    html?: string;
    [key: string]: any;
}

interface SchemaPage {
    name: string;
    title?: string;
    elements: any[];
}

interface LicenseTypeSchema {
    title: string;
    pages: any[];
    [key: string]: any;
}

interface FormSchema {
    title: string;
    pages: any[];
}

// Rejection Reason Dialog Component
@Component({
    selector: 'app-rejection-reason-dialog',
    standalone: true,
    imports: [CommonModule, FormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatButton, MatIcon],
    template: `
        <div class="rejection-dialog">
            <h2 mat-dialog-title>Reject Application</h2>

            <mat-dialog-content class="dialog-content">
                <p class="mb-4 text-gray-600">Please provide a reason for rejecting this application. This will be sent
                    to the applicant.</p>

                <div class="mb-4">
                    <label class="block text-sm font-medium text-gray-700 mb-2">Quick Reasons (select to
                        auto-fill):</label>
                    <div class="grid grid-cols-1 gap-2">
                        <button
                                type="button"
                                *ngFor="let reason of quickReasons"
                                (click)="selectQuickReason(reason)"
                                class="text-left p-2 bg-gray-50 hover:bg-gray-100 rounded border text-sm">
                            {{ reason }}
                        </button>
                    </div>
                </div>

                <mat-form-field appearance="outline" class="w-full">
                    <mat-label>Rejection Reason</mat-label>
                    <textarea
                            matInput
                            [(ngModel)]="rejectionReason"
                            placeholder="Explain why the application is being rejected..."
                            rows="4"
                            required>
                    </textarea>
                </mat-form-field>
            </mat-dialog-content>

            <mat-dialog-actions align="end">
                <button mat-button (click)="onCancel()">Cancel</button>
                <button
                        mat-raised-button
                        color="warn"
                        (click)="onReject()"
                        [disabled]="!rejectionReason?.trim()">
                    <mat-icon>cancel</mat-icon>
                    Reject Application
                </button>
            </mat-dialog-actions>
        </div>
    `,
    styles: [`
      .rejection-dialog {
        min-width: 500px;
        max-width: 600px;
      }

      .dialog-content {
        padding: 20px 0;
      }

      mat-dialog-actions {
        padding: 16px 24px !important;
      }

      mat-dialog-actions button {
        margin-left: 8px;
      }
    `]
})
export class RejectionReasonDialogComponent {
    rejectionReason: string = '';

    quickReasons = [
        'Missing required documentation',
        'Incomplete source location coordinates',
        'Incomplete destination location coordinates',
        'Invalid or unclear land ownership information',
        'Insufficient water source details',
        'Missing Traditional Authority information',
        'Incomplete applicant contact information',
        'Invalid permit duration specified',
        'Missing plot numbers or land registration details',
        'Application does not meet minimum requirements'
    ];

    constructor(
        public dialogRef: MatDialogRef<RejectionReasonDialogComponent>,
        @Inject(MAT_DIALOG_DATA) public data: { application: any }
    ) {
    }

    selectQuickReason(reason: string) {
        this.rejectionReason = reason;
    }

    onCancel() {
        this.dialogRef.close();
    }

    onReject() {
        if (this.rejectionReason?.trim()) {
            this.dialogRef.close(this.rejectionReason.trim());
        }
    }
}

// Revision Request Dialog Component
@Component({
    selector: 'app-revision-request-dialog',
    standalone: true,
    imports: [CommonModule, FormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatButton, MatIcon],
    template: `
        <div class="revision-dialog">
            <h2 mat-dialog-title>Request Application Revision</h2>

            <mat-dialog-content class="dialog-content !p-2">
                <p class="mb-4 text-gray-600">Please specify what needs to be revised in this application. The applicant
                    will receive detailed instructions.</p>

                <div class="mb-4">
                    <label class="block text-sm font-medium text-gray-700 mb-2">Common Revision Requests (select to
                        auto-fill):</label>
                    <div class="grid grid-cols-1 gap-2">
                        <button
                                type="button"
                                *ngFor="let reason of quickRevisions"
                                (click)="selectQuickRevision(reason)"
                                class="text-left p-2 bg-blue-50 hover:bg-blue-100 rounded border text-sm">
                            {{ reason }}
                        </button>
                    </div>
                </div>

                <mat-form-field appearance="outline" class="w-full">
                    <mat-label>Revision Details</mat-label>
                    <textarea
                            matInput
                            [(ngModel)]="revisionDetails"
                            placeholder="Explain what needs to be revised or updated..."
                            rows="4"
                            required>
                    </textarea>
                </mat-form-field>
            </mat-dialog-content>

            <mat-dialog-actions align="end">
                <button mat-button (click)="onCancel()">Cancel</button>
                <button
                        mat-raised-button
                        color="primary"
                        (click)="onRequestRevision()"
                        [disabled]="!revisionDetails?.trim()">
                    <mat-icon>edit</mat-icon>
                    Request Revision
                </button>
            </mat-dialog-actions>
        </div>
    `,
    styles: [`
      .revision-dialog {
        min-width: 500px;
        max-width: 600px;
      }

      .dialog-content {
        padding: 20px 0;
      }

      mat-dialog-actions {
        padding: 16px 24px !important;
      }

      mat-dialog-actions button {
        margin-left: 8px;
      }
    `]
})
export class RevisionRequestDialogComponent {
    revisionDetails: string = '';

    quickRevisions = [
        'Please provide clearer source location coordinates',
        'Update destination location coordinates with more precision',
        'Clarify land ownership documentation for source location',
        'Provide additional water source details and specifications',
        'Update Traditional Authority information with proper verification',
        'Complete missing applicant contact information',
        'Revise permit duration to align with regulations',
        'Provide complete plot numbers and land registration details',
        'Update application form with additional required information',
        'Provide clearer documentation for water usage calculations'
    ];

    constructor(
        public dialogRef: MatDialogRef<RevisionRequestDialogComponent>,
        @Inject(MAT_DIALOG_DATA) public data: { application: any }
    ) {
    }
    selectQuickRevision(revision: string) {
        this.revisionDetails = revision;
    }

    onCancel() {
        this.dialogRef.close();
    }

    onRequestRevision() {
        if (this.revisionDetails?.trim()) {
            this.dialogRef.close(this.revisionDetails.trim());
        }
    }
}

@Component({
    selector: 'app-review',
    standalone: true,
    imports: [CommonModule, FormsModule, MatButton, MatIconModule, MatTabsModule],
    template: `
        <div class="w-full min-h-full bg-white">
            <!-- Revision Status Display -->
            <div *ngIf="isApplicationInRevision()" class="flex flex-col items-center justify-center py-12 px-6">
                <div class="max-w-md w-full bg-orange-50 border-2 border-orange-200 rounded-lg p-8 text-center">
                    <div class="mb-4">
                        <mat-icon class="text-orange-500 text-6xl">edit_note</mat-icon>
                    </div>
                    <h3 class="text-xl font-semibold text-orange-800 mb-4">Application Under Revision</h3>
                    <p class="text-orange-700 mb-6">
                        This application is currently awaiting revisions from the applicant.
                        A revision request has been sent and the applicant has been notified of the required changes.
                    </p>
                    <div class="space-y-3 text-sm text-orange-600">
                        <div class="flex items-center justify-between">
                            <span class="font-medium">Status:</span>
                            <span class="bg-orange-100 px-2 py-1 rounded-full">{{ getApplicationStatus() }}</span>
                        </div>
                        <div class="flex items-center justify-between">
                            <span class="font-medium">Applicant:</span>
                            <span>{{ applicationData?.applicantName || 'N/A' }}</span>
                        </div>
                        <div class="flex items-center justify-between">
                            <span class="font-medium">Application ID:</span>
                            <span class="font-mono">{{ applicationData?.id || 'N/A' }}</span>
                        </div>
                    </div>
                    <div class="mt-6 text-xs text-orange-500">
                        The applicant will resubmit the updated application once revisions are complete.
                        No further action is required at this time.
                    </div>
                </div>
            </div>

            <!-- Initial Review Button -->
            <div *ngIf="!showReviewMode && !isApplicationInRevision()"
                 class="flex min-h-full items-center py-6 justify-center">
                <button
                        *ngIf="applicationData.status == 'SUBMITTED'"
                        mat-stroked-button
                        (click)="startReview()"
                        [disabled]="loadingReview"
                        class="bg-sky-600 !hover:bg-sky-700 disabled:bg-sky-400 text-white cursor-pointer px-6 py-3 rounded-sm font-medium transition-colors duration-200 flex items-center gap-2"
                >
                    <span class="flex items-center gap-1" *ngIf="!loadingReview">
                        
                        <mat-icon>search</mat-icon>
                        Start Application Review</span>
                    <span *ngIf="loadingReview" class="flex items-center gap-2">
            <div class="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
            Starting Review...
          </span>
                </button>

                <!-- License Officer: Complete Assessment -->
                <button
                        *ngIf="applicationData.status == 'FIELD_ASSESSMENT_APPROVED' && isLicenseOfficer()"
                        mat-stroked-button
                        (click)="openAssessmentDialog()"
                        [disabled]="loadingReview"
                        class="bg-sky-600 !hover:bg-sky-700 disabled:bg-sky-400 text-white cursor-pointer px-6 py-3 rounded-sm font-medium transition-colors duration-200 flex items-center gap-2"
                >
                    <span class="flex items-center gap-1" *ngIf="!loadingReview">
                        <mat-icon>assignment</mat-icon>
                        Complete Assessment</span>
                </button>

                <!-- Senior License Officer: Approve Assessment -->
                <button
                        *ngIf="applicationData.status == 'FIELD_ASSESSMENT_APPROVED' && isSeniorLicenseOfficer()"
                        mat-stroked-button
                        (click)="startReview()"
                        [disabled]="loadingReview"
                        class="bg-green-600 !hover:bg-green-700 disabled:bg-green-400 text-white cursor-pointer px-6 py-3 rounded-sm font-medium transition-colors duration-200 flex items-center gap-2"
                >
                    <span class="flex items-center gap-1" *ngIf="!loadingReview">
                        <mat-icon>check_circle</mat-icon>
                        Approve Assessment</span>
                    <span *ngIf="loadingReview" class="flex items-center gap-2">
            <div class="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
            Starting Review...
          </span>
                </button>
            </div>

            <!-- Review Mode -->
            <div *ngIf="showReviewMode" class="w-full">
                <!-- Review Header -->
                <div class="bg-gradient-to-b from-sky-200 to-transparent text-sky-800 flex justify-between items-center">
                    <h5 class="text-md font-semibold flex items-center gap-2">
                        <span *ngIf="!isSeniorLicenseOfficer()">🔍 Application Review</span>
                        <span *ngIf="isSeniorLicenseOfficer()">✅ Assessment Approval</span>
                    </h5>
                </div>

                <!-- Senior License Officer Assessment Approval UI -->
                <div *ngIf="isSeniorLicenseOfficer() && applicationData.status == 'FIELD_ASSESSMENT_APPROVED'" class="p-6">
                    <div class="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                        <h3 class="text-lg font-semibold text-blue-800 mb-2">Assessment Review</h3>
                        <p class="text-blue-700 mb-4">
                            The field assessment has been approved by manager..
                        </p>
                        <div class="text-sm text-blue-600">
                            <div class="flex items-center justify-between mb-2">
                                <span class="font-medium">Application ID:</span>
                                <span class="font-mono">{{ applicationData?.id }}</span>
                            </div>
                            <div class="flex items-center justify-between mb-2">
                                <span class="font-medium">Applicant:</span>
                                <span>{{ applicationData?.applicantName }}</span>
                            </div>
                            <div class="flex items-center justify-between">
                                <span class="font-medium">Status:</span>
                                <span class="bg-blue-100 px-2 py-1 rounded-full">{{ applicationData?.status }}</span>
                            </div>
                        </div>
                    </div>

                    <div class="flex flex-col gap-3">
                        <button
                                mat-stroked-button
                                (click)="continueAnyway()"
                                [disabled]="loadingContinue"
                                class="px-4 py-2 border-green-600 text-green-600 hover:bg-green-50 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors duration-200 flex items-center justify-center gap-2"
                        >
                            <span class="text-sm">{{ loadingContinue ? 'Processing...' : 'Approve Field Assessment' }}</span>
                            <div *ngIf="loadingContinue" class="animate-spin rounded-full h-4 w-4 border-2 border-green-600 border-t-transparent"></div>
                            <mat-icon *ngIf="!loadingContinue" class="text-sm">check_circle</mat-icon>
                        </button>
                        <button
                                mat-stroked-button
                                (click)="handleReferBack()"
                                [disabled]="loadingRevision"
                                class="px-4 py-2 border-orange-500 text-orange-600 hover:bg-orange-50 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors duration-200 flex items-center justify-center gap-2"
                        >
                            <div *ngIf="loadingRevision" class="animate-spin rounded-full h-4 w-4 border-2 border-orange-600 border-t-transparent"></div>
                            <mat-icon *ngIf="!loadingRevision" class="text-sm">assignment_return</mat-icon>
                            <span class="text-sm">{{ loadingRevision ? 'Referring Back...' : 'Refer Back ' }}</span>
                        </button>
                    </div>
                </div>

                <!-- Loading State -->
                <div *ngIf="loadingReview && !(isSeniorLicenseOfficer() && applicationData.status == 'FIELD_ASSESSMENT_APPROVED')" class="pt-3 text-center">
                    <div class="flex flex-col items-center gap-4">
                        <div class="animate-spin rounded-full h-12 w-12 border-4 border-sky-600 border-t-transparent"></div>
                        <span class="text-gray-600 text-lg">Loading application details...</span>
                    </div>
                </div>

                <!-- Detailed Review Content (for License Officers and Managers) -->
                <div *ngIf="!loadingReview && applicationReviewData && !(isSeniorLicenseOfficer() && applicationData.status == 'FIELD_ASSESSMENT_APPROVED')" class="">
                    <!-- Validation Summary -->
                    <div class="mb-6 p-3 bg-gray-white rounded-lg border border-gray-200">
                        <div class="flex flex-wrap gap-2 justify-center items-center">
              <span class="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                <mat-icon class="text-xs">check_circle</mat-icon>
                  {{ getValidationSummary().valid }} Valid
              </span>
                            <span class="inline-flex items-center gap-1 px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs font-medium">
                <mat-icon class="text-xs">error</mat-icon>
                                {{ getValidationSummary().invalid }} Issues
              </span>
                            <span class="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium"
                                  [ngClass]="{
                      'bg-green-100 text-green-800': getValidationSummary().percentage >= 80,
                      'bg-yellow-100 text-yellow-800': getValidationSummary().percentage >= 60 && getValidationSummary().percentage < 80,
                      'bg-red-100 text-red-800': getValidationSummary().percentage < 60
                    }">
                <mat-icon class="text-xs">analytics</mat-icon>
                                {{ getValidationSummary().percentage }}% Complete
              </span>
                            <span class="inline-flex items-center gap-1 px-2 py-1 bg-orange-100 text-orange-800 rounded-full text-xs font-medium">
                <mat-icon class="text-xs">priority_high</mat-icon>
                                {{ getValidationSummary().requiredMissing }} Required Missing
              </span>
                            <span class="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
                <mat-icon class="text-xs">info</mat-icon>
                                {{ getValidationSummary().optionalMissing }} Optional Missing
              </span>
                        </div>
                    </div>

                    <!-- Schema-based Field Validation Results -->
                    <mat-tab-group class="w-full" *ngIf="getValidationSummary().categories">
                        <mat-tab *ngFor="let category of objectKeys(getValidationSummary().categories)">
                            <ng-template mat-tab-label>
                                <div class="flex items-center gap-1">
                                    <mat-icon class="text-sm">{{ getCategoryIcon(category) }}</mat-icon>
                                    <span class="text-xs">{{ category }}</span>
                                    <span class="text-xs px-1 py-0.5 rounded-full" 
                                          [ngClass]="getCategorySummary(category).requiredMissing > 0 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'">
                                        {{ getCategorySummary(category).valid }}/{{ getCategorySummary(category).totalFields }}
                                    </span>
                                </div>
                            </ng-template>
                            <div class="bg-white p-3 mt-2">
                                <div class="mb-2 text-xs text-gray-600">
                                    {{ getCategorySummary(category).requiredMissing }} required missing, 
                                    {{ getCategorySummary(category).optionalMissing }} optional missing
                                </div>
                                <div class="space-y-2">
                                    <div *ngFor="let field of getFieldsByCategory(category)" 
                                         class="border-b border-gray-50 pb-2 last:border-b-0">
                                        <div class="flex items-center gap-2 mb-1">
                                            <div class="flex items-center gap-1">
                                                <mat-icon class="text-gray-400 text-sm">{{ getFieldIcon(field.fieldType) }}</mat-icon>
                                                <span class="text-xs font-medium text-gray-700">{{ field.fieldName }}:</span>
                                                <span *ngIf="field.isRequired" class="text-xs text-red-600 font-bold">*</span>
                                            </div>
                                            <span class="text-xs px-1.5 py-0.5 rounded-full flex items-center gap-1"
                                                  [ngClass]="getFieldStatusClass(field)">
                                                <mat-icon class="text-xs">{{ field.icon }}</mat-icon>
                                                {{ field.message }}
                                            </span>
                                        </div>
                                        <div class="text-xs text-gray-500 ml-5 truncate">{{ field.value }}</div>
                                    </div>
                                </div>
                            </div>
                        </mat-tab>
                    </mat-tab-group>

                    <!-- Action Buttons -->
                    <div class="mt-6 flex flex-col px-3 justify-center gap-3">
                        <div *ngIf="getValidationSummary().requiredMissing > 0" 
                             class="p-3 bg-orange-50 border border-orange-200 rounded-lg text-center">
                            <mat-icon class="text-orange-600">warning</mat-icon>
                            <p class="text-sm text-orange-800 mt-1">
                                {{ getValidationSummary().requiredMissing }} required field(s) missing. 
                                Consider requesting revision.
                            </p>
                        </div>
                        <button
                                mat-stroked-button
                                (click)="requestRevision()"
                                [disabled]="loadingRevision || loadingContinue"
                                class="px-4 py-2 border-blue-500 text-blue-600 hover:bg-blue-50 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors duration-200 flex items-center justify-center gap-2"
                        >
                            <div *ngIf="loadingRevision" class="animate-spin rounded-full h-4 w-4 border-2 border-blue-600 border-t-transparent"></div>
                            <mat-icon *ngIf="!loadingRevision" class="text-sm">edit</mat-icon>
                            <span class="text-sm">{{ loadingRevision ? 'Processing...' : 'Request Revision' }}</span>
                        </button>
                        <button
                                mat-stroked-button
                                (click)="continueAnyway()"
                                [disabled]="loadingRevision || loadingContinue"
                                class="px-4 py-2 border-green-600 text-green-600 hover:bg-green-50 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors duration-200 flex items-center justify-center gap-2"
                        >
                            <span class="text-sm">{{ loadingContinue ? 'Processing...' : 'Continue Anyway' }}</span>
                            <div *ngIf="loadingContinue" class="animate-spin rounded-full h-4 w-4 border-2 border-green-600 border-t-transparent"></div>
                            <mat-icon *ngIf="!loadingContinue" class="text-sm">arrow_forward</mat-icon>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `,
    styleUrls: []
})
export class ReviewComponent implements OnInit {
    @Input() applicationData: any = null;
    @Output() onProceed = new EventEmitter<void>();
    @Output() onReferBack = new EventEmitter<void>();
    @Output() onContinueAnyway = new EventEmitter<void>();
    @Output() onReject = new EventEmitter<{ reason: string }>();
    @Output() onRevision = new EventEmitter<{ details: string }>();
    @Output() onActionCompleted = new EventEmitter<{ action: string, success: boolean }>();

    private la: LicenseApplicationManager

    constructor(
        private laService: CoreLicenseApplicationService,
        private dialog: MatDialog,
        private notificationService: NotificationService,
        private apiService: ApiService,
    ) {

    }

    showReviewMode = false;
    loadingReview = false;
    loadingRevision = false;
    loadingContinue = false;
    applicationReviewData: any = null;
    fieldValidationResults: { [key: string]: ValidationResult } = {};
    applicationType: string = '';
    currentLicenseSchema: LicenseTypeSchema | null = null;
    schemaFields: { [key: string]: FieldDefinition } = {};

    ngOnInit(): void {
        // Initialize with application data
        this.initializeApplicationData();
    }

    async openAssessmentDialog() {
        try {
            console.log('=== OPENING ASSESSMENT DIALOG ===');
            console.log('Application ID:', this.applicationData.id);

            // Try to fetch existing assessment data first
            let existingAssessment = null;
            let isEditMode = false;

            try {
                existingAssessment = await this.apiService.get(`/workflow/assessment/${this.applicationData.id}`);
                if (existingAssessment) {
                    console.log('Found existing assessment:', existingAssessment);
                    isEditMode = true;
                }
            } catch (error) {
                console.log('No existing assessment found, creating new one');
                // No existing assessment found, proceed with create mode
            }

            const dialogRef = this.dialog.open(AssessmentDialogComponent, {
                width: '800px',
                maxHeight: '90vh',
                data: {
                    application: this.applicationData,
                    existingAssessment: existingAssessment,
                    isEditMode: isEditMode
                }
            });

            dialogRef.afterClosed().subscribe(async (result) => {
                if (result) {
                    // Always use createNewAssessment to avoid update errors
                    await this.createNewAssessment(result);
                }
            });
        } catch (error) {
            console.error('Error opening assessment dialog:', error);
            this.notificationService.error('Error', 'Failed to load assessment data');
        }
    }

    async createNewAssessment(result: any) {
        try {
            console.log('Creating/updating assessment...');
            const formData = this.buildAssessmentFormData(result, 'submit');
            
            // Always use complete-assessment endpoint which handles both creation and updates
            await this.apiService.postFormData(`/workflow/complete-assessment/${this.applicationData.id}`, formData);
            this.notificationService.success('Success', 'Assessment saved successfully');
        } catch (error: any) {
            console.error('Assessment save error:', error);
            const errorMessage = error?.error?.error || error?.message || 'Failed to save assessment';
            this.notificationService.error('Error', errorMessage);
        }
    }


    private buildAssessmentFormData(result: any, action: string): FormData {
        const formData = new FormData();

        // Add files
        result.files.forEach((file: File) => {
            formData.append('assessmentFiles', file);
        });

        // Add assessment data
        formData.append('action', action);
        formData.append('assessmentNotes', result.assessmentNotes);
        formData.append('rentalQuantity', result.rentalQuantity.toString());
        formData.append('rentalRate', result.rentalRate.toString());
        formData.append('calculatedRental', result.calculatedRental.toString());
        formData.append('recommendedDate', result.recommendedDate.toISOString());
        formData.append('scheduleNotes', result.scheduleNotes);

        // Add files to remove (if any)
        if (result.filesToRemove && result.filesToRemove.length > 0) {
            formData.append('filesToRemove', JSON.stringify(result.filesToRemove));
        }

        return formData;
    }

    startReview(): void {
        console.log('=== STARTING APPLICATION REVIEW ===');
        console.log('Current application data:', this.applicationData);

        this.loadingReview = true;
        this.showReviewMode = true;

        // Initialize the review data immediately since we already have the application data
        this.initializeApplicationData().then(() => {
            this.performReviewAnalysis();
            this.loadingReview = false;
            console.log('=== REVIEW INITIALIZATION COMPLETE ===');
        }).catch(error => {
            console.error('=== ERROR DURING REVIEW INITIALIZATION ===', error);
            this.loadingReview = false;
        });
    }

    closeReviewMode(): void {
        this.showReviewMode = false;
        this.applicationReviewData = null;
    }

    proceedToWorkflowActions(): void {
        this.onProceed.emit();
    }

    requestRevision(): void {
        const dialogRef = this.dialog.open(RevisionRequestDialogComponent, {
            width: '600px',
            maxWidth: '90vw',
            data: {application: this.applicationData}
        });

        dialogRef.afterClosed().subscribe(async (revisionDetails) => {
            if (revisionDetails) {
                console.log('=== PROCESSING REVISION REQUEST ===');
                console.log('Revision details:', revisionDetails);

                this.loadingRevision = true;
                try {
                    // Call backend API to request revision
                    const response = await this.apiService.post<any>(`/workflow/request-revision/${this.applicationData.id}`, {
                        comment: revisionDetails
                    });

                    if (response) {
                        console.log('=== REVISION REQUESTED SUCCESSFULLY ===');

                        this.notificationService.success('Revision Requested', 'Revision request has been sent to applicant');

                        // Emit revision event to parent component
                        this.onRevision.emit({details: revisionDetails});
                        
                        // Emit action completed event to close modal
                        setTimeout(() => {
                            this.onActionCompleted.emit({ action: 'revision', success: true });
                        }, 1500);
                    } else {
                        throw new Error('Failed to request revision');
                    }
                } catch (error) {
                    console.error('=== ERROR REQUESTING REVISION ===', error);
                    this.notificationService.error('Error', 'Failed to request revision');
                    this.onActionCompleted.emit({ action: 'revision', success: false });
                } finally {
                    this.loadingRevision = false;
                }
            }
        });
    }

    rejectApplication(): void {
        console.log('=== OPENING REJECTION DIALOG ===');
        console.log('Application ID:', this.applicationData?.id);

        const dialogRef = this.dialog.open(RejectionReasonDialogComponent, {
            width: '600px',
            maxWidth: '90vw',
            data: {application: this.applicationData}
        });

        dialogRef.afterClosed().subscribe(async (rejectionReason) => {
            if (rejectionReason) {
                console.log('=== PROCESSING APPLICATION REJECTION ===');
                console.log('Rejection reason:', rejectionReason);

                try {
                    // Call backend API to reject application
                    const response = await this.apiService.post<any>(`/workflow/reject/${this.applicationData.id}`, {
                        comment: rejectionReason
                    });

                    if (response) {
                        console.log('=== APPLICATION REJECTED SUCCESSFULLY ===');

                        // Send email notification to applicant
                        await this.sendRejectionEmail(rejectionReason);

                        this.notificationService.success('Application Rejected', 'Application has been rejected and applicant has been notified');

                        // Emit rejection event to parent component
                        this.onReject.emit({reason: rejectionReason});
                    } else {
                        throw new Error('Failed to reject application');
                    }
                } catch (error) {
                    console.error('=== ERROR REJECTING APPLICATION ===', error);
                    this.notificationService.error('Error', 'Failed to reject application');
                }
            }
        });
    }

    private async sendRejectionEmail(rejectionReason: string): Promise<void> {
        try {
            if (!this.applicationData?.applicantEmail) {
                console.warn('No applicant email found, skipping email notification');
                return;
            }

            const subject = `Application Rejected - ${this.applicationData.licenseType || 'Water Permit'} Application`;
            const emailBody = `Dear ${this.applicationData.applicantName || 'Applicant'},

We regret to inform you that your ${this.applicationData.licenseType || 'Water Permit'} application (ID: ${this.applicationData.id}) has been rejected during our review process.

Rejection Reason:
${rejectionReason}

What to do next:
1. Review the rejection reason carefully
2. Address the identified issues in your application
3. Resubmit your application with the necessary corrections
4. Ensure all required documentation and information is complete

If you need clarification about the rejection reason or have questions about the resubmission process, please contact our office.

Thank you for your understanding.

Best regards,
NWRA License Application System`;

            await this.apiService.post<any>('/license-applications/send-email', {
                to: this.applicationData.applicantEmail,
                subject: subject,
                message: emailBody,
                applicationId: this.applicationData.id
            });

            console.log('=== REJECTION EMAIL SENT SUCCESSFULLY ===');
        } catch (emailError) {
            console.error('=== ERROR SENDING REJECTION EMAIL ===', emailError);
            // Don't throw error - rejection should succeed even if email fails
        }
    }

    async continueAnyway(): Promise<void> {
        this.loadingContinue = true;
        try {
            // Log review decision for audit trail
            const summary = this.getValidationSummary();
            console.log('=== REVIEW DECISION: CONTINUE ANYWAY ===');
            console.log(`Application ID: ${this.applicationData?.id}`);
            console.log(`Completion: ${summary.percentage}%`);
            console.log(`Required missing: ${summary.requiredMissing}`);
            console.log(`Optional missing: ${summary.optionalMissing}`);
            
            this.onContinueAnyway.emit();
            
            // Emit action completed event to close modal
            setTimeout(() => {
                this.onActionCompleted.emit({ action: 'continue', success: true });
            }, 1500);
        } catch (error) {
            console.error('Error updating last handler:', error);
            this.onContinueAnyway.emit();
            this.onActionCompleted.emit({ action: 'continue', success: false });
        } finally {
            this.loadingContinue = false;
        }
    }

    private performReviewAnalysis(): void {
        // Simulate review analysis
        this.applicationReviewData = {
            reviewComplete: true,
            timestamp: new Date()
        };

        // This would normally come from your service
        this.generateValidationResults();
    }

    private async initializeApplicationData(): Promise<void> {
        console.log('=== INITIALIZING APPLICATION REVIEW DATA ===');
        console.log('Input applicationData:', this.applicationData);
        console.log('Application ID:', this.applicationData?.id);

        try {
            console.log('=== CALLING API TO GET APPLICATION DETAILS ===');
            console.log('Making API call to get application by ID:', this.applicationData.id);

            const res = await this.laService.getApplicationsById(this.applicationData.id);
            console.log('=== API RESPONSE RECEIVED ===');
            console.log('Raw API response:', res);
            console.log('Response type:', typeof res);
            console.log('Response keys:', Object.keys(res || {}));

            this.applicationData = res;
            this.la = new LicenseApplicationManager(res as any);
            const dt = this.la;

            console.log('=== LICENSE APPLICATION MANAGER CREATED ===');
            console.log('Manager raw data:', dt.raw);
            console.log('Manager applicant name:', dt.applicantName);
            console.log('Manager applicant email:', dt.applicantEmail);

            // Extract application type and form data dynamically
            console.log('=== EXTRACTING APPLICATION TYPE AND FORM DATA ===');
            const applicationType = this.getApplicationType(res);
            const formSpecificData = this.extractFormSpecificData(res);
            console.log('Application type:', applicationType);
            console.log('Form specific data:', formSpecificData);

            // Helper function to validate field
            const validateField = (value: any, fieldName: string): ValidationResult => {
                if (value === null || value === undefined || value === '') {
                    return {
                        icon: 'error', 
                        message: 'Missing', 
                        valid: false, 
                        value: 'Not provided',
                        isRequired: false,
                        fieldType: 'text',
                        fieldName: fieldName,
                        category: 'General'
                    };
                }
                return {
                    icon: 'check_circle', 
                    message: 'Valid', 
                    valid: true, 
                    value: String(value),
                    isRequired: false,
                    fieldType: 'text',
                    fieldName: fieldName,
                    category: 'General'
                };
            };

            console.log('=== DYNAMIC FIELD VALIDATION FOR APPLICATION TYPE:', applicationType, '===');
            
            // Generate validation results dynamically based on actual submitted data
            this.fieldValidationResults = this.generateDynamicValidation(res, formSpecificData, validateField);

            console.log('=== VALIDATION RESULTS SUMMARY ===');
            const summary = this.getValidationSummary();
            console.log('Schema-based validation completed');
            console.log(`Total fields: ${Object.keys(this.fieldValidationResults).length}`);
            console.log(`Valid: ${summary.valid}, Invalid: ${summary.invalid}`);
            console.log(`Required missing: ${summary.requiredMissing}, Optional missing: ${summary.optionalMissing}`);
            console.log(`Completion: ${summary.percentage}%`);
            console.log('Categories:', Object.keys(summary.categories));

        } catch (error) {
            console.error('=== ERROR IN INITIALIZE APPLICATION DATA ===');
            console.error('Error details:', error);
            console.error('Error message:', error instanceof Error ? error.message : 'Unknown error');
        }
    }

    private generateValidationResults(): void {
        // This method would normally process actual application data
        // For now, we use the mock data initialized in initializeMockData
    }

    private getApplicationType(applicationData: any): string {
        // Try to get application type from various possible locations
        return applicationData?.applicationMetadata?.applicationType ||
               applicationData?.metadata?.applicationType ||
               applicationData?.licenseType ||
               'unknown';
    }

    private extractFormSpecificData(applicationData: any): any {
        // Try to get form specific data from various possible locations
        let formData = null;
        
        if (applicationData?.formSpecificData) {
            formData = typeof applicationData.formSpecificData === 'string' 
                ? JSON.parse(applicationData.formSpecificData) 
                : applicationData.formSpecificData;
        }
        
        return formData || {};
    }

    private generateDynamicValidation(applicationData: any, formSpecificData: any, validateField: Function): { [key: string]: ValidationResult } {
        const results: { [key: string]: ValidationResult } = {};
        
        // Load schema for current license type
        this.loadLicenseSchema(applicationData);
        
        // If we have schema fields, use them for validation
        if (Object.keys(this.schemaFields).length > 0) {
            console.log('=== USING SCHEMA-BASED VALIDATION ===');
            return this.validateWithSchema(applicationData, formSpecificData, validateField);
        }
        
        // Fallback to legacy validation
        console.log('=== USING LEGACY VALIDATION ===');
        return this.legacyValidation(applicationData, formSpecificData);
    }

    private loadLicenseSchema(applicationData: any): void {
        const applicationType = this.getApplicationType(applicationData);
        const licenseType = applicationData?.licenseType?.toLowerCase() || '';
        
        console.log('=== LOADING LICENSE SCHEMA ===');
        console.log('Application type:', applicationType);
        console.log('License type:', licenseType);
        
        // Select appropriate schema
        if (licenseType.includes('surface water')) {
            this.currentLicenseSchema = SURFACE_WATER_APPLICATION_FORM as any;
        } else if (licenseType.includes('ground water') || licenseType.includes('groundwater')) {
            this.currentLicenseSchema = GROUND_WATER_APPLICATION_FORM as any;
        } else if (licenseType.includes('effluent discharge')) {
            this.currentLicenseSchema = EFFLUENT_DISCHARGE_PERMIT_FORM as any;
        } else if (licenseType.includes('borehole') || licenseType.includes('bore completion')) {
            this.currentLicenseSchema = BOREHORE_COMPLETION_FORM as any;
        } else if (licenseType.includes('drilling')) {
            this.currentLicenseSchema = DRILLING_APPLICATION_FORM as any;
        } else {
            this.currentLicenseSchema = GROUND_WATER_APPLICATION_FORM as any; // Default
        }
        
        if (this.currentLicenseSchema) {
            this.extractSchemaFields(this.currentLicenseSchema);
            console.log('Schema fields extracted:', Object.keys(this.schemaFields).length);
        }
    }

    private extractSchemaFields(schema: LicenseTypeSchema): void {
        this.schemaFields = {};
        
        schema.pages.forEach((page, pageIndex) => {
            const categoryName = page.title || `Section ${pageIndex + 1}`;
            this.extractFieldsFromElements(page.elements, categoryName);
        });
    }

    private extractFieldsFromElements(elements: any[], category: string): void {
        elements.forEach(element => {
            if (element.name && element.type !== 'panel' && element.type !== 'html') {
                this.schemaFields[element.name] = {
                    name: element.name,
                    title: element.title || this.formatFieldNameForDisplay(element.name),
                    isRequired: element.isRequired || false,
                    type: element.type,
                    inputType: element.inputType,
                    choices: element.choices,
                    visibleIf: element.visibleIf,
                    category: category
                };
            }
            
            // Handle nested elements (panels, etc.)
            if (element.elements) {
                this.extractFieldsFromElements(element.elements, category);
            }
            
            // Handle template elements (dynamic panels)
            if (element.templateElements) {
                this.extractFieldsFromElements(element.templateElements, category);
            }
        });
    }

    private validateWithSchema(applicationData: any, formSpecificData: any, validateField: Function): { [key: string]: ValidationResult } {
        const results: { [key: string]: ValidationResult } = {};
        
        // Combine all data sources
        const allData = {
            ...applicationData,
            ...formSpecificData,
            // Parse JSON fields if they exist
            ...(applicationData.clientInfo ? this.safeJsonParse(applicationData.clientInfo) : {}),
            ...(applicationData.locationInfo ? this.safeJsonParse(applicationData.locationInfo) : {}),
            ...(applicationData.applicationMetadata ? this.safeJsonParse(applicationData.applicationMetadata) : {})
        };
        
        console.log('=== SCHEMA-BASED VALIDATION ===');
        console.log('Total schema fields:', Object.keys(this.schemaFields).length);
        console.log('Available data keys:', Object.keys(allData).length);
        
        // Validate each schema field
        Object.values(this.schemaFields).forEach(fieldDef => {
            const fieldValue = allData[fieldDef.name];
            const validationResult = this.validateFieldWithSchema(fieldValue, fieldDef);
            results[fieldDef.name] = validationResult;
            
            console.log(`${fieldDef.name} (${fieldDef.isRequired ? 'Required' : 'Optional'}): ${validationResult.valid ? '✓' : '✗'} - ${validationResult.value}`);
        });
        
        return results;
    }

    private validateFieldWithSchema(value: any, fieldDef: FieldDefinition): ValidationResult {
        const isEmpty = value === null || value === undefined || value === '' || 
                       (Array.isArray(value) && value.length === 0);
        
        if (isEmpty && fieldDef.isRequired) {
            return {
                icon: 'error',
                message: 'Required',
                valid: false,
                value: 'Missing',
                isRequired: true,
                fieldType: fieldDef.type,
                fieldName: fieldDef.title || 'Unknown Field',
                category: fieldDef.category || 'General'
            };
        }
        
        if (isEmpty && !fieldDef.isRequired) {
            return {
                icon: 'info',
                message: 'Optional',
                valid: true,
                value: 'Not provided',
                isRequired: false,
                fieldType: fieldDef.type,
                fieldName: fieldDef.title || 'Unknown Field',
                category: fieldDef.category || 'General'
            };
        }
        
        // Field has value - validate based on type
        const validationResult = this.validateFieldValue(value, fieldDef);
        return {
            ...validationResult,
            isRequired: fieldDef.isRequired,
            fieldType: fieldDef.type,
            fieldName: fieldDef.title,
            category: fieldDef.category || 'General'
        };
    }

    private validateFieldValue(value: any, fieldDef: FieldDefinition): { icon: string; message: string; valid: boolean; value: string } {
        // Special handling for signature fields
        if (fieldDef.name && fieldDef.name.toLowerCase().includes('signature')) {
            if (typeof value === 'string' && value.startsWith('data:image/')) {
                return {
                    icon: 'check_circle',
                    message: 'Valid',
                    valid: true,
                    value: 'Signature'
                };
            }
        }
        
        const stringValue = String(value);
        
        // Type-specific validation
        switch (fieldDef.type) {
            case 'text':
                if (fieldDef.inputType === 'email') {
                    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(stringValue);
                    return {
                        icon: emailValid ? 'check_circle' : 'warning',
                        message: emailValid ? 'Valid' : 'Invalid email',
                        valid: emailValid,
                        value: stringValue
                    };
                }
                break;
            case 'radiogroup':
            case 'dropdown':
                if (fieldDef.choices) {
                    const validChoice = fieldDef.choices.some(choice => 
                        (typeof choice === 'string' && choice === value) ||
                        (typeof choice === 'object' && choice.value === value)
                    );
                    return {
                        icon: validChoice ? 'check_circle' : 'warning',
                        message: validChoice ? 'Valid' : 'Invalid choice',
                        valid: validChoice,
                        value: stringValue
                    };
                }
                break;
        }
        
        // Default validation - field has value
        return {
            icon: 'check_circle',
            message: 'Valid',
            valid: true,
            value: stringValue
        };
    }

    private legacyValidation(applicationData: any, formSpecificData: any): { [key: string]: ValidationResult } {
        const results: { [key: string]: ValidationResult } = {};
        
        // Helper function to create legacy result
        const createSimpleLegacyResult = (value: any, fieldName: string, category: string, isRequired: boolean): ValidationResult => {
            const isEmpty = value === null || value === undefined || value === '';
            
            // Special handling for signature fields
            if (fieldName.toLowerCase().includes('signature') && typeof value === 'string' && value.startsWith('data:image/')) {
                return {
                    icon: 'check_circle',
                    message: 'Valid',
                    valid: true,
                    value: 'Signature',
                    isRequired,
                    fieldType: 'text',
                    fieldName,
                    category
                };
            }
            
            return {
                icon: isEmpty ? (isRequired ? 'error' : 'info') : 'check_circle',
                message: isEmpty ? (isRequired ? 'Required' : 'Optional') : 'Valid',
                valid: !isEmpty || !isRequired,
                value: isEmpty ? 'Not provided' : String(value),
                isRequired,
                fieldType: 'text',
                fieldName,
                category
            };
        };
        
        // Always validate basic applicant information
        results['applicantName'] = createSimpleLegacyResult(applicationData.applicantName, 'Applicant Name', 'Applicant Information', true);
        results['applicantEmail'] = createSimpleLegacyResult(applicationData.applicantEmail, 'Applicant Email', 'Applicant Information', true);
        results['applicantPhone'] = createSimpleLegacyResult(applicationData.applicantPhone || applicationData.clientTelephone || applicationData.clientMobile, 'Phone Number', 'Applicant Information', false);
        
        // Validate form-specific fields dynamically
        if (formSpecificData && Object.keys(formSpecificData).length > 0) {
            Object.keys(formSpecificData).forEach(fieldKey => {
                const fieldValue = formSpecificData[fieldKey];
                results[fieldKey] = createSimpleLegacyResult(fieldValue, this.formatFieldNameForDisplay(fieldKey), 'Form Data', false);
            });
        }
        
        // Validate additional database fields
        const additionalFields = [
            {keys: ['sourceEasting', 'sourceNorthing', 'sourceOwnerFullname', 'sourcePlotNumber', 'sourceTa', 'sourceVillage', 'sourceHectarage'], category: 'Source Location'},
            {keys: ['destEasting', 'destNorthing', 'destOwnerFullname', 'destPlotNumber', 'destTa', 'destVillage', 'destHectarage'], category: 'Destination Location'},
            {keys: ['waterSourceName', 'permitDuration', 'dateSubmitted'], category: 'Permit Details'}
        ];
        
        additionalFields.forEach(fieldGroup => {
            fieldGroup.keys.forEach(fieldKey => {
                if (applicationData[fieldKey] !== undefined && !results[fieldKey]) {
                    results[fieldKey] = createSimpleLegacyResult(applicationData[fieldKey], this.formatFieldNameForDisplay(fieldKey), fieldGroup.category, false);
                }
            });
        });
        
        return results;
    }


    private safeJsonParse(jsonString: string): any {
        try {
            return JSON.parse(jsonString);
        } catch (error) {
            console.warn('Failed to parse JSON:', jsonString);
            return {};
        }
    }

    private formatFieldNameForDisplay(fieldName: string): string {
        return fieldName
            .replace(/([A-Z])/g, ' $1') // Insert space before capital letters
            .replace(/([a-z])([A-Z])/g, '$1 $2') // Insert space between camelCase
            .replace(/_/g, ' ') // Replace underscores with spaces
            .replace(/^./, str => str.toUpperCase()); // Capitalize first letter
    }

    getValidationSummary(): ValidationSummary {
        const results = Object.values(this.fieldValidationResults);
        const valid = results.filter(r => r.valid).length;
        const invalid = results.filter(r => !r.valid).length;
        const total = results.length;
        const percentage = total > 0 ? Math.round((valid / total) * 100) : 0;
        
        const requiredFields = results.filter(r => r.isRequired);
        const optionalFields = results.filter(r => !r.isRequired);
        
        const requiredMissing = requiredFields.filter(r => !r.valid).length;
        const optionalMissing = optionalFields.filter(r => !r.valid).length;
        
        // Group by categories
        const categories: { [key: string]: ValidationCategorySummary } = {};
        results.forEach(result => {
            const category = result.category || 'General';
            if (!categories[category]) {
                categories[category] = {
                    valid: 0,
                    invalid: 0,
                    requiredMissing: 0,
                    optionalMissing: 0,
                    totalFields: 0
                };
            }
            
            categories[category].totalFields++;
            if (result.valid) {
                categories[category].valid++;
            } else {
                categories[category].invalid++;
                if (result.isRequired) {
                    categories[category].requiredMissing++;
                } else {
                    categories[category].optionalMissing++;
                }
            }
        });

        return {
            valid, 
            invalid, 
            percentage,
            requiredMissing,
            optionalMissing,
            totalRequired: requiredFields.length,
            totalOptional: optionalFields.length,
            categories
        };
    }

    isApplicationInRevision(): boolean {
        const status = this.getApplicationStatus()?.toUpperCase();
        return status === 'NEEDS_REVISION' || status === 'NEEDS REVISION';
    }

    getApplicationStatus(): string {
        return this.applicationData?.status || 'UNKNOWN';
    }

    // Helper methods for template
    objectKeys(obj: any): string[] {
        return Object.keys(obj || {});
    }

    getCategorySummary(category: string): ValidationCategorySummary {
        return this.getValidationSummary().categories[category] || {
            valid: 0, invalid: 0, requiredMissing: 0, optionalMissing: 0, totalFields: 0
        };
    }

    getFieldsByCategory(category: string): ValidationResult[] {
        return Object.values(this.fieldValidationResults).filter(field => field.category === category);
    }

    getCategoryIcon(category: string): string {
        const iconMap: { [key: string]: string } = {
            'Applicant Information': 'person',
            'Client Details': 'business',
            'Source Location': 'location_on',
            'Destination Location': 'flag',
            'Water Source & Permit Details': 'water_drop',
            'Form Data': 'description',
            'General': 'info',
            'Equipment Information': 'build',
            'Site Selection': 'place',
            'Construction Data': 'construction',
            'Water Quality': 'science',
            'Hydrogeological Data': 'terrain'
        };
        return iconMap[category] || 'info';
    }

    getFieldIcon(fieldType: string): string {
        const iconMap: { [key: string]: string } = {
            'text': 'text_fields',
            'email': 'email',
            'tel': 'phone',
            'date': 'calendar_today',
            'number': 'tag',
            'radiogroup': 'radio_button_checked',
            'checkbox': 'check_box',
            'dropdown': 'arrow_drop_down',
            'file': 'attach_file',
            'comment': 'chat_bubble',
            'signaturepad': 'draw'
        };
        return iconMap[fieldType] || 'help';
    }

    getFieldStatusClass(field: ValidationResult): string {
        if (field.valid) {
            return field.isRequired ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800';
        } else {
            return field.isRequired ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800';
        }
    }

    isLicenseOfficer(): boolean {
        // Check if current user is a license officer
        const userAccount = JSON.parse(localStorage.getItem('userAccount')|| '{}');
        return userAccount.sysUserGroup.name.includes('licensing_officer') && !userAccount.sysUserGroup.name.includes('senior');
    }

    isSeniorLicenseOfficer(): boolean {
        // Check if current user is a senior license officer
        const userAccount = JSON.parse(localStorage.getItem('userAccount')|| '{}');
        return userAccount.sysUserGroup.name.includes('senior_licensing_officer') || userAccount.sysUserGroup.name.includes('senior licensing officer');
    }

    handleReferBack(): void {
        this.loadingRevision = true;
        this.onReferBack.emit();
    }
}
