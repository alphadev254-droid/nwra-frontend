import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

export interface StatusDetailsData {
  status: string;
  icon: string;
  description: string;
  color: string;
  application?: any;
  isRejected?: boolean;
}

@Component({
  selector: 'app-status-details-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule],
  template: `
    <div class="status-dialog-container">
      <div class="status-dialog-header">
        <div class="status-info">
          <div class="status-icon-container" [style.background-color]="data.color">
            <mat-icon class="status-dialog-icon">{{ data.icon }}</mat-icon>
          </div>
          <div class="status-title">
            <h2>{{ data.status }}</h2>
            <p class="status-subtitle">Application Status Details</p>
          </div>
        </div>
        <button mat-icon-button (click)="close()" class="close-button">
          <mat-icon>close</mat-icon>
        </button>
      </div>
      
      <mat-dialog-content class="status-dialog-content">
        <div class="status-description">
          <p>{{ data.description }}</p>
        </div>
        

        
        <div class="status-actions" *ngIf="getStatusActions().length > 0">
          <h4>Recommended Actions:</h4>
          <ul>
            <li *ngFor="let action of getStatusActions()">{{ action }}</li>
          </ul>
        </div>
      </mat-dialog-content>
      
      <mat-dialog-actions class="status-dialog-actions">
        <button mat-button (click)="close()">Close</button>
        <button mat-raised-button color="primary" (click)="close()" *ngIf="hasActionButton()">
          {{ getActionButtonText() }}
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .status-dialog-container {
      padding: 0;
      margin: 0;
    }

    .status-dialog-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      padding: 1.5rem;
      border-bottom: 1px solid #e5e7eb;
      background: linear-gradient(135deg, #f9fafb 0%, #f3f4f6 100%);
    }

    .status-info {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .status-icon-container {
      width: 48px;
      height: 48px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
    }

    .status-dialog-icon {
      color: white !important;
      font-size: 24px !important;
      width: 24px !important;
      height: 24px !important;
    }

    .status-title h2 {
      margin: 0;
      font-size: 1.25rem;
      font-weight: 600;
      color: #1f2937;
    }

    .status-subtitle {
      margin: 0.25rem 0 0 0;
      font-size: 0.875rem;
      color: #6b7280;
    }

    .close-button {
      color: #6b7280;
    }

    .status-dialog-content {
      padding: 1.5rem;
      max-height: 400px;
    }

    .status-description {
      margin-bottom: 1.5rem;
    }

    .status-description p {
      margin: 0;
      line-height: 1.6;
      color: #374151;
      font-size: 0.95rem;
    }

    .status-actions {
      background: #f9fafb;
      padding: 1rem;
      border-radius: 8px;
      border-left: 4px solid #3b82f6;
    }

    .status-actions h4 {
      margin: 0 0 0.75rem 0;
      font-size: 0.9rem;
      font-weight: 600;
      color: #1f2937;
    }

    .status-actions ul {
      margin: 0;
      padding-left: 1.2rem;
    }

    .status-actions li {
      margin-bottom: 0.5rem;
      color: #4b5563;
      font-size: 0.875rem;
      line-height: 1.5;
    }

    .status-actions li:last-child {
      margin-bottom: 0;
    }
    
    .rejection-details {
      background: #fef2f2;
      padding: 1rem;
      border-radius: 8px;
      border-left: 4px solid #dc2626;
      margin-bottom: 1.5rem;
    }
    
    .rejection-details h4 {
      margin: 0 0 0.75rem 0;
      font-size: 0.9rem;
      font-weight: 600;
      color: #991b1b;
    }
    
    .rejection-reason p {
      margin: 0;
      color: #7f1d1d;
      font-size: 0.875rem;
      line-height: 1.5;
      background: #ffffff;
      padding: 0.75rem;
      border-radius: 4px;
      border: 1px solid #fecaca;
    }

    .status-dialog-actions {
      padding: 1rem 1.5rem;
      border-top: 1px solid #e5e7eb;
      background: #f9fafb;
      justify-content: flex-end;
      gap: 0.5rem;
    }
  `]
})
export class StatusDetailsDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<StatusDetailsDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: StatusDetailsData
  ) {}

  close(): void {
    this.dialogRef.close();
  }

  getStatusActions(): string[] {
    const status = this.data.status.toLowerCase();
    switch (status) {
      case 'submitted':
        return [
          'Wait for our team to begin the review process',
          'Monitor your email for any communication from our office',
          'Ensure all contact information is up to date'
        ];
      case 'under review':
        return [
          'No action required from your side at this time',
          'Our technical team will contact you if additional information is needed',
          'Review process typically takes 5-10 business days'
        ];
      case 'approved':
        return [
          'Proceed with license fee payment',
          'Review the license terms and conditions',
          'Prepare for license issuance upon payment completion'
        ];
      case 'rejected':
        return [
          'Review the rejection feedback carefully',
          'Address all mentioned issues before resubmitting',
          'Contact our support team if you need clarification'
        ];
      case 'needs revision':
        return [
          'Review the revision requirements provided',
          'Make the necessary changes to your application',
          'Resubmit your application once all issues are addressed'
        ];
      case 'pending payment':
      case 'pending':
        return [
          'Complete the required payment to proceed',
          'Use the secure payment options provided',
          'Upload payment receipt if paying through bank transfer'
        ];
      case 'paid':
        return [
          'Your license will be processed and issued shortly',
          'You will receive an email notification once ready',
          'Keep your payment receipt for records'
        ];
      default:
        return [];
    }
  }
  
  getRejectionReason(): string | null {
    if (!this.data.isRejected || !this.data.application) {
      return null;
    }
    
    // Try to get rejection reason from application activities or other fields
    // This would need to be populated from the backend when fetching application details
    return this.data.application.rejectionReason || 
           this.data.application.lastActivityDescription || 
           'No specific reason provided. Please contact support for more details.';
  }

  hasActionButton(): boolean {
    const status = this.data.status.toLowerCase();
    // Don't show action button for rejected applications
    if (status === 'rejected') {
      return false;
    }
    return ['approved', 'pending payment', 'pending', 'needs revision'].includes(status);
  }

  getActionButtonText(): string {
    const status = this.data.status.toLowerCase();
    switch (status) {
      case 'approved':
      case 'pending payment':
      case 'pending':
        return 'Make Payment';
      case 'needs revision':
        return 'Edit Application';
      default:
        return 'OK';
    }
  }
}