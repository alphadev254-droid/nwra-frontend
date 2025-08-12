import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';

@Component({
  selector: 'app-email-applicant-dialog',
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule,
    MatDialogModule, 
    MatButtonModule, 
    MatIconModule,
    MatFormFieldModule,
    MatSelectModule
  ],
  template: `
    <div class="email-applicant-dialog">
      <h2 mat-dialog-title>
        <mat-icon>email</mat-icon>
        Email Applicant
      </h2>
      
      <mat-dialog-content class="dialog-content">
        <div class="applicant-info">
          <div class="info-row">
            <span class="label">Applicant:</span>
            <span class="value">{{ data.application.applicantName }}</span>
          </div>
          <div class="info-row">
            <span class="label">Email:</span>
            <span class="value">{{ data.application.applicantEmail }}</span>
          </div>
          <div class="info-row">
            <span class="label">Application ID:</span>
            <span class="value">{{ data.application.id }}</span>
          </div>
        </div>
        
        <div class="email-form">
          <mat-form-field appearance="outline" style="width: 100%;">
            <mat-label class="!border-none">Email Template</mat-label>
            <mat-select [(ngModel)]="selectedTemplate" (selectionChange)="loadTemplate()">
              <mat-option *ngFor="let template of emailTemplates" [value]="template.id">
                {{ template.name }}
              </mat-option>
            </mat-select>
          </mat-form-field>

          <div class="form-field">
            <label class="form-label">Subject</label>
            <input 
              type="text"
              class="form-input" 
              [(ngModel)]="emailSubject" 
              placeholder="Enter email subject">
          </div>

          <div class="form-field">
            <label class="form-label">Message</label>
            <textarea 
              class="form-textarea"
              [(ngModel)]="emailMessage" 
              placeholder="Enter your message..."
              rows="8">
            </textarea>
          </div>
        </div>
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-button (click)="onCancel()">Cancel</button>
        <button 
          mat-raised-button 
          color="primary" 
          (click)="sendEmail()" 
          [disabled]="!emailSubject || !emailMessage">
          <mat-icon>send</mat-icon>
          Send Email
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .email-applicant-dialog {
      min-width: 500px;
      max-width: 700px;
    }
    
    h2[mat-dialog-title] {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 0;
    }
    
    .applicant-info {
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
    
    .email-form {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
    
    // Material form field styling
    mat-form-field {
      margin-bottom: 4px;
    }
    
    // Regular form field styling
    .form-field {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    
    .form-label {
      font-size: 14px;
      font-weight: 500;
      color: #374151;
      margin-bottom: 4px;
    }
    
    .form-input,
    .form-textarea {
      width: 100%;
      padding: 12px 16px;
      border: 1px solid #d1d5db;
      border-radius: 8px;
      font-size: 14px;
      line-height: 1.5;
      background-color: white;
      transition: all 0.2s ease;
      outline: none;
      box-sizing: border-box;
    }
    
    .form-input:focus,
    .form-textarea:focus {
      border-color: #3b82f6;
      box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
    }
    
    .form-input:hover,
    .form-textarea:hover {
      border-color: #9ca3af;
    }
    
    .form-input::placeholder,
    .form-textarea::placeholder {
      color: #9ca3af;
    }
    
    .form-textarea {
      resize: vertical;
      min-height: 120px;
      font-family: inherit;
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
    
    @media (max-width: 768px) {
      .email-applicant-dialog {
        min-width: auto;
        width: 95vw;
        max-width: 95vw;
      }
      
      .info-row {
        flex-direction: column;
        gap: 4px;
      }
      
      .form-input,
      .form-textarea {
        font-size: 16px; /* Prevent zoom on iOS */
      }
    }

    /* Fix Material Input Styling */
    ::ng-deep .mat-mdc-form-field {
      width: 100%;
      margin-bottom: 16px;
    }

    ::ng-deep .mat-mdc-form-field.mat-mdc-form-field.mat-mdc-form-field.mat-mdc-form-field.mat-mdc-form-field.mat-mdc-form-field .mdc-notched-outline__notch {
      border-right: none;
    }

    ::ng-deep .mat-mdc-form-field-subscript-wrapper {
      display: none;
    }

    ::ng-deep .mat-mdc-form-field-bottom-align::before {
      display: none;
    }

    ::ng-deep .mat-mdc-text-field-wrapper {
      background-color: transparent;
    }

    ::ng-deep .mat-mdc-form-field-underline {
      display: none !important;
    }

    ::ng-deep .mat-mdc-form-field-ripple {
      display: none !important;
    }

    ::ng-deep .mat-mdc-form-field-hint-wrapper {
      display: none;
    }

    ::ng-deep .mdc-text-field--outlined .mdc-notched-outline .mdc-notched-outline__leading,
    ::ng-deep .mdc-text-field--outlined .mdc-notched-outline .mdc-notched-outline__notch,
    ::ng-deep .mdc-text-field--outlined .mdc-notched-outline .mdc-notched-outline__trailing {
      border-color: #ddd;
      border-width: 1px;
    }

    ::ng-deep .mdc-text-field--outlined:not(.mdc-text-field--disabled) .mdc-notched-outline .mdc-notched-outline__leading,
    ::ng-deep .mdc-text-field--outlined:not(.mdc-text-field--disabled) .mdc-notched-outline .mdc-notched-outline__notch,
    ::ng-deep .mdc-text-field--outlined:not(.mdc-text-field--disabled) .mdc-notched-outline .mdc-notched-outline__trailing {
      border-color: #ddd;
    }

    ::ng-deep .mdc-text-field--outlined:not(.mdc-text-field--disabled).mdc-text-field--focused .mdc-notched-outline .mdc-notched-outline__leading,
    ::ng-deep .mdc-text-field--outlined:not(.mdc-text-field--disabled).mdc-text-field--focused .mdc-notched-outline .mdc-notched-outline__notch,
    ::ng-deep .mdc-text-field--outlined:not(.mdc-text-field--disabled).mdc-text-field--focused .mdc-notched-outline .mdc-notched-outline__trailing {
      border-color: #1976d2;
      border-width: 2px;
    }
  `]
})
export class EmailApplicantDialogComponent {
  emailSubject: string = '';
  emailMessage: string = '';
  selectedTemplate: string = '';
  
