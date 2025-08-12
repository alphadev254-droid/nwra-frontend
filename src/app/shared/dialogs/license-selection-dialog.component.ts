import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { Router } from '@angular/router';

export interface LicenseSelectionData {
  licenses: any[];
  notificationService?: any;
  title?: string;
  subtitle?: string;
  filterType?: 'new' | 'renewal' | 'variation' | 'transfer' | 'all';
  showImage?: boolean;
  cardMinWidth?: number;
  descriptionLimit?: number;
}

@Component({
  selector: 'app-license-selection-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule, MatCardModule],
  template: `
    <div class="license-selection-dialog">
      <div class="license-dialog-header">
        <div class="header-info">
          <mat-icon class="header-icon">add_circle</mat-icon>
          <div class="header-title">
            <h2>{{ data.title || 'New License Application' }}</h2>
            <p class="header-subtitle">{{ data.subtitle || 'Choose the type of water permit license you want to apply for' }}</p>
          </div>
        </div>
        <button mat-icon-button (click)="close()" class="close-button">
          <mat-icon>close</mat-icon>
        </button>
      </div>
      
      <mat-dialog-content class="license-dialog-content">
        <div class="licenses-grid">
          <div *ngFor="let license of data.licenses" class="license-card-container">
            <mat-card class="license-card" (click)="selectLicense(license)">
              <mat-card-header>
                <div mat-card-avatar class="license-avatar">
                  <mat-icon>water_drop</mat-icon>
                </div>
                <mat-card-title class="license-title">{{ license.name }}</mat-card-title>
              </mat-card-header>
              
              <div class="license-image" *ngIf="data.showImage !== false">
                <img src="water04.jpg" alt="License Icon" class="license-img">
              </div>
              
              <mat-card-content>
                <p class="license-description">{{ truncateDescription(license.description) }}</p>
              </mat-card-content>
              
              <mat-card-actions class="license-actions">
                <button mat-raised-button color="primary" (click)="selectLicense(license); $event.stopPropagation()">
                  <mat-icon>play_arrow</mat-icon>
                  Apply
                </button>
                <button mat-button (click)="viewDetails(license); $event.stopPropagation()">
                  <mat-icon>info</mat-icon>
                  Details
                </button>
              </mat-card-actions>
            </mat-card>
          </div>
        </div>
        
        <div class="no-licenses" *ngIf="!data.licenses || data.licenses.length === 0">
          <mat-icon class="no-licenses-icon">info</mat-icon>
          <h3>No License Types Available</h3>
          <p>Please contact support for available license types.</p>
        </div>
      </mat-dialog-content>
      
      <mat-dialog-actions class="license-dialog-actions">
        <button mat-button (click)="close()">
          <mat-icon>cancel</mat-icon>
          Cancel
        </button>
        <button mat-stroked-button (click)="viewAllLicenses()">
          <mat-icon>view_list</mat-icon>
          View All License Types
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .license-selection-dialog {
      width: 100%;
      max-width: 900px;
      max-height: 95vh;
      display: flex;
      flex-direction: column;
    }

    .license-dialog-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      padding: 1.5rem;
      border-bottom: 1px solid #e5e7eb;
      background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%);
    }

    .header-info {
      display: flex;
      align-items: center;
      gap: 1rem;
      flex: 1;
    }

    .header-icon {
      font-size: 32px !important;
      width: 32px !important;
      height: 32px !important;
      color: #0369a1 !important;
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
      line-height: 1.4;
    }

    .close-button {
      color: #6b7280;
    }

    .license-dialog-content {
      padding: 1.5rem;
      flex: 1;
      overflow-y: auto;
      min-height: 0;
    }

    .licenses-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(var(--card-min-width, 240px), 1fr));
      gap: 1rem;
    }

    .license-card-container {
      height: 100%;
    }

    .license-card {
      height: 100%;
      display: flex;
      flex-direction: column;
      cursor: pointer;
      transition: all 0.2s ease;
      border: 2px solid transparent;
      
      &:hover {
        transform: translateY(-4px);
        box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
        border-color: #3b82f6;
      }
    }

    .license-avatar {
      background: linear-gradient(135deg, #3b82f6, #1d4ed8);
      color: white;
      border-radius: 8px;
      width: 48px;
      height: 48px;
      display: flex;
      align-items: center;
      justify-content: center;
      
      mat-icon {
        font-size: 24px !important;
        width: 24px !important;
        height: 24px !important;
      }
    }

    .license-title {
      font-size: 1rem !important;
      font-weight: 600 !important;
      color: #1f2937 !important;
      line-height: 1.3 !important;
    }

    .license-image {
      padding: 0 1rem;
      margin-bottom: 0.75rem;
    }

    .license-img {
      width: 100%;
      height: 80px;
      object-fit: cover;
      border-radius: 6px;
    }

    .license-description {
      color: #4b5563;
      font-size: 0.875rem;
      line-height: 1.5;
      margin-bottom: 1rem;
    }

    .license-actions {
      margin-top: auto;
      padding: 0.75rem 1rem;
      display: flex;
      gap: 0.5rem;
      justify-content: space-between;
    }

    .no-licenses {
      text-align: center;
      padding: 3rem 1rem;
      color: #6b7280;
    }

    .no-licenses-icon {
      font-size: 4rem !important;
      width: 4rem !important;
      height: 4rem !important;
      color: #d1d5db !important;
      margin-bottom: 1rem;
    }

    .no-licenses h3 {
      font-size: 1.25rem;
      font-weight: 600;
      color: #374151;
      margin-bottom: 0.5rem;
    }

    .no-licenses p {
      margin-bottom: 0;
    }

    .license-dialog-actions {
      padding: 1rem 1.5rem;
      border-top: 1px solid #e5e7eb;
      background: #f9fafb;
      justify-content: space-between;
    }

    @media (max-width: 768px) {
      .license-selection-dialog {
        max-width: 95vw;
      }
      
      .licenses-grid {
        grid-template-columns: 1fr;
      }
      
      .header-info {
        flex-direction: column;
        align-items: flex-start;
        gap: 0.5rem;
      }
      
      .license-dialog-actions {
        flex-direction: column;
        gap: 0.5rem;
      }
    }
  `]
})
export class LicenseSelectionDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<LicenseSelectionDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: LicenseSelectionData,
    private router: Router
  ) {
    // Set CSS custom property for card minimum width
    if (data.cardMinWidth) {
      document.documentElement.style.setProperty('--card-min-width', `${data.cardMinWidth}px`);
    }
  }


  close(): void {
    this.dialogRef.close();
  }

  truncateDescription(description: string): string {
    if (!description) return '';
    const limit = this.data.descriptionLimit || 150;
    return description.length > limit ? description.slice(0, limit) + '...' : description;
  }

  selectLicense(license: any): void {
    if (this.data.notificationService) {
      // Use the same logic as the home page component
      this.data.notificationService.coreConfirm(
        license.name, 
        license.description + "<br>You are expected to pay application fees of MWK " +
        this.formatMoney(license.applicationFees || 5000) + " and license fees of " + 
        this.formatMoney(license.licenseFees || 10000) + " if successful", 
        ["Continue", "Cancel"]
      ).then((res: boolean) => {
        if (res) {
          this.router.navigateByUrl(`/home/${license.id}/apply`).then(() => {});
          console.log("sent " + `/home/${license.id}/apply`);
          this.dialogRef.close();
        } else {
          this.data.notificationService.coreInformationTimeout("info", "Action cancelled");
        }
      });
    } else {
      // Fallback if notification service is not available
      this.dialogRef.close({ action: 'apply', license });
    }
  }

  private formatMoney(amount: number): string {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  }

  viewDetails(license: any): void {
    this.dialogRef.close({ action: 'details', license });
  }

  viewAllLicenses(): void {
    this.dialogRef.close({ action: 'view_all' });
  }
}