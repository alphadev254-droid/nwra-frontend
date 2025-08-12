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
    MatCardModule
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
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-button (click)="onCancel()">Cancel</button>
        <button 
          mat-raised-button 
          color="primary" 
          (click)="onUpload()" 
          [disabled]="!selectedFile || !selectedPaymentMethod || isUploading">
          <span *ngIf="!isUploading">Upload Receipt</span>
          <span *ngIf="isUploading">Uploading...</span>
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
  `]
})
export class ReceiptUploadDialogComponent {
  selectedFile: File | null = null;
  selectedPaymentMethod: string = '';
  uploadNotes: string = '';
  isUploading: boolean = false;
  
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
  ) {}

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
    this.dialogRef.close();
  }

  onUpload(): void {
    if (!this.selectedFile || !this.selectedPaymentMethod || this.isUploading) {
      return;
    }

    this.isUploading = true;

    this.dialogRef.close({
      file: this.selectedFile,
      paymentMethod: this.selectedPaymentMethod,
      notes: this.uploadNotes
    });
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