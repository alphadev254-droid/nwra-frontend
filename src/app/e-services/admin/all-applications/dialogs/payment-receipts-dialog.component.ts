import {Component, Inject, OnInit} from '@angular/core';
import {CommonModule} from '@angular/common';
import {MAT_DIALOG_DATA, MatDialogModule, MatDialogRef} from '@angular/material/dialog';
import {MatButtonModule} from '@angular/material/button';
import {MatIconModule} from '@angular/material/icon';
import {MatProgressSpinnerModule} from '@angular/material/progress-spinner';
import {NotificationService} from '../../../../shared/services/notification.service';
import {environment} from '../../../../../environments/environment';
import {ApiService} from "../../../../shared/services/api.service";

@Component({
    selector: 'app-payment-receipts-dialog',
    standalone: true,
    imports: [
        CommonModule,
        MatDialogModule,
        MatButtonModule,
        MatIconModule,
        MatProgressSpinnerModule
    ],
    template: `
        <div class="payment-receipts-dialog">
            <h2 mat-dialog-title>{{ getDialogTitle() }} - {{ data.application.applicantName }}</h2>

            <mat-dialog-content class="dialog-content">
                <div class="payment-info">
                    <div class="info-row">
                        <span class="label">Application ID:</span>
                        <span class="value">{{ data.application.id }}</span>
                    </div>
                    <div class="info-row">
                        <span class="label">License Type:</span>
                        <span class="value">{{ data.application.licenseType }}</span>
                    </div>
                    <div class="info-row">
                        <span class="label">{{ isLicenseFeePayment() ? 'License Fee' : 'Application Fee' }}:</span>
                        <span class="value">{{ getPaymentAmount() !== null ? formatCurrency(getPaymentAmount()) : 'Fetching...' }}</span>
                    </div>
                    <div class="info-row" *ngIf="isLicenseFeePayment()">
                        <span class="label">Payment Type:</span>
                        <span class="value">License Fee Verification</span>
                    </div>
                </div>

                <div class="receipts-section">
                    <h4>Uploaded Payment Receipts</h4>

                    <div *ngIf="loadingReceipts" class="loading-receipts">
                        <mat-spinner diameter="30"></mat-spinner>
                        <p>Loading payment receipts...</p>
                    </div>

                    <div *ngIf="!loadingReceipts && paymentReceipts.length > 0" class="receipts-list">
                        <div *ngFor="let receipt of paymentReceipts" class="receipt-item">
                            <div class="receipt-header">
                                <div class="receipt-info">
                                    <span class="receipt-date">{{ formatDate(receipt.uploadedAt) }}</span>
                                    <span class="receipt-status" [class]="'status-' + receipt.status?.toLowerCase()">
                    {{ receipt.status || 'AWAITING_APPROVAL' }}
                  </span>
                                </div>
                                <div class="receipt-actions">
                                    <button mat-button color="primary"
                                            (click)="viewReceiptDocument(receipt.documentId)">
                                        <mat-icon>description</mat-icon>
                                        View Receipt
                                    </button>
                                </div>
                            </div>

                            <!-- Enhanced details for license fee payments -->
                            <div *ngIf="isLicenseFeePayment()" class="receipt-details">
                                <div class="detail-row">
                                    <span class="detail-label">Payment Method:</span>
                                    <span class="detail-value">{{ receipt.paymentMethod || 'Manual Upload' }}</span>
                                </div>
                                <div class="detail-row">
                                    <span class="detail-label">Amount To Be Paid:</span>
                                    <span class="detail-value amount">{{ formatCurrency(receipt.amountPaid) }}</span>
                                </div>
                                <div class="detail-row" *ngIf="receipt.notes">
                                    <span class="detail-label">Notes:</span>
                                    <span class="detail-value">{{ receipt.notes }}</span>
                                </div>
                            </div>

                            <!-- Basic details for application fee payments -->
                            <div *ngIf="!isLicenseFeePayment()" class="receipt-details">
                                <div class="detail-row">
                                    <span class="detail-label">Category:</span>
                                    <span class="detail-value">{{ receipt.category || 'Application Fee' }}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div *ngIf="!loadingReceipts && paymentReceipts.length === 0" class="no-receipts">
                        <mat-icon color="warn">receipt_long</mat-icon>
                        <p>No payment receipts found for this application.</p>
                    </div>
                </div>
            </mat-dialog-content>

            <mat-dialog-actions align="end">
                <button mat-button (click)="onClose()">Close</button>
                <button
                        mat-raised-button
                        color="accent"
                        (click)="rejectPayment()"
                        [disabled]="isRejecting || isApproving"
                        *ngIf="paymentReceipts.length > 0">
                    <mat-icon>cancel</mat-icon>
                    <span *ngIf="!isRejecting">Reject Payment</span>
                    <span *ngIf="isRejecting">Rejecting...</span>
                </button>
                <button
                        mat-raised-button
                        color="primary"
                        (click)="approvePayment()"
                        [disabled]="isApproving || isRejecting"
                        *ngIf="paymentReceipts.length > 0">
                    <mat-icon>check_circle</mat-icon>
                    <span *ngIf="!isApproving">Approve Payment</span>
                    <span *ngIf="isApproving">Approving...</span>
                </button>
            </mat-dialog-actions>
        </div>
    `,
    styles: [`
      .payment-receipts-dialog {
        min-width: 600px;
        max-width: 800px;
      }

      .payment-info {
        background: #f5f5f5;
        padding: 16px;
        border-radius: 8px;
        margin-bottom: 24px;
      }

      .info-row {
        display: flex;
        justify-content: space-between;
        margin-bottom: 8px;
      }

      .info-row:last-child {
        margin-bottom: 0;
      }

      .label {
        font-weight: 500;
        color: #666;
      }

      .value {
        font-weight: 600;
        color: #333;
      }

      .receipts-section h4 {
        margin: 0 0 16px 0;
        color: #1976d2;
        font-weight: 600;
      }

      .loading-receipts {
        display: flex;
        flex-direction: column;
        align-items: center;
        padding: 32px;
        gap: 16px;
      }

      .loading-receipts p {
        margin: 0;
        color: #666;
      }

      .receipts-list {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      .receipt-item {
        padding: 16px;
        border: 1px solid #e0e0e0;
        border-radius: 8px;
        background: #fafafa;
      }

      .receipt-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 12px;
      }

      .receipt-details {
        padding-top: 12px;
        border-top: 1px solid #e0e0e0;
      }

      .detail-row {
        display: flex;
        justify-content: space-between;
        margin-bottom: 8px;
        align-items: center;
      }

      .detail-row:last-child {
        margin-bottom: 0;
      }

      .detail-label {
        font-size: 12px;
        font-weight: 500;
        color: #666;
        text-transform: uppercase;
        letter-spacing: 0.5px;
      }

      .detail-value {
        font-size: 14px;
        font-weight: 600;
        color: #333;
        text-align: right;
      }

      .detail-value.amount {
        color: #2e7d32;
        font-size: 15px;
      }

      .receipt-status {
        padding: 4px 8px;
        border-radius: 4px;
        font-size: 11px;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.5px;
      }

      .status-awaiting_approval {
        background: #fff3cd;
        color: #856404;
      }

      .status-verified {
        background: #d4edda;
        color: #155724;
      }

      .status-rejected {
        background: #f8d7da;
        color: #721c24;
      }

      .receipt-info {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }

      .receipt-date {
        font-weight: 500;
        color: #333;
      }

      .receipt-category {
        font-size: 14px;
        color: #666;
      }

      .receipt-actions button {
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .no-receipts {
        display: flex;
        flex-direction: column;
        align-items: center;
        padding: 32px;
        gap: 16px;
        text-align: center;
        color: #666;
      }

      .no-receipts mat-icon {
        font-size: 48px;
        width: 48px;
        height: 48px;
      }

      .no-receipts p {
        margin: 0;
      }

      mat-dialog-actions {
        padding: 16px 24px !important;
      }

      mat-dialog-actions button {
        margin-left: 8px;
      }

      mat-dialog-actions button mat-icon {
        margin-right: 8px;
      }
    `]
})
export class PaymentReceiptsDialogComponent implements OnInit {
    paymentReceipts: any[] = [];
    loadingReceipts: boolean = false;
    licensePaymentData: any = null; // Store license fee payment data
    isApproving: boolean = false;
    isRejecting: boolean = false;

