import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-application-details-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule, MatTabsModule],
  template: `
    <div class="application-details-dialog">
      <h2 mat-dialog-title>Application Details</h2>
      
      <mat-dialog-content class="dialog-content">
        <mat-tab-group dynamicHeight>
          <mat-tab label="Basic Information">
            <div class="details-grid">
              <div class="detail-section">
                <h4>Basic Information</h4>
                <div class="detail-row">
                  <span class="label">Application ID:</span>
                  <span class="value">{{ data.application.id }}</span>
                </div>
                <div class="detail-row">
                  <span class="label">Applicant:</span>
                  <span class="value">{{ data.application.applicantName || data.application.clientName }}</span>
                </div>
                <div class="detail-row">
                  <span class="label">License Type:</span>
                  <span class="value">{{ data.application.licenseType || 'Surface Water Permit' }}</span>
                </div>
                <div class="detail-row">
                  <span class="label">Status:</span>
                  <span class="value">
                    <span class="status-badge" [style.background-color]="getStatusColor(data.application.status)">
                      {{ getStatusText(data.application.status) }}
                    </span>
                  </span>
                </div>
                <div class="detail-row">
                  <span class="label">Application Date:</span>
                  <span class="value">{{ formatDate(data.application.applicationDate) }}</span>
                </div>
                <div class="detail-row" *ngIf="data.application.applicationPriority">
                  <span class="label">Priority:</span>
                  <span class="value">
                    <span class="priority-badge"
                          [style.background-color]="data.application.applicationPriority === 'EMERGENCY' ? '#dc2626' : '#16a34a'"
                          [style.color]="'white'"
                          [style.padding]="'4px 12px'"
                          [style.border-radius]="'12px'"
                          [style.font-size]="'12px'"
                          [style.font-weight]="'600'">
                      {{ data.application.applicationPriority }}
                    </span>
                  </span>
                </div>
              </div>

              <!-- Emergency Application Details Section -->
              <div *ngIf="data.application.applicationPriority === 'EMERGENCY'" class="detail-section" style="border-left: 4px solid #dc2626; background-color: #fef2f2; padding: 16px;">
                <h4 style="color: #dc2626; margin-bottom: 12px;">⚠️ Emergency Application</h4>
                <div class="detail-row" *ngIf="data.application.emergencyReason">
                  <span class="label">Emergency Reason:</span>
                  <span class="value">{{ data.application.emergencyReason }}</span>
                </div>
                <div class="detail-row" *ngIf="data.application.emergencyJustificationFile">
                  <span class="label">Supporting Document:</span>
                  <span class="value">
                    <a [href]="getEmergencyFileUrl(data.application.emergencyJustificationFile)"
                       target="_blank"
                       style="color: #2563eb; text-decoration: underline; cursor: pointer;">
                      📎 View Emergency Document
                    </a>
                  </span>
                </div>
                <div class="detail-row" *ngIf="data.application.emergencySubmittedDate">
                  <span class="label">Emergency Submitted:</span>
                  <span class="value">{{ formatDate(data.application.emergencySubmittedDate) }}</span>
                </div>
              </div>

              <div *ngIf="data.application.applicationMetadata?.applicationType && data.application.applicationMetadata.applicationType.toLowerCase()!=='variation' && data.application.applicationMetadata.applicationType.toLowerCase()!=='transfer'" class="detail-section">
                <h4>Payment Information</h4>
                <h6>Application Payment</h6>
                <div class="detail-row">
                  <span class="label">Amount Due:</span>
                  <span class="value">{{ formatCurrency(data.application.paymentStatus?.amount || data.application.applicationFees || 0) }}</span>
                </div>
                <div class="detail-row">
                  <span class="label">Payment Status:</span>
                  <span class="value">
                    <span class="payment-badge" [style.color]="getPaymentStatusColor(data.application.paymentStatus?.status)">
                      {{ (data.application.status.toLowerCase()=="approved")?"Paid": getPaymentStatusText(data.application.paymentStatus?.status) }}
                    </span>
                  </span>
                </div>
                <div *ngIf="data.application.status?.toLowerCase() === 'approved'">
                  <h6>License Payment</h6>

                  <div class="detail-row">
                    <span class="label">Amount Due:</span>
                    <span class="value">
              {{ formatCurrency(data.application.licenseFeeStatus?.amount || data.application.licenseFee || 0) }}
            </span>
                          </div>
        
                          <div class="detail-row">
                            <span class="label">Payment Status:</span>
                            <span class="value">
              <span class="payment-badge"
                    [style.color]="getPaymentStatusColor(data.application.licenseFeeStatus?.status)">
                {{ getPaymentStatusText(data.application.licenseFeeStatus?.status) }}
              </span>
            </span>
                          </div>
                        </div>

              </div>
              


              
              
              
<!--              <div class="detail-section" *ngIf="data.application.comments">-->
<!--                <h4>Comments</h4>-->
<!--                <div class="comments-section">-->
<!--                  <p>{{ data.application.comments }}</p>-->
<!--                </div>-->
<!--              </div>-->
            </div>
          </mat-tab>
          
          <mat-tab label="Client Information">
            <div class="details-grid" *ngIf="clientInfo">
              <div class="detail-section">
                <h4>Client Details</h4>
                <div class="detail-row" *ngFor="let item of getClientInfoItems()">
                  <span class="label">{{ formatLabel(item.key) }}:</span>
                  <span class="value">{{ item.value }}</span>
                </div>
              </div>
            </div>
            <div class="empty-state" *ngIf="!clientInfo">
              <p>No client information available</p>
            </div>
          </mat-tab>
          
          <mat-tab label="Location Information">
            <div class="details-grid" *ngIf="locationInfo">
              <div class="detail-section">
                <h4>Location Details</h4>
                <div class="detail-row" *ngFor="let item of getLocationInfoItems()">
                  <span class="label">{{ formatLabel(item.key) }}:</span>
                  <span class="value">{{ item.value }}</span>
                </div>
              </div>
            </div>
            <div class="empty-state" *ngIf="!locationInfo">
              <p>No location information available</p>
            </div>
          </mat-tab>
          
          <mat-tab [label]="getFormSpecificTabLabel()">
            <div class="details-grid" *ngIf="formSpecificData">
              <div class="detail-section">
                <h4>{{ getFormSpecificTabLabel() }}</h4>
                <div class="detail-row" *ngFor="let item of getFormSpecificItems()">
                  <span class="label">{{ item.key }}:</span>
                  <span class="value">{{ item.value }}</span>
                </div>
              </div>
            </div>
            <div class="empty-state" *ngIf="!formSpecificData">
              <p>No form-specific information available</p>
            </div>
          </mat-tab>
        </mat-tab-group>
      </mat-dialog-content>

      <mat-dialog-actions>
        <button mat-raised-button color="primary" (click)="onClose()">Close</button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .application-details-dialog {
      min-width: 700px;
      max-width: 900px;
    }
    
    ::ng-deep .mat-mdc-tab-body-wrapper {
      padding: 16px 0;
    }
    
    .empty-state {
      padding: 24px;
      text-align: center;
      color: #666;
      font-style: italic;
    }
    
    .details-grid {
      display: grid;
      gap: 24px;
    }
    
    .detail-section {
      padding: 16px;
      border: 1px solid #e0e0e0;
      border-radius: 8px;
    }
    
    .detail-section h4 {
      margin: 0 0 16px 0;
      color: #1976d2;
      font-weight: 600;
    }
    
    .detail-row {
      display: flex;
      justify-content: space-between;
      margin-bottom: 12px;
      padding: 8px 0;
      border-bottom: 1px solid #f5f5f5;
    }
    
    .detail-row:last-child {
      border-bottom: none;
      margin-bottom: 0;
    }
    
    .label {
      font-weight: 500;
      color: #666;
      min-width: 150px;
    }
    
    .value {
      font-weight: 400;
      color: #333;
      text-align: right;
      flex: 1;
    }
    
    .status-badge {
      padding: 4px 8px;
      border-radius: 12px;
      color: white;
      font-size: 12px;
      font-weight: 500;
    }
    
    .payment-badge {
      font-weight: 600;
    }
    
    .comments-section {
      background: #f9f9f9;
      padding: 12px;
      border-radius: 4px;
      margin-top: 8px;
    }
    
    .comments-section p {
      margin: 0;
      line-height: 1.5;
    }
    
    mat-dialog-actions {
      padding: 16px 24px;
      margin: 0;
      display: flex;
      justify-content: center;
      border-top: 1px solid #e0e0e0;
    }

    mat-dialog-actions button {
      margin: 0 8px;
    }
  `]
})
export class ApplicationDetailsDialogComponent implements OnInit {
  clientInfo: any = null;
  locationInfo: any = null;
  applicationMetadata: any = null;
  formSpecificData: any = null;
  applicationType: string = '';

