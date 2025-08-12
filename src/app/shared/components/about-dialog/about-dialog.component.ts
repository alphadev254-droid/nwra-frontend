import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { COMMON_MODULES } from '../../../custom-material/custom-material.module';

export interface AboutDialogData {
  systemName: string;
  systemDescription: string;
}

@Component({
  selector: 'app-about-dialog',
  imports: [COMMON_MODULES],
  templateUrl: './about-dialog.component.html',
  styleUrl: './about-dialog.component.scss'
})
export class AboutDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<AboutDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: AboutDialogData
  ) {}

  onClose(): void {
    this.dialogRef.close();
  }

  viewTerms(): void {
    // Open terms in new tab or navigate to terms page
    window.open('/terms-of-service', '_blank');
  }

  viewPrivacy(): void {
    // Open privacy policy in new tab or navigate to privacy page
    window.open('/privacy-policy', '_blank');
  }
}