    constructor(
        public dialogRef: MatDialogRef<PaymentReceiptsDialogComponent>,
        @Inject(MAT_DIALOG_DATA) public data: { application: any, paymentType?: string },
        private notificationService: NotificationService,
        private apiService: ApiService
    ) {
    }

    async ngOnInit() {
        await this.loadPaymentReceipts();
    }

    onClose(): void {
        this.dialogRef.close();
    }

    getDialogTitle(): string {
        return this.data.paymentType === 'LICENSE_FEE' ? 'License Fee Payment Receipts' : 'Application Fee Payment Receipts';
    }

    isLicenseFeePayment(): boolean {
        return this.data.paymentType === 'LICENSE_FEE';
    }

    getPaymentAmount(): number | null {
        if (this.loadingReceipts) {
            return null; // Return null while loading to show "Fetching..."
        }

        if (this.isLicenseFeePayment()) {
            // For license fees, get amount from the actual payment record
            return this.licensePaymentData?.amountPaid ||
                this.paymentReceipts[0]?.amountPaid ||
                this.data.application.licenseType?.licenseFees ||
                null;
        } else {
            // For application fees, check payment data from API first
            return this.licensePaymentData?.amountPaid ||
                this.paymentReceipts[0]?.amountPaid ||
                this.data.application.paymentStatus?.amount ||
                this.data.application.applicationFees ||
                null;
        }
    }