  constructor(
    public dialogRef: MatDialogRef<ApplicationDetailsDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { application: any }
  ) {}
  
  ngOnInit(): void {
    this.parseJsonData();
  }
  
  parseJsonData(): void {
    try {
      if (this.data.application.clientInfo) {
        this.clientInfo = typeof this.data.application.clientInfo === 'string'
          ? JSON.parse(this.data.application.clientInfo)
          : this.data.application.clientInfo;
      }
      
      if (this.data.application.locationInfo) {
        this.locationInfo = typeof this.data.application.locationInfo === 'string'
          ? JSON.parse(this.data.application.locationInfo)
          : this.data.application.locationInfo;
      }
      
      if (this.data.application.applicationMetadata) {
        this.applicationMetadata = typeof this.data.application.applicationMetadata === 'string'
          ? JSON.parse(this.data.application.applicationMetadata)
          : this.data.application.applicationMetadata;
        this.applicationType = this.applicationMetadata?.applicationType || '';
      }
      
      if (this.data.application.formSpecificData) {
        this.formSpecificData = typeof this.data.application.formSpecificData === 'string'
          ? JSON.parse(this.data.application.formSpecificData)
          : this.data.application.formSpecificData;
        console.log('Form Specific Data:', this.formSpecificData);
      }
    } catch (error) {
      console.error('Error parsing JSON data:', error);
    }
  }
  
