import {Component, EventEmitter, Input, OnInit, Output, Inject} from "@angular/core";
import {CommonModule} from "@angular/common";
import {FormsModule} from "@angular/forms";
import {MatButton} from "@angular/material/button";
import {MatIconModule} from "@angular/material/icon";
import {MatTabsModule} from "@angular/material/tabs";
import {CoreLicenseApplicationService} from "../../../shared/services/core-license-application.service";
import {LicenseApplicationManager} from "../../../shared/managers/core-license-application.manager";
import {MatChipRow} from "@angular/material/chips";
import {MatProgressSpinner} from "@angular/material/progress-spinner";
import {ApiService} from "../../../shared/services/api.service";
import {NotificationService} from "../../../shared/services/notification.service";
import {CoreApplicationStatus} from "../../../shared/models/core-application-status";
import {MatDialog, MatDialogRef, MAT_DIALOG_DATA} from "@angular/material/dialog";
import {MatDialogModule} from "@angular/material/dialog";
import {MatFormFieldModule} from "@angular/material/form-field";
import {MatInputModule} from "@angular/material/input";
import {MatIcon} from "@angular/material/icon";

interface ValidationResult {
    icon: string;
    message: string;
    valid: boolean;
    value: string;
}

interface ValidationSummary {
    valid: number;
    invalid: number;
    percentage: number;
}

@Component({
    selector: 'app-approve-assessment',
    standalone: true,
    imports: [CommonModule, FormsModule, MatButton, MatIconModule, MatTabsModule,  MatProgressSpinner, MatDialogModule, MatFormFieldModule, MatInputModule],
    template: `
        <div class="w-full min-h-full bg-slate-50">
            <!-- Referral Status Alert -->
            <div *ngIf="referralInfo?.hasActiveReferral && !referralInfo?.isReferredToCurrentUser"
                 class="mx-6 mt-6 p-4 bg-orange-100 border-l-4 border-orange-500 rounded">
                <div class="flex items-center">
                    <mat-icon class="text-orange-500 mr-2">warning</mat-icon>
                    <div>
                        <h4 class="text-orange-800 font-medium">Application Currently Referred</h4>
                        <p class="text-orange-700 text-sm">
                            This application has been referred back and is awaiting attention from another user.
                            You cannot take action until they handle the referral.
                        </p>
                    </div>
                </div>
            </div>

            <!-- Referral for Current User -->
            <div *ngIf="referralInfo?.isReferredToCurrentUser"
                 class="mx-6 mt-6 p-4 bg-blue-100 border-l-4 border-blue-500 rounded">
                <div class="flex items-center">
                    <mat-icon class="text-blue-500 mr-2">notification_important</mat-icon>
                    <div>
                        <h4 class="text-blue-800 font-medium">Application Referred to You</h4>
                        <p class="text-blue-700 text-sm mb-2">
                            This application has been referred back to you for clarification.
                        </p>
                        <div class="bg-blue-50 p-2 rounded text-sm">
                            <strong>Reason:</strong> {{ referralInfo?.referralReason }}
                        </div>
                        <div class="text-xs text-blue-600 mt-1">
                            Referred on {{ referralInfo?.referralDate | date:'MMM d, y - h:mm a' }}
                        </div>
                    </div>
                </div>
            </div>

            <!-- Comments Section -->
            <div class="p-6 bg-slate-50">
                <div class="mb-6">

                </div>
            </div>

            <div class="flex flex-col gap-2  p-6 justify-center">
                <button
                        mat-stroked-button
                        (click)="referBack()"
                        [disabled]="isLoading || isReferringBack || shouldDisableActions()"
                        class="bg-sky-600 !hover:bg-sky-700 disabled:bg-sky-400 text-white cursor-pointer px-6 py-3 rounded-sm font-medium transition-colors duration-200 flex items-center gap-2"
                >
            <span class="flex items-center gap-1">
                <mat-spinner *ngIf="isReferringBack" diameter="20"></mat-spinner>
                <mat-icon *ngIf="!isReferringBack">arrow_back</mat-icon>
                <span *ngIf="!isReferringBack">Refer back</span>
                <span *ngIf="isReferringBack">Referring...</span>
            </span>
                </button>
                <button
                        mat-stroked-button
                        (click)="approveForAssessment()"
                        [disabled]="isLoading || isReferringBack || shouldDisableActions()"
                        class="bg-sky-600 !hover:bg-sky-700 disabled:bg-sky-400 text-white cursor-pointer px-6 py-3 rounded-sm font-medium transition-colors duration-200 flex items-center gap-2"
                >
            <span class="flex items-center gap-1">
                  <mat-spinner *ngIf="isLoading" diameter="20"></mat-spinner>
                <mat-icon *ngIf="!isLoading">check</mat-icon>
                <span *ngIf="!isLoading">Approve for Field Assessment</span>
                <span *ngIf="isLoading">Approving...</span>
            </span>
                </button>

            </div>

        </div>
    `,
    styleUrls: []
})
export class ApproveAssessmentComponent implements OnInit {
    @Input() applicationData: any = null;
    @Output() onProceed = new EventEmitter<void>();
    @Output() onReferBack = new EventEmitter<void>();
    @Output() onContinueAnyway = new EventEmitter<void>();