    async loadPaymentReceipts() {
        this.loadingReceipts = true;

        try {
            let url: string;

            if (this.isLicenseFeePayment()) {
                // For license fee payments, get from pending payments API (payment table)
                const pendingResponse = await fetch(`${environment.apiURL}/workflow/pending-l-payments/${this.data.application.id}`, {
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('token')}`
                    }
                });

                if (pendingResponse.ok) {
                    const pendingData = await pendingResponse.json();
                    const appPayments = pendingData.pendingPayments?.filter((payment: any) =>
                        payment.applicationId === this.data.application.id
                    ) || [];

                    // For each payment, fetch the associated document details from document table
                    this.paymentReceipts = await Promise.all(
                        appPayments.map(async (payment: any) => {
                            let documentDetails = null;

                            // if (payment.applicationId) {
                            try {
                                // Fetch document details from document table
                                const docResponse = await this.apiService.get(`/application-documents/application/${payment.applicationId}`);
                                console.log("=== LICENSE FEE DOCUMENT FETCH ===");
                                console.log("Full doc response:", docResponse);
                                console.log("Is array?", Array.isArray(docResponse));

                                if (docResponse && Array.isArray(docResponse) && docResponse.length > 0) {
                                    // Log all documents
                                    docResponse.forEach((doc: any, index: number) => {
                                        console.log(`Document [${index}]:`, doc);
                                        console.log(`  - id field:`, doc.id);
                                        console.log(`  - documentId field:`, doc.documentId);
                                        console.log(`  - category:`, doc.category);
                                    });

                                    // Take the last document (most recent)
                                    documentDetails = docResponse[docResponse.length - 1];
                                    console.log("Selected document (last):", documentDetails);
                                    console.log("Selected document ID:", documentDetails?.id);
                                    console.log("Selected documentId:", documentDetails?.documentId);
                                }
                            } catch (docError) {
                                console.error('Error fetching document details:', docError);
                            }

                            const finalDocId = documentDetails?.id || documentDetails?.documentId;
                            console.log("Final documentId to use:", finalDocId);

                            return {
                                id: payment.id,
                                documentId: finalDocId,
                                paymentMethod: payment.paymentMethod,
                                amountPaid: payment.amountPaid,
                                uploadedAt: payment.dateCreated,
                                status: payment.paymentStatus,
                                paymentType: 'LICENSE_FEE',
                                // Add document details if available
                                documentDetails: documentDetails,
                                category: documentDetails?.category || 'License Fee Payment',
                                // Add additional license fee payment details
                                applicantName: payment.applicantName,
                                licenseType: payment.licenseType,
                                notes: payment.notes || 'Manual payment receipt upload'
                            };
                        })
                    );

                    // Store the first payment data for detailed information
                    if (this.paymentReceipts.length > 0) {
                        this.licensePaymentData = this.paymentReceipts[0];
                    }
                } else {
                    this.paymentReceipts = [];
                }
            } else {
                // For application fee payments, use existing endpoint
                url = `${environment.apiURL}/workflow/pending-a-payments/${this.data.application.id}`;
                console.log('Fetching receipts from:', url);

                const response = await fetch(url, {
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('token')}`
                    }
                });

                console.log('Response status:', response.status);

                if (response.ok) {
                    const pendingData = await response.json();
                    console.log("pendingData",pendingData)
                    const appPayments = pendingData.pendingPayments?.filter((payment: any) =>
                        payment.applicationId === this.data.application.id
                    ) || [];

                    // For each payment, fetch the associated document details from document table
                    this.paymentReceipts = await Promise.all(
                        appPayments.map(async (payment: any) => {
                            let documentDetails = null;

                            // if (payment.applicationId) {
                            try {
                                // Fetch document details from document table using receiptDocumentId
                                let docResponse;
                                if (payment.receiptDocumentId) {
                                    // Fetch specific document using receiptDocumentId parameter
                                    docResponse = await this.apiService.get(`/application-documents/application/${payment.applicationId}?receiptDocumentId=${payment.receiptDocumentId}`);
                                    console.log("doc fetched by receiptDocumentId:", docResponse)
                                } else {
                                    // Fallback: fetch all documents and pick the latest
                                    docResponse = await this.apiService.get(`/application-documents/application/${payment.applicationId}`);
                                    console.log("doc fetched all:", docResponse)
                                }

                                if (docResponse && Array.isArray(docResponse) && docResponse.length > 0) {
                                    // If we filtered by receiptDocumentId, take the first result
                                    // Otherwise, sort by dateCreated and get the latest
                                    if (payment.receiptDocumentId) {
                                        documentDetails = docResponse[0];
                                    } else {
                                        const sorted = docResponse.sort((a: any, b: any) =>
                                            new Date(b.dateCreated).getTime() - new Date(a.dateCreated).getTime()
                                        );
                                        documentDetails = sorted[0];
                                    }
                                    console.log("Final document selected:", documentDetails);
                                }
                            } catch (docError) {
                                console.warn('Could not fetch document details for:', payment.receiptDocumentId);
                            }
                            return {
                                id: payment.id,
                                documentId: documentDetails?.id,
                                paymentMethod: payment.paymentMethod,
                                amountPaid: payment.amountPaid,
                                uploadedAt: payment.uploadedAt,
                                status: payment.paymentStatus,
                                paymentType: 'APPLICATION_FEE',
                                // Add document details if available
                                documentDetails: documentDetails,
                                category: documentDetails?.category || 'Application Fee Payment',
                                // Add additional license fee payment details
                                applicantName: payment.applicantName,
                                licenseType: payment.licenseType,
                                notes: payment.notes || 'Manual payment receipt upload'
                            };
                        })
                    );

                    // Store the first payment data for detailed information
                    if (this.paymentReceipts.length > 0) {
                        this.licensePaymentData = this.paymentReceipts[0];
                    }
                } else {
                    console.error('Failed to fetch receipts:', response.statusText);
                    this.paymentReceipts = [];
                    this.notificationService.error('Error', 'Failed to load payment receipts');
                }
            }
        } catch (error) {
            console.error('Error loading payment receipts:', error);
            this.paymentReceipts = [];
            this.notificationService.error('Error', 'Failed to load payment receipts');
        } finally {
            this.loadingReceipts = false;
        }
    }

    viewReceiptDocument(documentId: string) {
        console.log("=== VIEW RECEIPT CLICKED ===");
        console.log("1. Document ID received:", documentId);
        console.log("2. Document ID type:", typeof documentId);
        console.log("3. Is undefined?", documentId === undefined);
        console.log("4. Is null?", documentId === null);
        console.log("5. Current payment receipts:", this.paymentReceipts);

        const receiptUrl = `${environment.apiURL}/workflow/view-receipt/${documentId}`;
        console.log("6. Constructed URL:", receiptUrl);
        console.log("7. Opening window in new tab...");

        window.open(receiptUrl, '_blank');

        console.log("8. Window.open called");
        console.log("=== VIEW RECEIPT PROCESS COMPLETE ===");
    }

    async approvePayment() {
        if (this.isApproving || this.isRejecting) return;
        
        this.isApproving = true;
        try {
            // Both application and license fee payments use the same endpoint
            const formData = new FormData();
            formData.append('notes', 'Payment approved by accountant');
            const feeType = this.isLicenseFeePayment() ? 'LICENCE_FEE' : 'APPLICATION_FEE';

            const response = await fetch(`${environment.apiURL}/workflow/approve-payment/${feeType}/${this.data.application.id}`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: formData
            });

            if (response.ok) {
                const paymentType = this.isLicenseFeePayment() ? 'License fee' : 'Application fee';
                this.notificationService.success('Success', `${paymentType} payment approved successfully!`);
                this.dialogRef.close('approved');
            } else {
                this.notificationService.error('Error', 'Failed to approve payment');
            }
        } catch (error) {
            console.error('Error approving payment:', error);
            this.notificationService.error('Error', 'Failed to approve payment');
        } finally {
            this.isApproving = false;
        }
    }

    async rejectPayment() {
        if (this.isRejecting || this.isApproving) return;
        
        const reason = await this.notificationService.coreInputDialog(
            'Reject Payment Receipt',
            'Please provide a clear reason for rejecting this payment receipt. This reason will be sent to the applicant via email.',
            'e.g., Receipt is unclear, amount does not match, invalid payment method...'
        );

        if (!reason) {
            return; // User cancelled
        }

        this.isRejecting = true;
        try {
            let response: Response;

            if (this.isLicenseFeePayment()) {
                // For license fee payments, use the payment verification endpoint
                const paymentId = this.paymentReceipts[0]?.id;
                if (!paymentId) {
                    this.notificationService.error('Error', 'No payment found to reject');
                    return;
                }

                const formData = new FormData();
                formData.append('verified', 'false');
                formData.append('notes', reason.trim());

                response = await fetch(`${environment.apiURL}/workflow/verify-payment/${paymentId}`, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('token')}`
                    },
                    body: formData
                });
            } else {
                // For application fee payments, use existing endpoint
                response = await fetch(`${environment.apiURL}/workflow/reject-payment/${this.data.application.id}`, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('token')}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({reason: reason.trim()})
                });
            }

            if (response.ok) {
                const paymentType = this.isLicenseFeePayment() ? 'License fee' : 'Application fee';
                this.notificationService.success('Success', `${paymentType} payment rejected`);
                this.dialogRef.close('rejected');
            } else {
                this.notificationService.error('Error', 'Failed to reject payment');
            }
        } catch (error) {
            console.error('Error rejecting payment:', error);
            this.notificationService.error('Error', 'Failed to reject payment');
        } finally {
            this.isRejecting = false;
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
}