import {Component, Inject, OnInit, ViewChild} from '@angular/core';
import {CommonModule} from '@angular/common';
import {MAT_DIALOG_DATA, MatDialogModule, MatDialogRef} from '@angular/material/dialog';
import {MatButtonModule} from '@angular/material/button';
import {MatIconModule} from '@angular/material/icon';
import {DomSanitizer, SafeResourceUrl} from '@angular/platform-browser';
// import {LicenseWrapperComponent} from '../../ui/license/license-wrapper.component';
// import {InvoiceWrapperComponent} from '../../ui/invoice/invoice-wrapper.component';
import {ApiService} from '../../../shared/services/api.service';
import {AuthService} from '../../../shared/services/auth.service';
import {SysUserAccount} from '../../../shared/schema/sys-user-account';
import {LicenseWrapperComponent} from '../../../components/ui/license/license-wrapper.component';
import {InvoiceWrapperComponent} from '../../../components/ui/invoice/invoice-wrapper.component';
import {EasementCertificateComponent} from '../../../components/ui/license/easement-certificate.component';
import {application} from 'express';

@Component({
    selector: 'app-invoice-preview-dialog',
    standalone: true,
    imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule, LicenseWrapperComponent, InvoiceWrapperComponent, EasementCertificateComponent],
    template: `
        <div class="invoice-preview-dialog">
            <h2 mat-dialog-title>{{ isLicenseInvoice ? 'License Preview' : 'Invoice Preview' }}</h2>

            <mat-dialog-content class="dialog-content">
                <!-- License permit preview for approved applications -->
                <div *ngIf="isLicenseInvoice" class="license-preview">
                    <div *ngIf="loading" class="loading">
                        <mat-icon class="loading-icon">hourglass_empty</mat-icon>
                        <h3>Loading License Data...</h3>
                        <p>Please wait while we fetch your permit information.</p>
                    </div>

                    <div *ngIf="error && !loading" class="error-state">
                        <mat-icon class="error-icon">{{ getErrorIcon() }}</mat-icon>
                        <h3>{{ getErrorTitle() }}</h3>
                        <p>{{ error }}</p>

                        <!-- For applicants - show payment button if payment required -->
                        <div *ngIf="showPaymentRequired && !isLicenseManager" class="payment-actions">
                            <button mat-raised-button color="primary" (click)="goToPayment()">
                                <mat-icon>payment</mat-icon>
                                Make Payment
                            </button>
                        </div>

                        <!-- For license managers - show license management info -->
                        <div *ngIf="isLicenseManager" class="license-manager-info">
                            <mat-icon class="info-icon">info</mat-icon>
                            <!-- If payment required (not paid yet) -->
                            <div *ngIf="showPaymentRequired">
                                <p>This license has not been paid for yet.</p>
                                <ul>
                                    <li>Payment Status: <strong>Payment Required</strong></li>
                                    <li>License ID: {{ data.license?.id || 'N/A' }}</li>
                                    <li>Application ID: {{ data.application?.id || 'N/A' }}</li>
                                </ul>
                                <p class="note">The applicant must make payment before this license becomes available
                                    for download.</p>
                            </div>

                            <!-- If verification required (paid but not verified) -->
                            <div *ngIf="!showPaymentRequired">
                                <p>This license payment requires verification.</p>
                                <ul>
                                    <li>Payment Status: <strong>Verification Required</strong></li>
                                    <li>License ID: {{ data.license?.id || 'N/A' }}</li>
                                    <li>Application ID: {{ data.application?.id || 'N/A' }}</li>
                                </ul>
                                <p class="note">Contact the accountant to verify the license fee payment before this
                                    license becomes downloadable.</p>
                            </div>
                        </div>

                        <!-- For applicants - show appropriate waiting message -->
                        <div *ngIf="!isLicenseManager && !showPaymentRequired" class="verification-waiting">
                            <mat-icon class="info-icon">schedule</mat-icon>
                            <h4>Payment Verification in Progress</h4>
                            <p>Your payment has been received and is currently being verified by our accounting
                                team.</p>
                            <p class="note">You will be notified once verification is complete and your license becomes
                                available for download.</p>
                        </div>

                        <!-- For other users - show hint message only if no specific conditions met -->
                        <p *ngIf="showPaymentRequired && !isLicenseManager" class="hint">{{ getHintMessage() }}</p>
                    </div>

                    <!-- Easement Certificate -->
                    <app-easement-certificate *ngIf="isEasementLicense() && permitData && !loading && !error" 
                                            [easementData]="permitData" 
                                            [showBtn]="false" 
                                            #easementCertificateRef></app-easement-certificate>
                    
                    <!-- Regular License -->
                    <app-license-wrapper [cA]="data.application" *ngIf="!isEasementLicense() && permitData && !loading && !error" [permitDataInput]="permitData"
                                         #licenseWrapperRef></app-license-wrapper>
                </div>

                <!-- Invoice template preview for application invoices -->
                <div *ngIf="!isLicenseInvoice" class="invoice-preview">
                    <div *ngIf="loading" class="loading">
                        <mat-icon class="loading-icon">hourglass_empty</mat-icon>
                        <h3>Loading Invoice Data...</h3>
                        <p>Please wait while we prepare your invoice.</p>
                    </div>

                    <div *ngIf="error && !loading" class="error-state">
                        <mat-icon class="error-icon">receipt</mat-icon>
                        <h3>Invoice Not Available</h3>
                        <p>{{ error }}</p>
                        <p class="hint">Please contact support if you believe this is an error.</p>
                    </div>

                    <app-invoice-wrapper *ngIf="invoiceData && !loading && !error" [invoiceDataInput]="invoiceData"
                                         #invoiceWrapperRef></app-invoice-wrapper>
                </div>
            </mat-dialog-content>

            <mat-dialog-actions align="end">
                <button mat-button (click)="onClose()">Close</button>
                <button mat-raised-button color="primary" (click)="onDownload()"
                        [disabled]="loading || !(isLicenseInvoice ? permitData : invoiceData)">
                    <mat-icon>download</mat-icon>
                    Download {{ isLicenseInvoice ? 'License' : 'Invoice' }}
                </button>
            </mat-dialog-actions>
        </div>
    `,
    styles: [`
      .invoice-preview-dialog {
        min-width: 800px;
        max-width: 90vw;
      }

      .dialog-content {
        padding: 0 !important;
        margin: 0;
      }

      .invoice-preview, .license-preview {
        width: 100%;
        //min-height: 600px;
        border: 1px solid #e0e0e0;
        border-radius: 4px;
        overflow: hidden;
      }

      .license-preview {
        background: #fff;
      }

      iframe {
        border: none;
        background: #f5f5f5;
      }

      .loading, .error-state {
        text-align: center;
        padding: 50px;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 16px;
      }

      .loading-icon, .error-icon {
        font-size: 48px;
        width: 48px;
        height: 48px;
        color: #666;
      }

      .error-icon {
        color: #f44336;
      }

      .error-state h3 {
        margin: 0;
        color: #f44336;
      }

      .error-state p {
        margin: 8px 0;
        color: #666;
      }

      .error-state .hint {
        font-style: italic;
        color: #999;
        font-size: 14px;
      }

      .payment-actions {
        margin: 16px 0;
      }

      .payment-actions button {
        margin: 0 8px;
      }

      .license-manager-info {
        background: #f3f4f6;
        border: 1px solid #d1d5db;
        border-radius: 8px;
        padding: 20px;
        margin: 16px 0;
        text-align: left;
      }

      .license-manager-info .info-icon {
        color: #3b82f6;
        font-size: 24px;
        width: 24px;
        height: 24px;
        margin-bottom: 8px;
      }

      .license-manager-info h4 {
        margin: 8px 0 12px 0;
        color: #1f2937;
        font-size: 18px;
      }

      .license-manager-info p {
        margin: 8px 0;
        color: #4b5563;
        line-height: 1.5;
      }

      .license-manager-info ul {
        margin: 12px 0;
        padding-left: 20px;
        color: #4b5563;
      }

      .license-manager-info li {
        margin: 6px 0;
      }

      .license-manager-info .note {
        font-style: italic;
        background: #fef3c7;
        border: 1px solid #f59e0b;
        border-radius: 4px;
        padding: 8px 12px;
        margin-top: 12px;
        color: #92400e;
        font-size: 14px;
      }

      .verification-waiting {
        background: #eff6ff;
        border: 1px solid #3b82f6;
        border-radius: 8px;
        padding: 20px;
        margin: 16px 0;
        text-align: left;
      }

      .verification-waiting .info-icon {
        color: #3b82f6;
        font-size: 24px;
        width: 24px;
        height: 24px;
        margin-bottom: 8px;
      }

      .verification-waiting h4 {
        margin: 8px 0 12px 0;
        color: #1e40af;
        font-size: 18px;
      }

      .verification-waiting p {
        margin: 8px 0;
        color: #1e40af;
        line-height: 1.5;
      }

      .verification-waiting .note {
        font-style: italic;
        background: #dbeafe;
        border: 1px solid #3b82f6;
        border-radius: 4px;
        padding: 8px 12px;
        margin-top: 12px;
        color: #1e40af;
        font-size: 14px;
      }

      mat-dialog-actions {
        padding: 16px 24px !important;
      }

      mat-dialog-actions button {
        margin-left: 8px;
      }
    `]
})
export class InvoicePreviewDialogComponent implements OnInit {
    @ViewChild('licenseWrapperRef') licenseWrapperRef!: LicenseWrapperComponent;
    @ViewChild('invoiceWrapperRef') invoiceWrapperRef!: InvoiceWrapperComponent;
    @ViewChild('easementCertificateRef') easementCertificateRef!: EasementCertificateComponent;

