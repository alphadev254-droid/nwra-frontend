import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-receipt-upload-dialog',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatCardModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="receipt-upload-dialog">
      <h2 mat-dialog-title>Upload Payment Receipt</h2>
      
      <mat-dialog-content class="dialog-content">
        <div class="upload-info">
          <h4>Payment Details</h4>
          <div class="detail-row">
            <span class="label">Application:</span>
            <span class="value">{{ data.application.licenseType || 'Surface Water Permit' }}</span>
          </div>
          <div class="detail-row">
            <span class="label">Amount:</span>
            <span class="value">{{ formatCurrency(getPaymentAmount()) }}</span>
          </div>
          <div class="detail-row">
            <span class="label">Reference:</span>
            <span class="value">{{ data.application.id }}</span>
          </div>
        </div>
        
        <div class="upload-section">
          <h4>Payment Method</h4>
          <div class="payment-methods">
            <mat-card 
              *ngFor="let method of paymentMethods" 
              class="method-option"
              [class.selected]="selectedPaymentMethod === method.id"
              (click)="selectedPaymentMethod = method.id">
              <span class="method-icon">{{ method.icon }}</span>
              <span class="method-name">{{ method.name }}</span>
            </mat-card>
          </div>
          
          <div class="file-upload-section">
            <h4>Upload Receipt/Proof of Payment</h4>
            <input type="file" #fileInput (change)="onFileSelected($event)" 
                   accept=".jpg,.jpeg,.png,.pdf" hidden>
            <mat-card class="file-upload-area" (click)="fileInput.click()">
              <div class="upload-icon">📁</div>
              <p *ngIf="!selectedFile">Click to select receipt file</p>
              <p *ngIf="selectedFile" class="selected-file">{{ selectedFile.name }}</p>
              <small>Supported formats: JPG, PNG, PDF (Max 5MB)</small>
            </mat-card>
          </div>
          
          <div class="notes-section">
            <mat-form-field appearance="outline" style="width: 100%;">
              <mat-label>Additional Notes (Optional)</mat-label>
              <textarea
                matInput
                [(ngModel)]="uploadNotes"
                placeholder="Add any additional information about the payment..."
                rows="3">
              </textarea>
            </mat-form-field>
          </div>
        </div>

        <!-- Success/Error Messages -->
        <div *ngIf="uploadSuccess" class="success-message">
          <mat-icon>check_circle</mat-icon>
          <span>Receipt uploaded successfully! Your payment is being verified.</span>
        </div>

        <div *ngIf="uploadError" class="error-message">
          <mat-icon>error</mat-icon>
          <span>{{ uploadError }}</span>
          <button mat-button (click)="uploadError = ''" class="clear-error">
            <mat-icon>close</mat-icon>
          </button>
        </div>
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-button (click)="onCancel()" [disabled]="isUploading || uploadSuccess">Cancel</button>
        <button
          mat-raised-button
          color="primary"
          (click)="onUpload()"
          [disabled]="!selectedFile || !selectedPaymentMethod || isUploading || uploadSuccess">
          <mat-spinner *ngIf="isUploading" diameter="16" style="margin-right: 8px;"></mat-spinner>
          <mat-icon *ngIf="uploadSuccess" style="margin-right: 8px;">check_circle</mat-icon>
          <span *ngIf="!isUploading && !uploadSuccess">Upload Receipt</span>
          <span *ngIf="isUploading">Submitting...</span>
          <span *ngIf="uploadSuccess">Upload Successful</span>
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .receipt-upload-dialog {
      min-width: 500px;
      max-width: 600px;
    }
    
    .upload-info {
      margin-bottom: 24px;
      padding: 16px;
      background: #f9f9f9;
      border-radius: 8px;
    }
    
    .upload-info h4 {
      margin: 0 0 16px 0;
      color: #1976d2;
    }
    
    .detail-row {
      display: flex;
      justify-content: space-between;
      margin-bottom: 8px;
    }
    
    .label {
      font-weight: 500;
      color: #666;
    }
    
    .value {
      font-weight: 600;
      color: #333;
    }
    
    .upload-section h4 {
      margin: 24px 0 16px 0;
      color: #333;
    }
    
    .payment-methods {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 12px;
      margin-bottom: 24px;
    }
    
    .method-option {
      padding: 16px;
      text-align: center;
      cursor: pointer;
      transition: all 0.2s ease;
      border: 2px solid #e0e0e0;
    }
    
    .method-option:hover {
      border-color: #1976d2;
      background-color: #f3f8ff;
    }
    
    .method-option.selected {
      border-color: #1976d2;
      background-color: #e3f2fd;
    }
    
    .method-icon {
      font-size: 24px;
      display: block;
      margin-bottom: 8px;
    }
    
    .method-name {
      font-size: 14px;
      font-weight: 500;
    }
    
    .file-upload-area {
      padding: 32px 16px;
      text-align: center;
      border: 2px dashed #e0e0e0;
      cursor: pointer;
      transition: all 0.2s ease;
      margin-bottom: 24px;
    }
    
    .file-upload-area:hover {
      border-color: #1976d2;
      background-color: #f3f8ff;
    }
    
    .upload-icon {
      font-size: 48px;
      margin-bottom: 16px;
    }
    
    .selected-file {
      color: #1976d2;
      font-weight: 600;
    }
    
    .notes-section {
      margin-top: 16px;
    }

    .success-message {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 16px;
      background-color: #e8f5e8;
      border: 1px solid #4caf50;
      border-radius: 8px;
      color: #2e7d32;
      margin-top: 16px;
    }

    .success-message mat-icon {
      color: #4caf50;
      font-size: 20px;
    }

    .error-message {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 16px;
      background-color: #ffebee;
      border: 1px solid #f44336;
      border-radius: 8px;
      color: #c62828;
      margin-top: 16px;
      position: relative;
    }

    .error-message mat-icon {
      color: #f44336;
      font-size: 20px;
    }

    .error-message span {
      flex: 1;
    }

    .clear-error {
      min-width: auto !important;
      padding: 4px !important;
      margin-left: auto;
    }

    .clear-error mat-icon {
      font-size: 16px;
      width: 16px;
      height: 16px;
    }
  `]
})
export class ReceiptUploadDialogComponent {
  selectedFile: File | null = null;
  selectedPaymentMethod: string = '';
  uploadNotes: string = '';
  isUploading: boolean = false;
  uploadError: string = '';
  uploadSuccess: boolean = false;
  
  paymentMethods = [
    { id: 'mobile_money', name: 'Mobile Money (Airtel/TNM)', icon: '📱' },
    { id: 'bank_transfer', name: 'Bank Transfer', icon: '🏦' },
    { id: 'cash_deposit', name: 'Cash Deposit', icon: '💰' },
    { id: 'cheque', name: 'Cheque Payment', icon: '📄' },
    { id: 'other', name: 'Other Payment Method', icon: '💳' }
  ];

  constructor(
    public dialogRef: MatDialogRef<ReceiptUploadDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { application: any, invoiceAmount?: number }
  ) {
    // Prevent dialog from being closed during upload
    this.dialogRef.disableClose = true;
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      // Validate file type and size
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
      const maxSizeInMB = 5;
      
      if (!allowedTypes.includes(file.type)) {
        // You might want to show an error message here
        return;
      }
      
      if (file.size > maxSizeInMB * 1024 * 1024) {
        // You might want to show an error message here
        return;
      }
      
      this.selectedFile = file;
    }
  }

  onCancel(): void {
    // Allow closing only if not uploading
    if (!this.isUploading) {
      this.dialogRef.close();
    }
  }

  async onUpload(): Promise<void> {
    if (!this.selectedFile || !this.selectedPaymentMethod || this.isUploading) {
      return;
    }

    this.isUploading = true;
    this.uploadError = '';
    this.uploadSuccess = false;

    try {
      const formData = new FormData();
      formData.append('receipt', this.selectedFile);
      formData.append('paymentMethod', this.selectedPaymentMethod);
      formData.append('notes', this.uploadNotes);

      // Add license requirement ID if available
      if (this.data.application.licenseRequirementId) {
        formData.append('license_requirement_id', this.data.application.licenseRequirementId);
      }

      // Get invoice amount
      let licenseAmount = this.data.invoiceAmount || 10000.00;

      if (!this.data.invoiceAmount) {
        try {
          const response = await fetch(`${environment.apiURL}/workflow/invoice-data/${this.data.application.id}?type=LICENSE_FEE`, {
            headers: {
              'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
          });
          if (response.ok) {
            const invoiceData = await response.json();
            licenseAmount = invoiceData.amount || 10000.00;
          }
        } catch (error) {
          console.warn('Could not fetch invoice data, using default amount');
        }
      }

      formData.append('amount', licenseAmount.toString());

      console.log('=== SUBMITTING RECEIPT UPLOAD ===');
      console.log('Application ID:', this.data.application.id);
      console.log('Amount:', licenseAmount);
      console.log('Payment Method:', this.selectedPaymentMethod);

      // Submit to backend
      const uploadResponse = await fetch(`${environment.apiURL}/workflow/upload-receipt/${this.data.application.id}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: formData
      });

      if (!uploadResponse.ok) {
        const errorData = await uploadResponse.text();
        throw new Error(`Upload failed: ${errorData}`);
      }

      const result = await uploadResponse.json();
      console.log('Upload successful:', result);

      this.uploadSuccess = true;
      this.isUploading = false;

      console.log('=== UPLOAD SUCCESSFUL ===');
      console.log('Showing success message for 2 seconds before closing...');

      // Close dialog with success result after showing success message
      setTimeout(() => {
        console.log('Closing dialog with success result');
        this.dialogRef.close({
          success: true,
          message: 'Receipt uploaded successfully! Your payment is being verified.',
          result: result,
          applicationId: this.data.application.id
        });
      }, 2000); // Increased to 2 seconds for better user experience

    } catch (error: any) {
      console.error('Error uploading receipt:', error);
      this.uploadError = error.message || 'Failed to upload receipt. Please try again.';
      this.isUploading = false;
    }
  }

  getPaymentAmount(): number {
    // Priority: passed invoice amount > application payment status > application fees > default
    return this.data.invoiceAmount || 
           this.data.application.paymentStatus?.amount || 
           this.data.application.applicationFees || 
           10000; // Default amount
  }

  formatCurrency(amount: number): string {
    if (!amount) return 'N/A';
    return `MWK ${new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount)}`;
  }
}