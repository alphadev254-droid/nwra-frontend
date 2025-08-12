import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

export interface RenewalConfirmationData {
  applications: any[];
  count: number;
}

@Component({
  selector: 'app-renewal-confirmation-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule],
  template: `
    <div class="renewal-dialog-container">
      <div class="renewal-dialog-header">
        <div class="header-info">
          <mat-icon class="renewal-icon">autorenew</mat-icon>
          <div class="header-title">
            <h2>Confirm Renewal</h2>
            <p class="header-subtitle">{{ data.count }} application(s) selected for renewal</p>
          </div>
        </div>
      </div>
      
      <mat-dialog-content class="renewal-dialog-content">
        <div class="renewal-info">
          <div class="info-card">
            <mat-icon class="info-icon">info</mat-icon>
            <div class="info-content">
              <h4>What happens when you renew?</h4>
              <ul>
                <li>A new application will be created for each selected license</li>
                <li>The new applications will be based on your current license details</li>
                <li>You'll need to review and update any information before submission</li>
                <li>Renewal fees will apply for each application</li>
              </ul>
            </div>
          </div>

          <div class="applications-list">
            <h4>Applications to be renewed:</h4>
            <div class="app-list">
              <div *ngFor="let app of data.applications" class="app-item">
                <div class="app-info">
                  <div class="app-type">{{ app.licenseType || 'Water Permit Application' }}</div>
                  <div class="app-details">
                    <span class="app-id">#{{ app.id?.substring(0, 8) || 'N/A' }}...</span>
                    <span class="app-applicant">{{ app.applicantName || app.clientName }}</span>
                  </div>
                </div>
                <div class="renewal-status">
                  <mat-icon class="status-icon">check_circle</mat-icon>
                  <span>Ready for Renewal</span>
                </div>
              </div>
            </div>
          </div>

          <div class="renewal-fees">
            <h4>Estimated Renewal Fees:</h4>
            <div class="fee-breakdown">
              <div class="fee-item">
                <span>Application Fee (per license)</span>
                <span class="fee-amount">MWK 5,000.00</span>
              </div>
              <div class="fee-item">
                <span>Total for {{ data.count }} license(s)</span>
                <span class="fee-total">MWK {{ formatTotalFee() }}</span>
              </div>
            </div>
          </div>
        </div>
      </mat-dialog-content>
      
      <mat-dialog-actions class="renewal-dialog-actions">
        <button mat-button (click)="cancel()">
          <mat-icon>cancel</mat-icon>
          Cancel
        </button>
        <button mat-raised-button color="primary" (click)="confirm()">
          <mat-icon>autorenew</mat-icon>
          Proceed with Renewal
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .renewal-dialog-container {
      width: 100%;
      max-width: 550px;
    }

    .renewal-dialog-header {
      padding: 1.5rem;
      border-bottom: 1px solid #e5e7eb;
      background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%);
    }

    .header-info {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .renewal-icon {
      font-size: 32px !important;
      width: 32px !important;
      height: 32px !important;
      color: #16a34a !important;
    }

    .header-title h2 {
      margin: 0;
      font-size: 1.25rem;
      font-weight: 600;
      color: #1f2937;
    }

    .header-subtitle {
      margin: 0.25rem 0 0 0;
      font-size: 0.875rem;
      color: #6b7280;
    }

    .renewal-dialog-content {
      padding: 1.5rem;
      max-height: 500px;
    }

    .info-card {
      background: #fef3c7;
      border: 1px solid #f59e0b;
      border-radius: 8px;
      padding: 1rem;
      margin-bottom: 1.5rem;
      display: flex;
      gap: 0.75rem;
    }

    .info-icon {
      color: #f59e0b !important;
      font-size: 20px !important;
      width: 20px !important;
      height: 20px !important;
      margin-top: 0.125rem;
    }

    .info-content h4 {
      margin: 0 0 0.5rem 0;
      font-size: 0.9rem;
      font-weight: 600;
      color: #92400e;
    }

    .info-content ul {
      margin: 0;
      padding-left: 1.25rem;
    }

    .info-content li {
      margin-bottom: 0.375rem;
      color: #92400e;
      font-size: 0.875rem;
      line-height: 1.4;
    }

    .info-content li:last-child {
      margin-bottom: 0;
    }

    .applications-list h4,
    .renewal-fees h4 {
      margin: 0 0 0.75rem 0;
      font-size: 0.9rem;
      font-weight: 600;
      color: #374151;
    }

    .app-list {
      background: #f9fafb;
      border-radius: 8px;
      border: 1px solid #e5e7eb;
      margin-bottom: 1.5rem;
    }

    .app-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.75rem 1rem;
      border-bottom: 1px solid #e5e7eb;
    }

    .app-item:last-child {
      border-bottom: none;
    }

    .app-type {
      font-weight: 600;
      color: #1f2937;
      font-size: 0.875rem;
    }

    .app-details {
      display: flex;
      gap: 1rem;
      margin-top: 0.25rem;
    }

    .app-id {
      font-family: 'Courier New', monospace;
      font-size: 0.75rem;
      color: #4f46e5;
      background: #eef2ff;
      padding: 0.125rem 0.375rem;
      border-radius: 4px;
    }

    .app-applicant {
      font-size: 0.75rem;
      color: #6b7280;
    }

    .renewal-status {
      display: flex;
      align-items: center;
      gap: 0.375rem;
      color: #16a34a;
      font-size: 0.75rem;
      font-weight: 600;
    }

    .status-icon {
      font-size: 16px !important;
      width: 16px !important;
      height: 16px !important;
      color: #16a34a !important;
    }

    .renewal-fees {
      background: #1f2937;
      color: white;
      padding: 1rem;
      border-radius: 8px;
    }

    .renewal-fees h4 {
      color: white;
    }

    .fee-breakdown {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .fee-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 0.875rem;
    }

    .fee-amount {
      font-family: 'Courier New', monospace;
      font-weight: 600;
    }

    .fee-total {
      font-family: 'Courier New', monospace;
      font-weight: 700;
      font-size: 1rem;
      color: #fbbf24;
    }

    .renewal-dialog-actions {
      padding: 1rem 1.5rem;
      border-top: 1px solid #e5e7eb;
      background: #f9fafb;
      justify-content: flex-end;
      gap: 0.5rem;
    }

    @media (max-width: 600px) {
      .renewal-dialog-container {
        max-width: 95vw;
      }
      
      .app-item {
        flex-direction: column;
        align-items: flex-start;
        gap: 0.5rem;
      }
    }
  `]
})
export class RenewalConfirmationDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<RenewalConfirmationDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: RenewalConfirmationData
  ) {}

  confirm(): void {
    this.dialogRef.close(true);
  }

  cancel(): void {
    this.dialogRef.close(false);
  }

  formatTotalFee(): string {
    const totalFee = this.data.count * 5000;
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(totalFee);
  }
}