  getClientInfoItems(): {key: string, value: any}[] {
    if (!this.clientInfo) return [];
    return Object.entries(this.clientInfo)
      .filter(([_, value]) => value !== null && value !== undefined)
      .map(([key, value]) => ({ 
        key, 
        value: this.formatComplexValue(value)
      }));
  }
  
  getLocationInfoItems(): {key: string, value: any}[] {
    if (!this.locationInfo) return [];
    return Object.entries(this.locationInfo)
      .filter(([_, value]) => value !== null && value !== undefined)
      .map(([key, value]) => ({ 
        key, 
        value: this.formatComplexValue(value)
      }));
  }
  
  getFormSpecificItems(): {key: string, value: any}[] {
    if (!this.formSpecificData) return [];
    
    // Fields to exclude from display (internal or redundant fields)
    const excludeFields = [
      'formType', 'submissionTimestamp', 'license_type_id', 'licenseTypeId', 
      'applicationType', 'lastHandledByUserId', 'originalLicenseId'
    ];
    
    return Object.entries(this.formSpecificData)
      .filter(([key, value]) => 
        value !== null && 
        value !== undefined && 
        value !== '' && 
        !excludeFields.includes(key)
      )
      .map(([key, value]) => ({ 
        key: this.formatLabel(key), 
        value: this.formatComplexValue(value)
      }));
  }
  
  getFormSpecificTabLabel(): string {
    switch (this.applicationType?.toLowerCase()) {
      case 'surface_water': return 'Surface Water Details';
      case 'ground_water': return 'Ground Water Details';
      case 'effluent_discharge': return 'Effluent Discharge Details';
      case 'drilling_construction': return 'Drilling Details';
      case 'bore_completion': return 'Borehole Details';
      case 'transfer': return 'Transfer Details';
      case 'renewal': return 'Renewal Details';
      case 'variation': return 'Variation Details';
      default: return 'Form Specific Data';
    }
  }
  
