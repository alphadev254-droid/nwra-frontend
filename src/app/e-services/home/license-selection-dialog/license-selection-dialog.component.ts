
import {Component, Inject, OnInit} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import {COMMON_MODULES} from '../../../custom-material/custom-material.module';
import {CoreLicenseApplicationService} from '../../../shared/services/core-license-application.service';
import {CoreLicenseService} from '../../../shared/services/core-license.service';
import {AuthService} from '../../../shared/services/auth.service';
import {NotificationService} from '../../../shared/services/notification.service';
import {CoreLicense} from '../../../shared/schema/core-license';

@Component({
    selector: 'app-license-selection-dialog',
    standalone: true,
    imports: [
        ...COMMON_MODULES
    ],
    template: `
        <div class="license-selection-dialog">
            <h2 mat-dialog-title>Select License to {{ getActionLabel() }}</h2>

            <mat-dialog-content>
                <div class="dialog-content">
                    <p class="instruction-text">
                        Select an existing license to auto-fill the {{ getActionLabel().toLowerCase() }} form, or proceed without selection to fill
                        the form manually.
                    </p>

                    <div *ngIf="loading" class="loading-container">
                        <mat-spinner diameter="40"></mat-spinner>
                        <p>{{ loadingMessage }}</p>
                    </div>

                    <div *ngIf="!loading && userLicenses.length === 0" class="no-licenses">
                        <mat-icon>info</mat-icon>
                        <p>No existing licenses found for this license type.</p>
                        <p>You can proceed to fill the {{ getActionLabel().toLowerCase() }} form manually.</p>
                    </div>

                    <div *ngIf="!loading && userLicenses.length > 0" class="licenses-list">
                        <h3>Your Existing Licenses:</h3>

                        <mat-radio-group [(ngModel)]="selectedLicense">
                            <div class="license-card" *ngFor="let license of userLicenses">
                                <mat-radio-button [value]="license" class="license-radio">
                                    <div class="license-info">
                                        <div class="license-header">
<!--                                            <strong>{{ getLicenseTypeName(license) }}</strong>-->
                                            <span class="license-status"
                                                  [ngClass]="getLicenseStatusClass(license)">
                                                {{ getLicenseStatus(license) }}
                                            </span>
                                        </div>
                                        <div class="license-details">
                                            <p><strong>License Number:</strong> {{ license.licenseNumber }}</p>
                                            <p><strong>Date Issued:</strong> {{ license.dateIssued | date:'mediumDate' }}</p>
                                            <p><strong>Expiry Date:</strong> {{ license.expirationDate | date:'mediumDate' }}</p>
                                            <p *ngIf="isTransfer()"><strong>License ID:</strong> {{ license.id }}</p>
                                        </div>
                                    </div>
                                </mat-radio-button>
                            </div>
                        </mat-radio-group>
                    </div>
                </div>
            </mat-dialog-content>

            <mat-dialog-actions align="end">
                <button mat-button (click)="proceedWithoutSelection()">
                    Fill Form Manually
                </button>
                <button mat-raised-button color="primary"
                        [disabled]="!selectedLicense || autofilling"
                        (click)="proceedWithSelection()">
                    <mat-spinner *ngIf="autofilling" diameter="16" class="inline-spinner"></mat-spinner>
                    <span *ngIf="!autofilling">Auto-fill from Selected License</span>
                    <span *ngIf="autofilling">Auto-filling...</span>
                </button>
                <button mat-button (click)="cancel()">
                    Cancel
                </button>
            </mat-dialog-actions>
        </div>
    `,
    styles: [`
      .license-selection-dialog {
        width: 600px;
        max-width: 90vw;
      }

      .dialog-content {
        min-height: 200px;
        max-height: 500px;
        overflow-y: auto;
      }

      .instruction-text {
        margin-bottom: 20px;
        color: #666;
        font-style: italic;
      }

      .loading-container {
        display: flex;
        flex-direction: column;
        align-items: center;
        padding: 40px 20px;
      }

      .loading-container mat-spinner {
        margin-bottom: 16px;
      }

      .no-licenses {
        text-align: center;
        padding: 40px 20px;
        color: #666;
      }

      .no-licenses mat-icon {
        font-size: 48px;
        height: 48px;
        width: 48px;
        margin-bottom: 16px;
        color: #999;
      }

      .licenses-list h3 {
        margin-top: 0;
        margin-bottom: 16px;
        color: #333;
      }

      .license-card {
        border: 1px solid #e0e0e0;
        border-radius: 8px;
        margin-bottom: 12px;
        padding: 16px;
        transition: all 0.2s ease;
      }

      .license-card:hover {
        border-color: #2196f3;
        box-shadow: 0 2px 8px rgba(33, 150, 243, 0.1);
      }

      .license-radio {
        width: 100%;
      }

      .license-info {
        margin-left: 32px;
        width: 100%;
      }

      .license-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 8px;
      }

      .license-status {
        padding: 4px 8px;
        border-radius: 4px;
        font-size: 12px;
        font-weight: 500;
        text-transform: uppercase;
      }

      .status-approved {
        background-color: #e8f5e8;
        color: #2e7d2e;
      }

      .status-submitted {
        background-color: #fff3cd;
        color: #856404;
      }

      .status-pending {
        background-color: #e3f2fd;
        color: #1565c0;
      }

      .status-rejected {
        background-color: #ffebee;
        color: #c62828;
      }

      .license-details p {
        margin: 4px 0;
        font-size: 14px;
        color: #666;
      }

      mat-dialog-actions {
        padding: 16px 24px;
        margin: 0;
      }

      mat-dialog-actions button {
        margin-left: 8px;
      }

      .inline-spinner {
        margin-right: 8px;
      }
    `]
})
export class LicenseSelectionDialogComponent implements OnInit {
    userLicenses: CoreLicense[] = [];
    selectedLicense: CoreLicense | null = null;
    loading = true;
    autofilling = false;
    loadingMessage = 'Loading your licenses...';

