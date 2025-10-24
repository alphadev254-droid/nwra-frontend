import {Component, Inject, OnInit} from '@angular/core';
import {CommonModule} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {MAT_DIALOG_DATA, MatDialogModule, MatDialogRef} from '@angular/material/dialog';
import {MatButtonModule} from '@angular/material/button';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatInputModule} from '@angular/material/input';
import {MatDatepickerModule} from '@angular/material/datepicker';
import {MatNativeDateModule, provideNativeDateAdapter} from '@angular/material/core';
import {MatTabsModule} from '@angular/material/tabs';
import {MatIconModule} from '@angular/material/icon';
import {MatExpansionModule} from '@angular/material/expansion';
import {DomSanitizer, SafeResourceUrl} from '@angular/platform-browser';
import {environment} from "../../../environments/environment";

@Component({
    selector: 'app-assessment-dialog',
    standalone: true,
    imports: [
        CommonModule, FormsModule, MatDialogModule, MatButtonModule,
        MatFormFieldModule, MatInputModule, MatDatepickerModule,
        MatNativeDateModule, MatTabsModule, MatIconModule, MatExpansionModule
    ],
    providers: [provideNativeDateAdapter()],
    template: `
        <h2 mat-dialog-title>
            <mat-icon>{{ data.isEditMode ? 'edit' : 'assignment' }}</mat-icon>
            {{ data.isEditMode ? 'Edit Assessment' : 'Complete Assessment' }} - {{ data.application.applicantName }}
        </h2>

        <mat-dialog-content>
            <div class="application-info">
                <h4>
                    <mat-icon>business</mat-icon>
                    {{ data.application.licenseType }}
                </h4>
                <p>
                    <mat-icon>fingerprint</mat-icon>
                    ID: {{ data.application.id.substring(0, 8) }}...
                </p>
                <div *ngIf="data.isEditMode" class="edit-mode-indicator">
                    <mat-icon>info</mat-icon>
                    <span>Editing existing assessment data</span>
                </div>
            </div>

            <mat-tab-group>
                <!-- Field Assessment Tab -->
                <mat-tab>
                    <ng-template mat-tab-label>
                        <mat-icon>assignment</mat-icon>
                        Assessment
                    </ng-template>
                    <div class="tab-content">
                        <div class="assessment-info">
                            <h4>
                                <mat-icon>upload_file</mat-icon>
                                Field Assessment Upload
                            </h4>
                            <p>Upload inspection results (water abstraction, borehole, effluent discharge)</p>
                        </div>

                        <!-- Existing Files Section -->
                        <div class="existing-files-section" *ngIf="data.isEditMode && existingFiles.length > 0">
                            <div class="existing-files-header">
                                <h5>
                                    <mat-icon>folder</mat-icon>
                                    Current Assessment Files ({{ existingFiles.length }})
                                </h5>
                                <button type="button" mat-stroked-button color="warn" (click)="removeAllFiles()"
                                        class="remove-all-btn">
                                    <mat-icon>delete_sweep</mat-icon>
                                    Remove All
                                </button>
                            </div>

                            <mat-accordion class="file-preview-accordion">
                                <mat-expansion-panel *ngFor="let file of existingFiles; let i = index"
                                                     class="file-expansion-panel">
                                    <mat-expansion-panel-header>
                                        <mat-panel-title>
                                            <div class="file-title-container">
                                                <mat-icon class="file-icon">{{ getFileIcon(file) }}</mat-icon>
                                                <span class="file-name">{{ file.name }}</span>
                                            </div>
                                        </mat-panel-title>
                                        <mat-panel-description>
                                            <div class="file-description">
                                                <span class="file-size"
                                                      *ngIf="file.size">{{ formatFileSize(file.size) }}</span>
                                                <span class="file-type">{{ getFileTypeDisplay(file) }}</span>
                                            </div>
                                        </mat-panel-description>
                                    </mat-expansion-panel-header>

                                    <!-- File Preview Content -->
                                    <div class="file-preview-content">
                                        <!-- Image Preview -->
                                        <div *ngIf="isImageFile(file)" class="image-preview">
                                            <img [src]="file.url" [alt]="file.name" class="preview-image"
                                                 (error)="onImageError($event, file)">
                                        </div>

                                        <!-- PDF Preview -->
                                        <div *ngIf="isPDFFile(file)" class="pdf-preview">
                                            <iframe [src]="getSafeUrl(file.url)" class="pdf-frame"
                                                    frameborder="0">
                                                PDF preview not supported in this browser.
                                            </iframe>
                                            <div class="pdf-fallback">
                                                <mat-icon>picture_as_pdf</mat-icon>
                                                <span>PDF Document - Click download to view</span>
                                            </div>
                                        </div>

                                        <!-- Document Preview -->
                                        <div *ngIf="isDocumentFile(file)" class="document-preview">
                                            <div class="document-info">
                                                <mat-icon class="large-icon">{{ getFileIcon(file) }}</mat-icon>
                                                <div class="document-details">
                                                    <h6>{{ file.name }}</h6>
                                                    <p>{{ getFileTypeDisplay(file) }} Document</p>
                                                    <p *ngIf="file.size" class="file-size-detail">
                                                        Size: {{ formatFileSize(file.size) }}</p>
                                                </div>
                                            </div>
                                        </div>

                                        <!-- File Actions -->
                                        <div class="file-actions-preview">
                                            <button type="button" mat-raised-button (click)="downloadExistingFile(file)"
                                                    class="download-btn-preview">
                                                <mat-icon>download</mat-icon>
                                                Download
                                            </button>
                                            <button type="button" mat-raised-button color="warn"
                                                    (click)="removeExistingFile(file)"
                                                    class="remove-btn-preview">
                                                <mat-icon>delete</mat-icon>
                                                Remove
                                            </button>
                                        </div>
                                    </div>
                                </mat-expansion-panel>
                            </mat-accordion>
                        </div>

                        <!-- File Upload Section -->
                        <div class="file-upload-section">
                            <label class="file-upload-label">
                                <mat-icon>cloud_upload</mat-icon>
                                {{ data.isEditMode ? 'Upload Additional Files:' : 'Upload Field Assessment Files:' }}
                            </label>
                            <input type="file" multiple (change)="onFilesSelected($event)"
                                   accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" class="file-input">

                            <!-- New Files to Upload -->
                            <div class="selected-files" *ngIf="selectedFiles.length > 0">
                                <h6>
                                    <mat-icon>add</mat-icon>
                                    New Files to Upload:
                                </h6>
                                <div *ngFor="let file of selectedFiles" class="file-item">
                                    <mat-icon class="file-icon">{{
                                            getFileIcon({
                                                name: file.name,
                                                type: file.type
                                            })
                                        }}
                                    </mat-icon>
                                    <span class="file-name">{{ file.name }}</span>
                                    <span class="file-size">{{ formatFileSize(file.size) }}</span>
                                    <button type="button" mat-icon-button color="warn" (click)="removeFile(file)"
                                            title="Remove" class="remove-file">
                                        <mat-icon>close</mat-icon>
                                    </button>
                                </div>
                            </div>
                        </div>

                        <mat-form-field appearance="outline" class="full-width">
                            <mat-label>Field Visit Summary</mat-label>
                            <textarea matInput [(ngModel)]="assessmentNotes"
                                      placeholder="Write a summary of what was observed during the field assessment..."
                                      rows="6"></textarea>
                        </mat-form-field>
                    </div>
                </mat-tab>

                <!-- Rental Calculation Tab -->
                <mat-tab label="Annual Rental Calculation">
                    <div class="tab-content">
                        <div class="rental-info">
                            <h4>💰 Calculate Annual Rental Fee</h4>
                            <p>Calculate rental fee based on water quantity and approved government rate</p>
                            <p><strong>Formula:</strong> Annual Rental = Quantity × Rate × 365 days</p>
                        </div>

                        <div class="rental-form">
                            <mat-form-field appearance="outline">
                                <mat-label>Water Quantity (m³ per day)</mat-label>
                                <input matInput type="number" [(ngModel)]="rentalQuantity"
                                       (input)="calculateRental()" placeholder="e.g., 1000">
                                <mat-hint>Enter daily water quantity in cubic meters</mat-hint>
                            </mat-form-field>

                            <mat-form-field appearance="outline">
                                <mat-label>Rate (MWK per m³ per day)</mat-label>
                                <input matInput type="number" [(ngModel)]="rentalRate"
                                       (input)="calculateRental()" placeholder="e.g., 50">
                                <mat-hint>Government approved rate per cubic meter per day</mat-hint>
                            </mat-form-field>
                        </div>

                        <div class="calculation-result" *ngIf="calculatedRental > 0">
                            <h4>📊 Calculation Summary:</h4>
                            <div class="calc-breakdown">
                                <div class="calc-row">
                                    <span>Daily Quantity:</span>
                                    <span>{{ rentalQuantity?.toLocaleString() }} m³</span>
                                </div>
                                <div class="calc-row">
                                    <span>Rate per m³:</span>
                                    <span>MWK {{ rentalRate?.toLocaleString() }}</span>
                                </div>
                                <div class="calc-row">
                                    <span>Days per Year:</span>
                                    <span>365</span>
                                </div>
                                <div class="calc-row total">
                                    <span><strong>Annual Rental:</strong></span>
                                    <span><strong>MWK {{ calculatedRental?.toLocaleString() }}</strong></span>
                                </div>
                            </div>
                        </div>
                    </div>
                </mat-tab>

                <!-- Schedule Tab -->
                <mat-tab>
                    <ng-template mat-tab-label>
                        <mat-icon>schedule</mat-icon>
                        Schedule
                    </ng-template>
                    <div class="tab-content">
                        <div class="schedule-info">
                            <h4>
                                <mat-icon>person</mat-icon>
                                Recommend for Licensing Manager
                            </h4>
                            <p>Propose review date for Licensing Manager</p>
                        </div>

                        <div class="application-summary">
                            <h4>
                                <mat-icon>summarize</mat-icon>
                                Application Summary
                            </h4>
                            <div class="summary-grid">
                                <div class="summary-item">
                                    <span class="label">Applicant:</span>
                                    <span class="value">{{ data.application.applicantName }}</span>
                                </div>
                                <div class="summary-item">
                                    <span class="label">License Type:</span>
                                    <span class="value">{{ data.application.licenseType }}</span>
                                </div>
                                <div class="summary-item" *ngIf="calculatedRental > 0">
                                    <span class="label">Calculated Rental:</span>
                                    <span class="value">MWK {{ calculatedRental?.toLocaleString() }}</span>
                                </div>
                            </div>
                        </div>

                        <mat-form-field appearance="outline" class="full-width">
                            <mat-label>Recommended Review Date</mat-label>
                            <input matInput [matDatepicker]="picker" [(ngModel)]="recommendedDate">
                            <mat-datepicker-toggle matSuffix [for]="picker"></mat-datepicker-toggle>
                            <mat-datepicker #picker></mat-datepicker>
                            <mat-hint>When should the Licensing Manager review this application?</mat-hint>
                        </mat-form-field>

                        <mat-form-field appearance="outline" class="full-width">
                            <mat-label>Internal Recommendation Notes</mat-label>
                            <textarea matInput [(ngModel)]="scheduleNotes"
                                      placeholder="Add any internal comments or recommendations for the Licensing Manager..."
                                      rows="4"></textarea>
                        </mat-form-field>
                    </div>
                </mat-tab>
            </mat-tab-group>
        </mat-dialog-content>

        <mat-dialog-actions align="end">
            <button mat-button (click)="onCancel()">
                <mat-icon>close</mat-icon>
                Cancel
            </button>
            <button mat-raised-button color="primary" (click)="onSubmit()"
                    [disabled]="!isFormValid() || isSubmitting">
                <mat-icon *ngIf="!isSubmitting">{{ data.isEditMode ? 'save' : 'send' }}</mat-icon>
                <mat-icon *ngIf="isSubmitting" class="spinning">refresh</mat-icon>
                <span *ngIf="!isSubmitting">{{ data.isEditMode ? 'Save Changes' : 'Submit for Manager Approval' }}</span>
                <span *ngIf="isSubmitting">{{ data.isEditMode ? 'Saving...' : 'Submitting...' }}</span>
            </button>
        </mat-dialog-actions>

        <!-- Edit Mode Information -->
        <div *ngIf="data.isEditMode" class="edit-mode-info">
            <div class="info-content">
                <mat-icon>info</mat-icon>
                <div class="info-text">
                    <strong>Save Changes:</strong> Your updates will be saved and the application will automatically
                    proceed to the next stage in the workflow.
                </div>
            </div>
        </div>
    `,
    styles: [`
      .application-info {
        background: #f8f9fa;
        padding: 15px;
        border-radius: 6px;
        margin-bottom: 20px;
      }

      .application-info h4 {
        margin: 0 0 5px 0;
        color: #333;
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .application-info p {
        margin: 5px 0 0 0;
        color: #666;
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .edit-mode-indicator {
        background: #e3f2fd;
        color: #1976d2;
        padding: 8px 12px;
        border-radius: 4px;
        margin-top: 10px;
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 14px;
      }

      .mat-mdc-tab-label {
        display: flex !important;
        align-items: center !important;
        gap: 8px !important;
      }

      .tab-content {
        padding: 20px 0;
        min-height: 300px;
      }

      .full-width {
        width: 100%;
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

      .file-upload-section {
        margin-bottom: 20px;
      }

      .file-upload-label {
        display: flex;
        align-items: center;
        gap: 8px;
        font-weight: 500;
        color: #333;
        margin-bottom: 8px;
        font-size: 14px;
      }

      .file-input {
        width: 100%;
        padding: 10px;
        border: 1px solid #ddd;
        border-radius: 4px;
        font-size: 14px;
      }

      .selected-files {
        margin-top: 15px;
      }

      .selected-files h6 {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: 0 0 10px 0;
        color: #0056b3;
        font-size: 14px;
      }

      .file-item {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 8px 12px;
        background: #f8f9fa;
        border: 1px solid #e9ecef;
        border-radius: 4px;
        margin-bottom: 5px;
        font-size: 14px;
      }

      .file-item .file-icon {
        color: #666;
        font-size: 18px;
      }

      .file-item .file-name {
        flex: 1;
        font-weight: 500;
      }

      .file-item .file-size {
        color: #888;
        font-size: 12px;
      }

      .remove-file {
        margin-left: auto;
      }

      /* Existing Files Styles */
      .existing-files-section {
        background: #e8f4fd;
        border: 1px solid #bee5eb;
        border-radius: 6px;
        padding: 15px;
        margin-bottom: 20px;
      }

      .existing-files-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 15px;
      }

      .existing-files-header h5 {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: 0;
        color: #0c5460;
        font-size: 16px;
      }

      .remove-all-btn {
        font-size: 12px;
      }

      /* File Preview Accordion Styles */
      .file-preview-accordion {
        background: transparent;
      }

      .file-expansion-panel {
        background: white;
        border: 1px solid #b8daff;
        border-radius: 8px !important;
        margin-bottom: 8px;
        overflow: hidden;
      }

      .file-expansion-panel:last-child {
        margin-bottom: 0;
      }

      ::ng-deep .file-expansion-panel .mat-expansion-panel-header {
        padding: 12px 16px;
        background: #f8f9fa;
        border-bottom: 1px solid #e9ecef;
      }

      ::ng-deep .file-expansion-panel .mat-expansion-panel-content .mat-expansion-panel-body {
        padding: 16px;
      }

      /* Panel Header Styles */
      .file-title-container {
        display: flex;
        align-items: center;
        gap: 12px;
        flex: 1;
      }

      .file-title-container .file-icon {
        color: #666;
        font-size: 20px;
      }

      .file-title-container .file-name {
        font-weight: 500;
        color: #333;
        flex: 1;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .file-description {
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 2px;
      }

      .file-description .file-size {
        font-size: 11px;
        color: #666;
      }

      .file-description .file-type {
        font-size: 12px;
        color: #0056b3;
        font-weight: 500;
      }

      /* File Preview Content Styles */
      .file-preview-content {
        display: flex;
        flex-direction: column;
        gap: 16px;
      }

      /* Image Preview */
      .image-preview {
        display: flex;
        justify-content: center;
        background: #f8f9fa;
        border-radius: 8px;
        padding: 16px;
      }

      .preview-image {
        max-width: 100%;
        max-height: 300px;
        border-radius: 8px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      }

      /* PDF Preview */
      .pdf-preview {
        position: relative;
      }

      .pdf-frame {
        width: 100%;
        height: 400px;
        border-radius: 8px;
        border: 1px solid #ddd;
      }

      .pdf-fallback {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 20px;
        background: #f8f9fa;
        border-radius: 8px;
        color: #666;
      }

      .pdf-fallback mat-icon {
        font-size: 24px;
        color: #dc3545;
      }

      /* Document Preview */
      .document-preview {
        background: #f8f9fa;
        border-radius: 8px;
        padding: 20px;
      }

      .document-info {
        display: flex;
        align-items: center;
        gap: 16px;
      }

      .document-info .large-icon {
        font-size: 48px;
        color: #666;
      }

      .document-details h6 {
        margin: 0 0 8px 0;
        font-size: 16px;
        font-weight: 500;
        color: #333;
      }

      .document-details p {
        margin: 4px 0;
        font-size: 14px;
        color: #666;
      }

      .file-size-detail {
        font-size: 12px !important;
        color: #999 !important;
      }

      /* File Actions in Preview */
      .file-actions-preview {
        display: flex;
        gap: 12px;
        justify-content: flex-end;
        border-top: 1px solid #e9ecef;
        padding-top: 16px;
        margin-top: 16px;
      }

      .download-btn-preview, .remove-btn-preview {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 8px 16px;
      }

      /* Edit Mode Information */
      .edit-mode-info {
        background: #f3e5f5;
        border: 1px solid #e1bee7;
        border-radius: 6px;
        margin: 16px 24px;
        padding: 12px 16px;
      }

      .edit-mode-info .info-content {
        display: flex;
        align-items: flex-start;
        gap: 12px;
      }

      .edit-mode-info .info-content mat-icon {
        color: #7b1fa2;
        font-size: 20px;
        margin-top: 2px;
      }

      .edit-mode-info .info-text {
        color: #4a148c;
        font-size: 14px;
        line-height: 1.4;
      }

      .edit-mode-info .info-text strong {
        color: #6a1b9a;
      }

      .spinning {
        animation: spin 1s linear infinite;
      }

      @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }

      .rental-form {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 16px;
        margin-bottom: 20px;
      }

      .assessment-info, .rental-info, .schedule-info {
        background: #f8f9fa;
        padding: 15px;
        border-radius: 6px;
        margin-bottom: 20px;
        border-left: 4px solid #007bff;
      }

      .assessment-info h4, .rental-info h4, .schedule-info h4 {
        margin: 0 0 10px 0;
        color: #0056b3;
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .assessment-info p, .rental-info p, .schedule-info p {
        margin: 5px 0;
        color: #666;
        font-size: 14px;
      }

      .calculation-result {
        background: #e7f3ff;
        padding: 20px;
        border-radius: 8px;
        border-left: 4px solid #28a745;
        margin-top: 20px;
      }

      .calculation-result h4 {
        margin: 0 0 15px 0;
        color: #155724;
      }

      .calc-breakdown {
        background: white;
        padding: 15px;
        border-radius: 6px;
        margin-top: 10px;
      }

      .calc-row {
        display: flex;
        justify-content: space-between;
        padding: 8px 0;
        border-bottom: 1px solid #f0f0f0;
      }

      .calc-row.total {
        border-top: 2px solid #28a745;
        border-bottom: none;
        margin-top: 10px;
        padding-top: 15px;
        font-size: 16px;
      }

      .application-summary {
        background: #fff3cd;
        padding: 15px;
        border-radius: 6px;
        margin-bottom: 20px;
        border-left: 4px solid #ffc107;
      }

      .application-summary h4 {
        margin: 0 0 15px 0;
        color: #856404;
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .summary-grid {
        display: grid;
        gap: 10px;
      }

      .summary-item {
        display: flex;
        justify-content: space-between;
        padding: 5px 0;
      }

      .summary-item .label {
        font-weight: 500;
        color: #666;
      }

      .summary-item .value {
        font-weight: 600;
        color: #333;
      }
    `]
})
export class AssessmentDialogComponent implements OnInit {
    selectedFiles: File[] = [];
    existingFiles: any[] = [];
    env = environment
    filesToRemove: string[] = [];
    assessmentNotes: string = '';
    rentalQuantity: number = 0;
    rentalRate: number = 0;
    calculatedRental: number = 0;
    recommendedDate: Date | null = null;
    scheduleNotes: string = '';
    isSubmitting: boolean = false;