  formatLabel(key: string): string {
    return key
      .replace(/([A-Z])/g, ' $1') // Insert space before capital letters
      .replace(/([a-z])([A-Z])/g, '$1 $2') // Insert space between camelCase
      .replace(/_/g, ' ') // Replace underscores with spaces
      .replace(/^./, str => str.toUpperCase()); // Capitalize first letter
  }
  
  formatComplexValue(value: any): string {
    if (value === null || value === undefined) {
      return 'Not specified';
    }
    
    // Handle signature/image data
    if (typeof value === 'string' && value.startsWith('data:image/')) {
      return '[Digital Signature Provided]';
    }
    
    // Handle arrays
    if (Array.isArray(value)) {
      if (value.length === 0) return 'None';
      
      // For simple arrays of strings/numbers
      if (typeof value[0] !== 'object') {
        return value.join(', ');
      }
      
      // For arrays of objects
      return value.length + ' items';
    }
    
    // Handle objects
    if (typeof value === 'object') {
      return 'Complex data';
    }
    
    // Handle dates that look like timestamps
    if (typeof value === 'number' && value > 1000000000000) {
      return new Date(value).toLocaleDateString();
    }
    
    // Handle boolean values
    if (typeof value === 'boolean') {
      return value ? 'Yes' : 'No';
    }
    
    // Return simple values as is
    return value.toString();
  }

  onClose(): void {
    this.dialogRef.close();
  }

  getEmergencyFileUrl(filePath: string): string {
    if (!filePath) return '';

    // If it's already a full URL, return it
    if (filePath.startsWith('http://') || filePath.startsWith('https://')) {
      return filePath;
    }

    // Normalize path - replace backslashes with forward slashes (Windows compatibility)
    const normalizedPath = filePath.replace(/\\/g, '/');

    // Construct URL: environment.apiURL + normalized file path
    // Example: http://localhost:8080/api/nwra-apis/ewaterpermit-ws/v1/uploads/emergency/{id}/file.pdf
    return `${environment.apiURL}/${normalizedPath}`;
  }

  getStatusColor(status: string): string {
    switch (status?.toLowerCase()) {
      case 'submitted': return '#28a745';
      case 'under_review': return '#ffc107';
      case 'approved': return '#007bff';
      case 'rejected': return '#dc3545';
      case 'paid': return '#28a745';
      case 'pending': return '#6c757d';
      default: return '#6c757d';
    }
  }

  getStatusText(status: string): string {
    switch (status?.toLowerCase()) {
      case 'submitted': return 'Submitted';
      case 'under_review': return 'Under Review';
      case 'approved': return 'Approved';
      case 'rejected': return 'Rejected';
      case 'paid': return 'Paid';
      case 'pending': return 'Pending Payment';
      default: return status || 'Unknown';
    }
  }

  getPaymentStatusColor(status: string): string {
    switch (status?.toLowerCase()) {
      case 'awaiting_approval': return '#0000FF';
      case 'paid': return '#28a745';
      case 'completed': return '#28a745';
      case 'pending': return '#9c640c';
      case 'rejected': return '#dc3545';
      case 'failed': return '#dc3545';
      default: return '#6c757d';
    }
  }

  getPaymentStatusText(status: string): string {
    switch (status?.toLowerCase()) {
      case 'awaiting_approval': return 'Awaiting Approval';
      case 'paid': return 'Paid';
      case 'completed': return 'Completed';
      case 'pending': return 'Pending';
      case 'rejected': return 'Rejected';
      case 'failed': return 'Failed';
      default: return status || 'Pending';
    }
  }

  formatDate(dateString: string): string {
    if (!dateString) return 'N/A';
    
    let date: Date;
    if (dateString.includes('-') && dateString.length === 10) {
      date = new Date(dateString);
    } else if (dateString.includes(' ')) {
      date = new Date(dateString);
    } else {
      date = new Date(dateString);
    }
    
    return date.toLocaleDateString('en-US', {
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