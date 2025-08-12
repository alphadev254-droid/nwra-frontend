import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { CommonModule } from '@angular/common';
import { CoreLicenseType } from '../../../../shared/schema/core-license-type';

@Component({
  selector: 'license-type-details-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>License Type Details</h2>
    <mat-dialog-content>
      <div class="detail-row">
        <strong>Name:</strong> {{data.name}}
      </div>
      <div class="detail-row">
        <strong>Description:</strong> {{data.description}}
      </div>
      <div class="detail-row">
        <strong>Application Fees:</strong> {{data.applicationFees | currency}}
      </div>
      <div class="detail-row">
        <strong>License Fees:</strong> {{data.licenseFees | currency}}
      </div>
      <div class="detail-row">
        <strong>Default Validity:</strong> {{data.defaultValidityLength}} months
      </div>
    </mat-dialog-content>
    <mat-dialog-actions>
      <button mat-button mat-dialog-close>Close</button>
    </mat-dialog-actions>
  `,
  styles: ['.detail-row { margin-bottom: 12px; }']
})
export class LicenseTypeDetailsDialog {
  constructor(@Inject(MAT_DIALOG_DATA) public data: CoreLicenseType) {}
}