import {
  Component,
  Input,
  OnInit,
  ViewChild,
  AfterViewInit,
  ChangeDetectorRef,
  OnChanges,
  SimpleChanges
} from '@angular/core';
import {CommonModule} from '@angular/common';
import {PermitComponent} from './license.component';
import {CoreLicenseApplication} from '../../../shared/schema/core-license-application';
import {application} from 'express';

@Component({
  selector: 'app-license-wrapper',
  standalone: true,
  imports: [CommonModule, PermitComponent],
  template: `
    <app-license [showBtn]="false" [permitDataInput]="permitDataInput" #licenseRef></app-license>
  `
})
export class LicenseWrapperComponent implements OnInit, AfterViewInit, OnChanges {
  @Input() permitDataInput: any = null;
  @Input() cA: CoreLicenseApplication = null;
  @ViewChild('licenseRef') licenseComponent!: PermitComponent;

  constructor(private cdr: ChangeDetectorRef) {
  }

  ngOnInit() {
    // Initialize data preparation
  }

  ngAfterViewInit() {
    if (this.permitDataInput && this.licenseComponent) {
      // Use setTimeout to avoid ExpressionChangedAfterItHasBeenCheckedError
      setTimeout(() => {
        this.updateLicenseData();
        this.cdr.detectChanges();
      }, 0);
    }
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['permitDataInput'] && !changes['permitDataInput'].firstChange && this.licenseComponent) {
      // Handle dynamic data updates
      setTimeout(() => {
        this.updateLicenseData();
        this.cdr.detectChanges();
      }, 0);
    }
  }

  private updateLicenseData() {
    if (!this.licenseComponent || !this.permitDataInput) return;

    const component = this.licenseComponent;

    // Update permit data
    if (this.permitDataInput.permitNumber) {
      component.permitData.permitNumber = this.permitDataInput.permitNumber;
    }

    if (this.permitDataInput.applicantName || this.permitDataInput.sourceOwnerFullname) {
      component.permitData.companyName = this.permitDataInput.applicantName || this.permitDataInput.sourceOwnerFullname;
    }

    if (this.permitDataInput.issueDate) {
      component.permitData.issueDate = this.formatDate(this.permitDataInput.issueDate);
    }

    if (this.permitDataInput.expiryDate) {
      component.permitData.expiryDate = this.formatDate(this.permitDataInput.expiryDate);
    }

    if (this.permitDataInput.directorName) {
      component.permitData.directorName = this.permitDataInput.directorName;
    }

    if (this.permitDataInput.contactPhone) {
      component.permitData.contactPhone = this.permitDataInput.contactPhone;
    }

    if (this.permitDataInput.contactEmail) {
      component.permitData.contactEmail = this.permitDataInput.contactEmail;
    }

    // Update QR Code data
    if (this.permitDataInput.qrCodeData) {
      component.qrData = this.permitDataInput.qrCodeData;
    } else {
      // Generate default QR data with updated permit data
      component.qrData = `NWRA BOREHOLE PERMIT
Number: ${component.permitData.permitNumber}
Holder: ${component.permitData.companyName}
Valid: ${component.permitData.issueDate} to ${component.permitData.expiryDate}`;
    }

    // Update conditions
    if (this.permitDataInput.conditionsText) {
      component.conditions = this.permitDataInput.conditionsText.split('\n').filter((c: string) => c.trim());
    }
  }

  private formatDate(dateString: string): string {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
    } catch {
      return dateString;
    }
  }
}