  emailTemplates = [
    {
      id: 'application_received',
      name: 'Application Received',
      subject: 'Water Permit Application Received - {{applicationId}}',
      message: 'Dear {{applicantName}},\n\nWe have received your water permit application (ID: {{applicationId}}) and it is currently under review.\n\nWe will notify you of any updates or requirements.\n\nThank you for choosing NWRA.\n\nBest regards,\nNWRA Team'
    },
    {
      id: 'payment_required',
      name: 'Payment Required',
      subject: 'Payment Required for Application {{applicationId}}',
      message: 'Dear {{applicantName}},\n\nYour water permit application (ID: {{applicationId}}) requires payment to proceed.\n\nPlease submit your payment and upload the receipt through your application portal.\n\nThank you.\n\nBest regards,\nNWRA Team'
    },
    {
      id: 'application_approved',
      name: 'Application Approved',
      subject: 'Water Permit Application Approved - {{applicationId}}',
      message: 'Dear {{applicantName}},\n\nCongratulations! Your water permit application (ID: {{applicationId}}) has been approved.\n\nYou can now proceed with your water usage activities as per the approved permit.\n\nThank you for choosing NWRA.\n\nBest regards,\nNWRA Team'
    },
    {
      id: 'additional_info',
      name: 'Additional Information Required',
      subject: 'Additional Information Required - {{applicationId}}',
      message: 'Dear {{applicantName}},\n\nWe need additional information for your water permit application (ID: {{applicationId}}).\n\nPlease provide the required documents or information at your earliest convenience.\n\nThank you.\n\nBest regards,\nNWRA Team'
    },
    {
      id: 'custom',
      name: 'Custom Message',
      subject: '',
      message: ''
    }
  ];

  constructor(
    public dialogRef: MatDialogRef<EmailApplicantDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { application: any }
  ) {}

  loadTemplate() {
    const template = this.emailTemplates.find(t => t.id === this.selectedTemplate);
    if (template) {
      this.emailSubject = this.replaceTemplateVariables(template.subject);
      this.emailMessage = this.replaceTemplateVariables(template.message);
    }
  }

  replaceTemplateVariables(text: string): string {
    return text
      .replace(/{{applicationId}}/g, this.data.application.id)
      .replace(/{{applicantName}}/g, this.data.application.applicantName)
      .replace(/{{licenseType}}/g, this.data.application.licenseType);
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  sendEmail(): void {
    const emailData = {
      to: this.data.application.applicantEmail,
      subject: this.emailSubject,
      message: this.emailMessage,
      applicationId: this.data.application.id
    };
    
    this.dialogRef.close(emailData);
  }
}