    constructor(
        public dialogRef: MatDialogRef<LicenseSelectionDialogComponent>,
        @Inject(MAT_DIALOG_DATA) public data: { licenseType: any, action?: string },
        private licenseApplicationService: CoreLicenseApplicationService,
        private coreLicenseService: CoreLicenseService,
        private authService: AuthService,
        private notificationService: NotificationService
    ) {
    }

    async ngOnInit() {
        await this.loadUserLicenses();
    }

    async loadUserLicenses() {
        try {
            this.loading = true;
            this.loadingMessage = 'Authenticating user...';

            // Get current user
            const currentUser = this.authService.getCurrentUser();
            if (!currentUser) {
                throw new Error('User not authenticated');
            }

            this.loadingMessage = 'Fetching your licenses...';
            // Fetch user's issued licenses using CoreLicenseService with license type filtering
            // For transfers, exclude licenses that already have pending transfer applications
            const allLicenses = await this.coreLicenseService.getLicenses({
                licenseTypeId: this.data.licenseType.id,
                excludeWithPendingTransfer: this.isTransfer()
            });

            console.log('📄 All licenses fetched:', allLicenses.length);
            this.loadingMessage = 'Processing licenses...';

            // Backend already filters by license type, just filter out expired licenses for renew/vary
            this.userLicenses = allLicenses.filter((license) => {
                // Check if the license is not expired
                const today = new Date();
                const expiryDate = new Date(license.expirationDate);
                const isExpired = expiryDate < today;

                // Only show non-expired licenses for renew and vary
                // For transfer, show all licenses (including expired ones)
                if (!this.isTransfer() && isExpired) {
                    return false;
                }

                return true;
            });

            console.log('✅ Backend filtered licenses for', this.data.licenseType.name, ':', this.userLicenses.length, 'found');

        } catch (error) {
            console.error('Error loading user licenses:', error);
            this.notificationService.error('Error', 'Failed to load your existing licenses');
            this.userLicenses = [];
        } finally {
            this.loading = false;
        }
    }

    getActionLabel(): string {
        const action = this.data.action;
        switch (action) {
            case 'renew':
                return 'Renew';
            case 'vary':
                return 'Vary';
            case 'transfer':
                return 'Transfer';
            default:
                return 'Process';
        }
    }

    isTransfer(): boolean {
        return this.data.action === 'transfer';
    }

    getLicenseTypeName(license: any): string {
        return license.coreLicenseApplication?.applicationType || 'Unknown License Type';
    }

    getLicenseStatus(license: CoreLicense): string {
        const today = new Date();
        const expiryDate = new Date(license.expirationDate);

        if (expiryDate < today) {
            return 'EXPIRED';
        } else if (expiryDate.getTime() - today.getTime() < 30 * 24 * 60 * 60 * 1000) { // 30 days
            return 'EXPIRING SOON';
        } else {
            return 'ACTIVE';
        }
    }

    getLicenseStatusClass(license: CoreLicense): string {
        const status = this.getLicenseStatus(license);
        switch (status) {
            case 'ACTIVE':
                return 'status-approved';
            case 'EXPIRING SOON':
                return 'status-pending';
            case 'EXPIRED':
                return 'status-rejected';
            default:
                return 'status-submitted';
        }
    }

    async proceedWithSelection() {
        if (!this.selectedLicense) {
            this.notificationService.warn('Warning', 'Please select a license first');
            return;
        }

        this.autofilling = true;
        try {
            let applicationData = null;

            if (this.isTransfer()) {
                // For transfer, just pass the license data with license number
                this.dialogRef.close({
                    action: 'proceed_with_selection',
                    selectedLicense: this.selectedLicense,
                    licenseNumber: this.selectedLicense.licenseNumber,
                    applicationData: null // Transfer doesn't need application data
                });
            } else {
                // For renew and vary, fetch the application data using license_application_id
                if (this.selectedLicense.coreLicenseApplication?.id) {
                    try {
                        console.log('🔄 Fetching application data for autofill...');
                        applicationData = await this.licenseApplicationService.getApplicationById(
                            this.selectedLicense.coreLicenseApplication.id
                        );
                        console.log('✅ Application data fetched successfully');
                    } catch (error) {
                        console.error('❌ Error fetching application data:', error);
                        this.notificationService.warn('Warning', 'Could not load application data, proceeding with manual form');
                    }
                } else {
                    console.warn('⚠️ No application ID found for selected license');
                }

                this.dialogRef.close({
                    action: 'proceed_with_selection',
                    selectedLicense: this.selectedLicense,
                    licenseNumber: this.selectedLicense.licenseNumber,
                    applicationData: applicationData
                });
            }
        } catch (error) {
            console.error('Error in proceedWithSelection:', error);
            this.notificationService.error('Error', 'Failed to process selected license');
        } finally {
            this.autofilling = false;
        }
    }

    proceedWithoutSelection() {
        this.dialogRef.close({
            action: 'proceed_without_selection',
            selectedLicense: null
        });
    }

    cancel() {
        this.dialogRef.close(null);
    }
}