    constructor(
        public dialogRef: MatDialogRef<AssessmentDialogComponent>,
        @Inject(MAT_DIALOG_DATA) public data: {
            application: any,
            existingAssessment?: any,
            isEditMode?: boolean
        },
        private sanitizer: DomSanitizer
    ) {
    }

    ngOnInit() {
        // If in edit mode, prefill the form with existing data
        if (this.data.isEditMode && this.data.existingAssessment) {
            console.log('Prefilling form with existing assessment:', this.data.existingAssessment);
            this.prefillFormData();
        }
    }

    private prefillFormData() {
        const assessment = this.data.existingAssessment;

        this.assessmentNotes = assessment.assessmentNotes || assessment.notes || '';
        this.rentalQuantity = assessment.rentalQuantity || assessment.quantity || 0;
        this.rentalRate = assessment.rentalRate || assessment.rate || 0;
        this.calculatedRental = assessment.calculatedRental || assessment.calculatedAmount || 0;
        this.scheduleNotes = assessment.scheduleNotes || assessment.managerNotes || '';

        // Handle date conversion
        if (assessment.recommendedDate || assessment.recommendedScheduleDate) {
            const dateStr = assessment.recommendedDate || assessment.recommendedScheduleDate;
            this.recommendedDate = new Date(dateStr);
        }

        // Handle existing files
        if (assessment.files && Array.isArray(assessment.files)) {
            this.existingFiles = assessment.files.map((file: any) => ({
                id: file.id || file.fileId,
                name: file.fileName || file.name,
                url: this.buildFileUrl(file.fileUrl || file.url, file.id || file.fileId),
                size: file.fileSize || file.size,
                type: file.fileType || file.type || 'application/octet-stream',
                originalPath: file.originalPath || file.name // Store original path for backend
            }));
        }
    }

