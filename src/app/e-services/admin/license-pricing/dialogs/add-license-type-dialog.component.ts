import { Component } from '@angular/core';
import { MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { CoreLicenseType } from '../../../../shared/schema/core-license-type';
import { CoreLicenseTypeService } from '../../../../shared/services/core-license-type.service';

@Component({
  selector: 'add-license-type-dialog',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatDialogModule, MatButtonModule,
    MatFormFieldModule, MatInputModule
  ],
  template: `
    <h2 mat-dialog-title>Add License Type</h2>
    <mat-dialog-content>
      <mat-form-field>
        <mat-label>Name</mat-label>
        <input matInput [(ngModel)]="licenseType.name" placeholder="License type name">
      </mat-form-field>
      
      <mat-form-field>
        <mat-label>Description</mat-label>
        <textarea matInput [(ngModel)]="licenseType.description" placeholder="Description"></textarea>
      </mat-form-field>
      
      <mat-form-field>
        <mat-label>Application Fees</mat-label>
        <input matInput type="number" [(ngModel)]="licenseType.applicationFees" placeholder="0">
      </mat-form-field>
      
      <mat-form-field>
        <mat-label>License Fees</mat-label>
        <input matInput type="number" [(ngModel)]="licenseType.licenseFees" placeholder="0">
      </mat-form-field>
      
      <mat-form-field>
        <mat-label>Default Validity (months)</mat-label>
        <input matInput type="number" [(ngModel)]="licenseType.defaultValidityLength" placeholder="12">
      </mat-form-field>
    </mat-dialog-content>
    <mat-dialog-actions>
      <button mat-button mat-dialog-close>Cancel</button>
      <button mat-button color="primary" (click)="addLicenseType()" [disabled]="!licenseType.name">Add</button>
    </mat-dialog-actions>
  `
})
export class AddLicenseTypeDialog {
  licenseType: Partial<CoreLicenseType> = {
    name: '',
    description: '',
    applicationFees: 0,
    licenseFees: 0,
    defaultValidityLength: 12,
    status: 1
  };

  constructor(
    private dialogRef: MatDialogRef<AddLicenseTypeDialog>,
    private licenseTypeService: CoreLicenseTypeService
  ) {}

  async addLicenseType() {
    if (!this.licenseType.name) return;
    
    try {
      await this.licenseTypeService.create(this.licenseType as CoreLicenseType);
      this.dialogRef.close(true);
    } catch (error) {
      console.error('Error adding license type:', error);
    }
  }
}