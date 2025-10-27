import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { COMMON_MODULES } from '../../../../custom-material/custom-material.module';

@Component({
  selector: 'app-reject-application-dialog',
  standalone: true,
  imports: [CommonModule, FormsModule, ...COMMON_MODULES],
  template: `
    <div class="reject-dialog">
      <div class="dialog-header">
        <mat-icon class="warning-icon">warning</mat-icon>
        <h2 mat-dialog-title>Reject Application</h2>
      </div>

      <mat-dialog-content class="dialog-content">
        <div class="application-info">
          <p><strong>Application ID:</strong> {{ data.application.id }}</p>
          <p><strong>Applicant:</strong> {{ data.application.applicantName }}</p>
          <p><strong>License Type:</strong> {{ data.application.licenseType }}</p>
        </div>

        <div class="reason-section">
          <h3>Rejection Reason</h3>
          <p class="instruction">Please select a reason or provide a custom message:</p>

          <mat-radio-group [(ngModel)]="selectedReason" class="reason-options">
            <mat-radio-button 
              *ngFor="let reason of templateReasons" 
              [value]="reason"
              class="reason-option">
              {{ reason }}
            </mat-radio-button>
            <mat-radio-button value="custom" class="reason-option">
              Custom reason (specify below)
            </mat-radio-button>
          </mat-radio-group>

          <mat-form-field 
            *ngIf="selectedReason === 'custom'" 
            appearance="outline" 
            class="custom-reason-field">
            <mat-label>Custom rejection reason</mat-label>
            <textarea 
              matInput 
              [(ngModel)]="customReason"
              placeholder="Please provide a detailed reason for rejection..."
              rows="4"
              maxlength="500">
            </textarea>
            <mat-hint>{{ customReason?.length || 0 }}/500</mat-hint>
          </mat-form-field>
        </div>

        <div class="warning-notice">
          <mat-icon>info</mat-icon>
          <p>This action will reject the application and notify the applicant via email. This action cannot be undone.</p>
        </div>
      </mat-dialog-content>

      <mat-dialog-actions class="dialog-actions">
        <button mat-button (click)="onCancel()">Cancel</button>
        <button 
          mat-raised-button 
          color="warn" 
          (click)="onReject()"
          [disabled]="!isValidReason()">
          <mat-icon>cancel</mat-icon>
          Reject Application
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .reject-dialog {
      min-width: 500px;
      max-width: 600px;
    }

    .dialog-header {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 16px;
    }

    .warning-icon {
      color: #f57c00;
      font-size: 28px;
      width: 28px;
      height: 28px;
    }

    .dialog-content {
      padding: 0 !important;
    }

    .application-info {
      background-color: #f5f5f5;
      padding: 16px;
      border-radius: 8px;
      margin-bottom: 24px;
    }

    .application-info p {
      margin: 4px 0;
      font-size: 14px;
    }

    .reason-section h3 {
      margin: 0 0 8px 0;
      color: #333;
      font-size: 16px;
    }

    .instruction {
      color: #666;
      font-size: 14px;
      margin-bottom: 16px;
    }

    .reason-options {
      display: flex;
      flex-direction: column;
      gap: 12px;
      margin-bottom: 16px;
    }

    .reason-option {
      font-size: 14px;
      padding-left: 8px;
    }

    .custom-reason-field {
      width: 100%;
      margin-top: 16px;
    }

    .warning-notice {
      display: flex;
      align-items: flex-start;
      gap: 8px;
      background-color: #fff3e0;
      padding: 12px;
      border-radius: 4px;
      border-left: 4px solid #ff9800;
      margin-top: 24px;
    }

    .warning-notice mat-icon {
      color: #ff9800;
      font-size: 20px;
      width: 20px;
      height: 20px;
      margin-top: 2px;
    }

    .warning-notice p {
      margin: 0;
      font-size: 13px;
      color: #e65100;
    }

    .dialog-actions {
      padding: 16px 0 0 0 !important;
      justify-content: flex-end;
      gap: 8px;
    }

    .dialog-actions button {
      min-width: 120px;
    }
  `]
})
export class RejectApplicationDialogComponent {
  selectedReason: string = '';
  customReason: string = '';

  templateReasons = [
    'Incomplete documentation provided',
    'Application does not meet technical requirements',
    'Insufficient information about water source',
    'Environmental impact assessment required',
    'Conflicting water rights in the area',
    'Application fee payment not verified',
    'Invalid or expired supporting documents'
  ];

  constructor(
    public dialogRef: MatDialogRef<RejectApplicationDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { application: any }
  ) {}

  onCancel(): void {
    this.dialogRef.close();
  }

  onReject(): void {
    const reason = this.selectedReason === 'custom' ? this.customReason : this.selectedReason;
    this.dialogRef.close({ action: 'reject', reason: reason.trim() });
  }

  isValidReason(): boolean {
    if (!this.selectedReason) return false;
    if (this.selectedReason === 'custom') {
      return this.customReason && this.customReason.trim().length > 0;
    }
    return true;
  }
}