    onFilesSelected(event: any) {
        const files = Array.from(event.target.files) as File[];
        this.selectedFiles = [...this.selectedFiles, ...files];
    }

    removeFile(fileToRemove: File) {
        this.selectedFiles = this.selectedFiles.filter(file => file !== fileToRemove);
    }

    removeExistingFile(file: any) {
        // Add to files to remove list
        this.filesToRemove.push(file.id);
        // Remove from existing files display
        this.existingFiles = this.existingFiles.filter(f => f.id !== file.id);
    }

    removeAllFiles() {
        // Mark all existing files for removal
        this.filesToRemove = [...this.filesToRemove, ...this.existingFiles.map(f => f.id)];
        this.existingFiles = [];
        // Clear new files
        this.selectedFiles = [];
    }

    buildFileUrl(originalUrl: string, fileId: string): string {        // Build the final URL
        return `${environment.apiURL}/${originalUrl.replace('/api/nwra-apis/ewaterpermit-ws/v1/', '')}`;

    }

    downloadExistingFile(file: any) {
        if (file.url) {
            window.open(file.url, '_blank');
        }
    }

    getFileIcon(file: any): string {
        if (file.type || file.name) {
            const fileName = file.name || '';
            const fileType = file.type || '';

            if (fileType.includes('pdf') || fileName.toLowerCase().endsWith('.pdf')) {
                return 'picture_as_pdf';
            } else if (fileType.includes('image') || fileName.match(/\.(jpg|jpeg|png|gif)$/i)) {
                return 'image';
            } else if (fileType.includes('document') || fileName.match(/\.(doc|docx)$/i)) {
                return 'description';
            } else {
                return 'attach_file';
            }
        }
        return 'attach_file';
    }

