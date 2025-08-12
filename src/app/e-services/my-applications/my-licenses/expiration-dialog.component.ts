import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

export interface ExpirationDialogData {
  licenseNumber: string;
  expirationDate: string;
  daysToExpire: number;
  message: string;
}

@Component({
  selector: 'app-expiration-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule
  ],
  template: `
    <h2 mat-dialog-title>
      <mat-icon [style.color]="getIconColor()">{{getIcon()}}</mat-icon>
      License Expiration
    </h2>
    <mat-dialog-content>
      <div class="dialog-content">
        <p><strong>License Number:</strong> {{data.licenseNumber}}</p>
        <p><strong>Expiration Date:</strong> {{data.expirationDate | date}}</p>
        <p class="expiration-message" [style.color]="getMessageColor()">
          {{data.message}}
        </p>
      </div>
    </mat-dialog-content>
    <mat-dialog-actions>
      <button mat-button mat-dialog-close class="close-button">Close</button>
    </mat-dialog-actions>
  `,
  styles: [`
    .dialog-content {
      padding: 16px 0;
      min-width: 300px;
    }
    
    .expiration-message {
      font-size: 16px;
      font-weight: 500;
      margin-top: 16px;
      padding: 12px;
      border-radius: 4px;
      background-color: rgba(0,0,0,0.05);
    }
    
    h2 {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    
    mat-icon {
      font-size: 24px;
      width: 24px;
      height: 24px;
    }
    
    .close-button {
      background-color: #E3F2FD !important; /* Light blue background */
      color: #0D47A1 !important; /* Deep blue text */
      border-radius: 20px !important; /* Rounded */
      padding: 8px 24px !important;
      font-weight: 500 !important;
      border: none !important;
      transition: all 0.2s ease !important;
    }
    
    .close-button:hover {
      background-color: #BBDEFB !important; /* Slightly darker light blue on hover */
      transform: scale(1.02) !important;
    }
  `]
})
export class ExpirationDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<ExpirationDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ExpirationDialogData
  ) {}

  getIcon(): string {
    if (this.data.daysToExpire > 30) {
      return 'check_circle';
    } else if (this.data.daysToExpire > 0) {
      return 'warning';
    } else {
      return 'error';
    }
  }

  getIconColor(): string {
    if (this.data.daysToExpire > 30) {
      return '#2196F3'; // Blue instead of green
    } else if (this.data.daysToExpire > 0) {
      return '#FF9800'; // Orange
    } else {
      return '#F44336'; // Red
    }
  }

  getMessageColor(): string {
    if (this.data.daysToExpire > 30) {
      return '#2196F3'; // Blue instead of green
    } else if (this.data.daysToExpire > 0) {
      return '#FF9800'; // Orange
    } else {
      return '#F44336'; // Red
    }
  }
}