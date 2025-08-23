import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { COMMON_MODULES } from '../../custom-material/custom-material.module';

@Component({
  selector: 'app-transfer-info-dialog',
  standalone: true,
  imports: [CommonModule, ...COMMON_MODULES],
  template: `
    <h2 mat-dialog-title class="text-lg font-semibold text-gray-800 mb-4">
      License Transfer Information
    </h2>
    
    <mat-dialog-content class="space-y-4">
      <div class="bg-blue-50 border-l-4 border-blue-400 p-4 rounded">
        <div class="flex">
          <div class="flex-shrink-0">
            <mat-icon class="text-blue-400">info</mat-icon>
          </div>
          <div class="ml-3">
            <p class="text-sm text-blue-700">
              This license has been transferred to another user.
            </p>
          </div>
        </div>
      </div>

      <div class="space-y-3">
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-600">Transferred To:</label>
            <p class="text-sm font-semibold text-gray-800">
              {{ data.firstName }} {{ data.lastName }}
            </p>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-600">Email:</label>
            <p class="text-sm text-gray-800">{{ data.emailAddress }}</p>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-4" *ngIf="data.phoneNumber">
          <div>
            <label class="block text-sm font-medium text-gray-600">Phone:</label>
            <p class="text-sm text-gray-800">{{ data.phoneNumber }}</p>
          </div>
          <div *ngIf="data.transferDate">
            <label class="block text-sm font-medium text-gray-600">Transfer Date:</label>
            <p class="text-sm text-gray-800">{{ data.transferDate | date:'medium' }}</p>
          </div>
        </div>

        <div *ngIf="data.newLicenseNumber">
          <label class="block text-sm font-medium text-gray-600">New License Number:</label>
          <p class="text-sm font-semibold text-blue-600">{{ data.newLicenseNumber }}</p>
        </div>
      </div>
    </mat-dialog-content>

    <mat-dialog-actions align="end" class="mt-6">
      <button mat-button (click)="close()" class="text-gray-600">
        Close
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    ::ng-deep .mat-mdc-dialog-container {
      --mdc-dialog-container-color: white;
    }
  `]
})
export class TransferInfoDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<TransferInfoDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}

  close(): void {
    this.dialogRef.close();
  }
}