    formatFileSize(bytes: number): string {
        if (!bytes) return '';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
    }

    // File type detection methods
    isImageFile(file: any): boolean {
        const fileName = file.name || '';
        const fileType = file.type || '';
        return fileType.includes('image') || fileName.match(/\.(jpg|jpeg|png|gif|bmp|webp)$/i) != null;
    }

    isPDFFile(file: any): boolean {
        const fileName = file.name || '';
        const fileType = file.type || '';
        return fileType.includes('pdf') || fileName.toLowerCase().endsWith('.pdf');
    }

    isDocumentFile(file: any): boolean {
        const fileName = file.name || '';
        const fileType = file.type || '';
        return fileType.includes('document') || fileName.match(/\.(doc|docx|txt|rtf)$/i) != null;
    }

    getFileTypeDisplay(file: any): string {
        if (this.isImageFile(file)) return 'Image';
        if (this.isPDFFile(file)) return 'PDF';
        if (this.isDocumentFile(file)) return 'Document';

        const fileName = file.name || '';
        const extension = fileName.split('.').pop()?.toUpperCase();
        return extension ? `${extension} File` : 'File';
    }

    getSafeUrl(url: string): SafeResourceUrl {
        return this.sanitizer.bypassSecurityTrustResourceUrl(url);
    }

