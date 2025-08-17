import { Component } from '@angular/core';
import { MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule, provideNativeDateAdapter } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { CoreFinancialYear } from '../../../../shared/schema/core-financial-year';
import { CoreFinancialYearService } from '../../../../shared/services/core-financial-year.service';

@Component({
  selector: 'add-financial-year-dialog',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatDialogModule, MatButtonModule,
    MatFormFieldModule, MatInputModule, MatDatepickerModule,
    MatNativeDateModule, MatSelectModule, MatIconModule
  ],
  providers: [provideNativeDateAdapter()],
  template: `
    <h2 mat-dialog-title>Add Financial Year</h2>
    <mat-dialog-content>
      <mat-form-field appearance="outline">
        <mat-label>Name</mat-label>
        <input matInput [(ngModel)]="financialYear.name" placeholder="e.g., FY 2025-26">
      </mat-form-field>
      
      <mat-form-field appearance="outline">
        <mat-label>Start Date</mat-label>
        <input matInput [matDatepicker]="startPicker" [(ngModel)]="financialYear.startDate">
        <mat-hint>MM/DD/YYYY</mat-hint>
        <mat-datepicker-toggle matIconSuffix [for]="startPicker"></mat-datepicker-toggle>
        <mat-datepicker #startPicker></mat-datepicker>
      </mat-form-field>
      
      <mat-form-field appearance="outline">
        <mat-label>End Date</mat-label>
        <input matInput [matDatepicker]="endPicker" [(ngModel)]="financialYear.endDate">
        <mat-hint>MM/DD/YYYY</mat-hint>
        <mat-datepicker-toggle matIconSuffix [for]="endPicker"></mat-datepicker-toggle>
        <mat-datepicker #endPicker></mat-datepicker>
      </mat-form-field>
      
      <mat-form-field appearance="outline">
        <mat-label>Description</mat-label>
        <textarea matInput [(ngModel)]="financialYear.description" placeholder="Financial year description"></textarea>
      </mat-form-field>
      
      <p class="status-info">Status will be set to PENDING for manager approval</p>
    </mat-dialog-content>
    <mat-dialog-actions>
      <button mat-button mat-dialog-close>Cancel</button>
      <button mat-button color="primary" (click)="addFinancialYear()" 
              [disabled]="!financialYear.name || !financialYear.startDate || !financialYear.endDate">
        Submit for Approval
      </button>
    </mat-dialog-actions>
  `
})
export class AddFinancialYearDialog {
  financialYear: Partial<CoreFinancialYear> = {
    name: '',
    description: '',
    startDate: new Date(),
    endDate: new Date(new Date().getFullYear() + 1, new Date().getMonth(), new Date().getDate()),
    status: 'PENDING'
  };

  constructor(
    private dialogRef: MatDialogRef<AddFinancialYearDialog>,
    private financialYearService: CoreFinancialYearService
  ) {}

  async addFinancialYear() {
    if (!this.financialYear.name || !this.financialYear.startDate || !this.financialYear.endDate) return;
    
    // Only send the fields that the backend expects
    const payload = {
      name: this.financialYear.name,
      description: this.financialYear.description,
      startDate: this.financialYear.startDate,
      endDate: this.financialYear.endDate,
      status: this.financialYear.status
    };
    
    try {
      await this.financialYearService.create(payload);
      this.dialogRef.close(true);
    } catch (error) {
      console.error('Error adding financial year:', error);
    }
  }
}