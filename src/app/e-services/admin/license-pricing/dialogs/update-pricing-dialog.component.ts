import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { CoreLicenseType } from '../../../../shared/schema/core-license-type';
import { CoreFeesType } from '../../../../shared/schema/core-fees-type';
import { CoreFeesTypeService } from '../../../../shared/services/core-fees-type.service';
import { CoreLicenseTypeService } from '../../../../shared/services/core-license-type.service';

@Component({
  selector: 'update-pricing-dialog',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatDialogModule, MatButtonModule,
    MatFormFieldModule, MatSelectModule, MatInputModule
  ],
  template: `
    <h2 mat-dialog-title>Update License Prices - {{data.name}}</h2>
    <mat-dialog-content>
      <mat-form-field>
        <mat-label>Fee Type</mat-label>
        <mat-select [(value)]="selectedFeeType">
          <mat-option *ngFor="let feeType of feeTypes" [value]="feeType">
            {{feeType.name}}
          </mat-option>
        </mat-select>
      </mat-form-field>
      
      <mat-form-field *ngIf="selectedFeeType">
        <mat-label>Amount</mat-label>
        <input matInput type="number" [(ngModel)]="amount" placeholder="Enter amount">
      </mat-form-field>
    </mat-dialog-content>
    <mat-dialog-actions>
      <button mat-button mat-dialog-close>Cancel</button>
      <button mat-button color="primary" (click)="updatePrice()" [disabled]="!selectedFeeType || !amount">Update</button>
    </mat-dialog-actions>
  `
})
export class UpdatePricingDialog implements OnInit {
  feeTypes: CoreFeesType[] = [];
  selectedFeeType: CoreFeesType | null = null;
  amount: number = 0;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: CoreLicenseType,
    private dialogRef: MatDialogRef<UpdatePricingDialog>,
    private feesTypeService: CoreFeesTypeService,
    private licenseTypeService: CoreLicenseTypeService
  ) {}

  async ngOnInit() {
    try {
      const allFeeTypes = await this.feesTypeService.getAll();
      if (allFeeTypes && allFeeTypes.length > 0) {
        // Filter for license-related fees
        this.feeTypes = allFeeTypes.filter(feeType => 
          feeType.name.toLowerCase().includes('license') || 
          feeType.name.toLowerCase().includes('application')
        );
      } else {
        // If no fee types exist, create default options
        this.feeTypes = [
          { id: 'license', name: 'License Fee', description: 'License Fee', dateCreated: new Date(), dateUpdated: new Date() },
          { id: 'application', name: 'Application Fee', description: 'Application Fee', dateCreated: new Date(), dateUpdated: new Date() }
        ] as CoreFeesType[];
      }
    } catch (error) {
      console.error('Error loading fee types:', error);
      // Fallback to default fee types
      this.feeTypes = [
        { id: 'license', name: 'License Fee', description: 'License Fee', dateCreated: new Date(), dateUpdated: new Date() },
        { id: 'application', name: 'Application Fee', description: 'Application Fee', dateCreated: new Date(), dateUpdated: new Date() }
      ] as CoreFeesType[];
    }
  }

  async updatePrice() {
    if (!this.selectedFeeType || !this.amount) return;
    
    const updateData = { ...this.data };
    
    // Update the appropriate fee field based on selected fee type
    if (this.selectedFeeType.name.toLowerCase().includes('license')) {
      updateData.licenseFees = Number(this.amount);
    } else if (this.selectedFeeType.name.toLowerCase().includes('application')) {
      updateData.applicationFees = Number(this.amount);
    }
    
    try {
      await this.licenseTypeService.update(updateData);
      this.dialogRef.close(true);
    } catch (error) {
      console.error('Error updating price:', error);
    }
  }
}