    safeInvoiceUrl: SafeResourceUrl;
    isLicenseInvoice: boolean = false;
    permitData: any = null;
    invoiceData: any = null;
    loading: boolean = false;
    error: string = '';
    showPaymentRequired: boolean = false;

    currentUser: SysUserAccount;
    currentUserRole: string = '';
    isLicenseManager: boolean = false;

    constructor(
        public dialogRef: MatDialogRef<InvoicePreviewDialogComponent>,
        @Inject(MAT_DIALOG_DATA) public data: {
            application: any,
            invoiceUrl: string,
            invoiceType?: string,
            license?: any,
            benefittedLandDescription?: string,
            burdenedLandDescription?: string,
            permitConditions?: string,
        },
        private sanitizer: DomSanitizer,
        private apiService: ApiService,
        private authService: AuthService
    ) {
        this.safeInvoiceUrl = this.sanitizer.bypassSecurityTrustResourceUrl(data.invoiceUrl || '');
        this.isLicenseInvoice = data.invoiceType === 'license';

        // Get current user role
        this.currentUser = this.authService.getCurrentUser();
        this.currentUserRole = this.currentUser?.sysUserGroup?.name?.toLowerCase() || '';
        // Check if user has management/administrative role
        this.isLicenseManager = ['licensing_manager', 'license_manager', 'licensing manager',
                                  'admin', 'drs', 'ceo', 'senior_licensing_officer',
                                  'senior licensing officer', 'senior_license_officer','licensing_officer','license officer','accountant'].includes(this.currentUserRole);
    }