    onImageError(event: any, file: any): void {
        console.warn('Failed to load image:', file.name);
        event.target.style.display = 'none';
        // Could show a placeholder or error message
    }

    calculateRental() {
        this.calculatedRental = this.rentalQuantity * this.rentalRate * 365;
    }

    isFormValid(): boolean {
        // Allow submission if there are existing files (for transfer applications) or new files selected
        let hasFiles = this.selectedFiles.length > 0 || this.existingFiles.length > 0;
        
        // For transfer applications, also check if application has assessment files
        if (!hasFiles && this.data.application.licenseType === 'TRANSFER' && 
            this.data.application.assessmentFilesUpload) {
            hasFiles = true;
        }

        return hasFiles &&
            this.assessmentNotes.trim() !== '' &&
            this.calculatedRental > 0 &&
            this.recommendedDate !== null;
    }

    onCancel() {
        this.dialogRef.close();
    }

    onSubmit() {
        if (this.isSubmitting || !this.isFormValid()) return;

        this.isSubmitting = true;
        
        // For transfer applications, check if application has assessment files
        let existingFilePaths = null;
        if (this.existingFiles.length > 0 && this.selectedFiles.length === 0) {
            existingFilePaths = this.existingFiles.map(f => f.name).join(',');
        } else if (this.data.application.licenseType === 'TRANSFER' && 
                   this.data.application.assessmentFilesUpload && 
                   this.selectedFiles.length === 0) {
            // Use assessment files from transfer application
            existingFilePaths = this.data.application.assessmentFilesUpload;
        }
        
        const result = {
            action: this.data.isEditMode ? 'update' : 'submit',
            files: this.selectedFiles,
            filesToRemove: this.filesToRemove,
            assessmentNotes: this.assessmentNotes,
            rentalQuantity: this.rentalQuantity,
            rentalRate: this.rentalRate,
            calculatedRental: this.calculatedRental,
            recommendedDate: this.recommendedDate,
            scheduleNotes: this.scheduleNotes,
            hasExistingFiles: this.existingFiles.length > 0,
            existingFilePaths: existingFilePaths
        };
        this.dialogRef.close(result);
    }

}
