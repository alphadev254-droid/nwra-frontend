import { Component, Input, OnInit, ViewChild, AfterViewInit, ChangeDetectorRef, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { InvoiceComponent } from './invoice.component';

@Component({
  selector: 'app-invoice-wrapper',
  standalone: true,
  imports: [CommonModule, InvoiceComponent],
  template: `
    <app-invoice [showBtn]="false" #invoiceRef></app-invoice>
  `
})
export class InvoiceWrapperComponent implements OnInit, AfterViewInit, OnChanges {
  @Input() invoiceDataInput: any = null;
  @ViewChild('invoiceRef') invoiceComponent!: InvoiceComponent;

  constructor(private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    // Initialize data preparation
  }

  ngAfterViewInit() {
    if (this.invoiceDataInput && this.invoiceComponent) {
      // Use setTimeout to avoid ExpressionChangedAfterItHasBeenCheckedError
      setTimeout(() => {
        this.updateInvoiceData();
        this.cdr.detectChanges();
      }, 0);
    }
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['invoiceDataInput'] && !changes['invoiceDataInput'].firstChange && this.invoiceComponent) {
      // Handle dynamic data updates
      setTimeout(() => {
        this.updateInvoiceData();
        this.cdr.detectChanges();
      }, 0);
    }
  }

  private updateInvoiceData() {
    if (!this.invoiceComponent || !this.invoiceDataInput) return;

    // Update the invoice component's properties with our data
    const component = this.invoiceComponent;

    // Update QR Code data
    const invoiceNumber = this.invoiceDataInput.invoiceNumber || `INV-${this.invoiceDataInput.applicationId || 'UNKNOWN'}`;
    const amount = this.invoiceDataInput.amount || this.invoiceDataInput.applicationFees || 5000;
    
    component.qrData = `NRWA Payment
Invoice: ${invoiceNumber}
Amount: MWK ${amount.toLocaleString()}
Account: 1234567890
Bank: National Reserve Bank
Branch: 987654
SWIFT: NRWAMWMW`;

    // Update invoice date
    if (this.invoiceDataInput.applicationDate) {
      try {
        const date = new Date(this.invoiceDataInput.applicationDate);
        component.invoiceDate = date.toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        });
      } catch {
        // Keep default date if parsing fails
      }
    }

    // Update email if provided
    if (this.invoiceDataInput.contactEmail) {
      component.email = this.invoiceDataInput.contactEmail;
    }
  }
}