    async ngOnInit() {
        if (this.isLicenseInvoice) {
            await this.loadPermitData();
        } else {
            await this.loadInvoiceData();
        }
    }

    async loadPermitData() {
        try {
            this.loading = true;
            this.error = '';

            let response;

            // Check if we have a license ID, use license-data endpoint instead of permit-data
            if (this.data.license && this.data.license.id) {
                response = await this.apiService.get<any>(`/workflow/license-data/${this.data.license.id}`);
                // console.log("response",response)
                // Check if payment is required or verification is pending
                if (response.paymentRequired || response.verificationPending) {
                    this.error = response.message || 'Access to license is restricted';
                    this.showPaymentRequired = response.paymentRequired;
                    return;
                }
            }

            // Merge assessment data from the license passed in (from licenses page)
            // This preserves the coreLicenseApplication.coreLicenseAssessment data
            console.log('=== DIALOG PERMIT DATA MERGE ===');
            console.log('Data passed to dialog:', this.data);
            console.log('License from dialog data:', this.data.license);
            console.log('Assessment in license:', this.data.license?.coreLicenseApplication?.coreLicenseAssessment);
            console.log('Response from backend:', response);

            // Check if this is an easement license and merge easement-specific data
            if (this.isEasementLicense()) {
                this.permitData = {
                    ...response,
                    license: this.data.license,
                    coreLicenseApplication: this.data.license?.coreLicenseApplication || response.coreLicenseApplication,
                    // Add easement-specific fields
                    benefittedLandDescription: this.data.benefittedLandDescription || response.benefittedLandDescription,
                    burdenedLandDescription: this.data.burdenedLandDescription || response.burdenedLandDescription,
                    permitConditions: this.data.permitConditions || response.permitConditions,
                    natureOfBurden: response.natureOfBurden
                };
            } else {
                this.permitData = {
                    ...response,
                    license: this.data.license,
                    coreLicenseApplication: this.data.license?.coreLicenseApplication || response.coreLicenseApplication
                };
            }

            console.log('Final permitData:', this.permitData);
            console.log('Assessment in final permitData:', this.permitData?.coreLicenseApplication?.coreLicenseAssessment);
            console.log('Assessment in permitData.license:', this.permitData?.license?.coreLicenseApplication?.coreLicenseAssessment);
        } catch (error: any) {
            console.error('Error loading permit data:', error);
            if (error.status === 404) {
                this.error = 'License permit has not been generated yet.';
            } else {
                this.error = 'Failed to load permit data. Please try again.';
            }
        } finally {
            this.loading = false;
        }
    }