    private la: LicenseApplicationManager

    constructor(
        private laService: CoreLicenseApplicationService,
        private apiService: ApiService,
        private dialog: MatDialog,
        private notificationService: NotificationService
    ) {

    }

    isLoading = false;
    isReferringBack = false;
    applicationReviewData: any = null;
    referralInfo: any = null;

    async ngOnInit(): Promise<void> {
        await this.initializeData();
        await this.loadReferralInfo();
    }

    approveForAssessment(): void {
        if (this.shouldDisableActions() || this.isLoading || this.isReferringBack) {
            return;
        }

        this.isLoading = true;

        // Use the new approve field assessment endpoint
        this.apiService.post(`/workflow/approve-field-assessment/${this.applicationData.id}`, {})
            .then((response) => {
                this.isLoading = false;

                // Show success notification
                this.notificationService.success(
                    'Success',
                    'Field assessment has been approved successfully! Application has been forwarded to the next stage.'
                );

                // Close side panel and refresh parent
                // this.onProceed.emit();
            }).catch(err => {
            this.isLoading = false;
            console.error('Error approving field assessment:', err);

            // Show error notification
            this.notificationService.error(
                'Error',
                'Failed to approve field assessment. Please try again.'
            );
        });
    }

    closeReviewMode(): void {
        this.applicationReviewData = null;
    }

    proceedToWorkflowActions(): void {
        this.onProceed.emit();
    }

    referBack(): void {
        if (this.shouldDisableActions() || this.isReferringBack || this.isLoading) {
            return;
        }

        // Open Angular Material dialog for referral reason
        const dialogRef = this.dialog.open(ReferralReasonDialogComponent, {
            width: '500px',
            data: {title: 'Refer Back Application'}
        });
        dialogRef.afterClosed().subscribe(result => {
            if (result && result.reason && result.reason.trim()) {
                this.isReferringBack = true;
                this.apiService.post(`/workflow/refer-back/${this.applicationData.id}`, {
                    comment: result.reason.trim(),
                    action: "to_license_officer"
                }).then(() => {
                    this.isReferringBack = false;
                    // Show success notification
                    this.notificationService.success(
                        'Success',
                        'Application has been referred back successfully!'
                    );

                    this.onReferBack.emit();
                }).catch(err => {
                    this.isReferringBack = false;
                    console.error('Error referring back application:', err);

                    // Show error notification
                    this.notificationService.error(
                        'Error',
                        'Failed to refer back application. Please try again.'
                    );
                });
            }
        });
    }

    shouldDisableActions(): boolean {
        return this.referralInfo?.hasActiveReferral && !this.referralInfo?.isReferredToCurrentUser;
    }

    private async loadReferralInfo(): Promise<void> {
        if (!this.applicationData?.id) return;

        try {
            this.referralInfo = await this.apiService.get(`/workflow/referral-info/${this.applicationData.id}`);
            console.log('Referral info loaded:', this.referralInfo);
        } catch (error) {
            console.error('Error loading referral info:', error);
            this.referralInfo = null;
        }
    }

    private async initializeData() {
        // const res = await this.apiService.api<any[]>("GET", "/application-statuses?page=0&limit=50")
        // console.log("statuses", res)
    }
}

// Referral Reason Dialog Component
@Component({
    selector: 'app-referral-reason-dialog',
    standalone: true,
    imports: [CommonModule, FormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatButton, MatIcon],
    template: `
        <div class="referral-dialog">
            <h2 mat-dialog-title>{{ data.title }}</h2>

            <mat-dialog-content class="dialog-content">
                <p class="mb-4 text-gray-600">Please provide a reason for referring this application back. This will
                    help the recipient understand what needs to be clarified or corrected.</p>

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
                    <mat-label>Referral Reason</mat-label>
                    <textarea
                            matInput
                            [(ngModel)]="referralReason"
                            placeholder="Explain what needs clarification or correction..."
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
                        (click)="onSubmit()"
                        [disabled]="!referralReason?.trim()">
                    <mat-icon>arrow_back</mat-icon>
                    Refer Back
                </button>
            </mat-dialog-actions>
        </div>
    `,
    styles: [`
      .referral-dialog {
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
export class ReferralReasonDialogComponent {
    referralReason: string = '';

    quickReasons = [
        'Incomplete documentation - please provide missing documents',
        'Technical specifications need clarification',
        'Payment information requires verification',
        'Application details are insufficient',
        'Field assessment data needs review',
        'Additional information required from applicant'
    ];

    constructor(
        public dialogRef: MatDialogRef<ReferralReasonDialogComponent>,
        @Inject(MAT_DIALOG_DATA) public data: any
    ) {
    }

    selectQuickReason(reason: string): void {
        this.referralReason = reason;
    }

    onCancel(): void {
        this.dialogRef.close();
    }

    onSubmit(): void {
        if (this.referralReason?.trim()) {
            this.dialogRef.close({reason: this.referralReason.trim()});
        }
    }
}
