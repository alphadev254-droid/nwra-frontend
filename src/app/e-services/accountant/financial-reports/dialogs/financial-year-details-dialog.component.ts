import { Component, Inject } from '@angular/core';
import { MatDialogRef, MatDialogModule, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';
import { CoreFinancialYear } from '../../../../shared/schema/core-financial-year';
import { CoreFinancialYearService } from '../../../../shared/services/core-financial-year.service';
import { AuthService } from '../../../../shared/services/auth.service';

@Component({
  selector: 'financial-year-details-dialog',
  standalone: true,
  imports: [
    CommonModule, MatDialogModule, MatButtonModule, MatIconModule
  ],
  template: `
    <h2 mat-dialog-title>
      <mat-icon>calendar_today</mat-icon>
      Financial Year Details
    </h2>
    <mat-dialog-content>
      <div class="details-container">
        <div class="detail-row">
          <strong>Name:</strong>
          <span>{{ data.name }}</span>
        </div>
        <div class="detail-row">
          <strong>Start Date:</strong>
          <span>{{ data.startDate | date:'mediumDate' }}</span>
        </div>
        <div class="detail-row">
          <strong>End Date:</strong>
          <span>{{ data.endDate | date:'mediumDate' }}</span>
        </div>
        <div class="detail-row">
          <strong>Status:</strong>
          <span class="status" [class]="'status-' + data.status.toLowerCase()">{{ data.status }}</span>
        </div>
        <div class="detail-row" *ngIf="data.description">
          <strong>Description:</strong>
          <span>{{ data.description }}</span>
        </div>
        <div class="detail-row">
          <strong>Created:</strong>
          <span>{{ data.createdAt | date:'medium' }}</span>
        </div>
      </div>
    </mat-dialog-content>
    <button mat-icon-button mat-dialog-close style="position: absolute; top: 8px; right: 8px; z-index: 1000;">
      <mat-icon>close</mat-icon>
    </button>
    <mat-dialog-actions align="end">
      <button mat-raised-button color="warn" 
              *ngIf="data.status === 'PENDING' && isManager()" 
              (click)="close()">
        <mat-icon>block</mat-icon>
        Close Financial Year
      </button>
      <button mat-raised-button color="primary" 
              *ngIf="data.status === 'PENDING' && isManager()" 
              (click)="approve()">
        <mat-icon>check</mat-icon>
        Approve
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    .details-container {
      padding: 16px 0;
    }
    .detail-row {
      display: flex;
      justify-content: space-between;
      margin-bottom: 12px;
      padding: 8px 0;
      border-bottom: 1px solid #f0f0f0;
    }
    .detail-row:last-child {
      border-bottom: none;
    }
    .status {
      padding: 4px 8px;
      border-radius: 4px;
      font-weight: 500;
    }
    .status-active {
      background-color: #e3f2fd;
      color: #1976d2;
    }
    .status-pending {
      background-color: #fff3e0;
      color: #f57c00;
    }
    .status-closed {
      background-color: #ffebee;
      color: #d32f2f;
    }
  `]
})
export class FinancialYearDetailsDialog {
  constructor(
    private dialogRef: MatDialogRef<FinancialYearDetailsDialog>,
    @Inject(MAT_DIALOG_DATA) public data: CoreFinancialYear,
    private financialYearService: CoreFinancialYearService,
    private authService: AuthService
  ) {}

  isManager(): boolean {
    const currentUser = this.authService.getCurrentUser();
    return currentUser?.sysUserGroup?.name?.toLowerCase() === 'licensing_manager';
  }

  async approve() {
    try {
      await this.financialYearService.update(this.data.id, { status: 'ACTIVE' });
      this.dialogRef.close(true);
    } catch (error) {
      console.error('Error approving financial year:', error);
    }
  }

  async close() {
    try {
      await this.financialYearService.update(this.data.id, { status: 'CLOSED' });
      this.dialogRef.close(true);
    } catch (error) {
      console.error('Error closing financial year:', error);
    }
  }
}