    async loadInvoiceData() {
        try {
            this.loading = true;
            this.error = '';

            // Load invoice data from backend
            this.invoiceData = await this.apiService.get(`/workflow/invoice-data/${this.data.application.id}?type=LICENSE_FEE`);

        } catch (error: any) {
            console.error('Error loading invoice data:', error);
            if (error.status === 404) {
                this.error = 'Invoice has not been generated yet.';
            } else {
                this.error = 'Failed to load invoice data. Please try again.';
            }
        } finally {
            this.loading = false;
        }
    }

    onClose(): void {
        this.dialogRef.close();
    }

    goToPayment(): void {
        // Close the dialog and signal that the user wants to make a payment
        this.dialogRef.close({action: 'payment', application: this.data.application});
    }

    getErrorIcon(): string {
        return this.showPaymentRequired ? 'payment' : 'hourglass_empty';
    }

    getErrorTitle(): string {
        return this.showPaymentRequired ? 'Payment Required' : 'Verification Required';
    }

    getHintMessage(): string {
        if (this.error.includes('Awaiting accountant verification')) {
            return 'Your payment has been received and is being verified by our accountant. License access will be granted once verification is complete.';
        }
        return 'Your license will be available once payment is verified and the permit is issued.';
    }

    isEasementLicense(): boolean {
        const licenseType = this.data.license?.coreLicenseApplication?.coreLicenseType?.name ||
                           this.data.application?.coreLicenseType?.name || '';
        return licenseType.toLowerCase().includes('easement');
    }

    async onDownload(): Promise<void> {
        if (this.isLicenseInvoice && this.isEasementLicense() && this.easementCertificateRef) {
            // Call the generatePDF method from the easement certificate component
            await this.easementCertificateRef.generatePDF();
        } else if (this.isLicenseInvoice && this.licenseWrapperRef && this.licenseWrapperRef.licenseComponent) {
            // Call the generatePDF method from the license component
            await this.licenseWrapperRef.licenseComponent.generatePDF();
        } else if (!this.isLicenseInvoice && this.invoiceWrapperRef && this.invoiceWrapperRef.invoiceComponent) {
            // Call the generatePDF method from the invoice component
            if (typeof this.invoiceWrapperRef.invoiceComponent.generatePDF === 'function') {
                this.invoiceWrapperRef.invoiceComponent.generatePDF();
            } else {
                // Fallback to original behavior for invoice
                this.dialogRef.close('download');
            }
        } else {
            // Fallback to original behavior
            this.dialogRef.close('download');
        }
    }
}
