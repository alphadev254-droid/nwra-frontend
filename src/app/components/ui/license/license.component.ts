// Do not edit
import { Component, Input, OnInit } from '@angular/core';
import {CommonModule, NgOptimizedImage} from '@angular/common';
import { QRCodeComponent } from 'angularx-qrcode';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

@Component({
  selector: 'app-license',
  standalone: true,
  imports: [CommonModule, QRCodeComponent, NgOptimizedImage],
  templateUrl: './license.component.html',
  styleUrls: ['./license.component.css']
})
export class PermitComponent implements OnInit {
  @Input() permitDataInput: any = null;
  @Input() showBtn: boolean = true;

  // Permit data - no defaults
  permitData: any = {};
  
  // QR Code data
  qrData = '';
  
  conditions: string[] = [];
  
  // Error handling
  hasError = false;
  errorMessage = '';
  missingFields: string[] = [];

  ngOnInit() {
    console.log("ppp0",this.permitDataInput)
    this.initializePermitData();
  }

  getFormTitle(): string {
    if (this.hasError) {
      return 'LICENSE FORM - DATA ERROR';
    }
    
    // Handle different data structure possibilities
    let licenseTypeName = '';
    
    if (this.permitDataInput?.coreLicenseType?.name) {
      licenseTypeName = this.permitDataInput.coreLicenseType.name;
    } else if (this.permitDataInput?.coreLicenseApplication?.coreLicenseType?.name) {
      licenseTypeName = this.permitDataInput.coreLicenseApplication.coreLicenseType.name;
    } else if (this.permitDataInput?.license?.coreLicenseApplication?.coreLicenseType?.name) {
      licenseTypeName = this.permitDataInput.license.coreLicenseApplication.coreLicenseType.name;
    }
    
    if (!licenseTypeName) {
      throw new Error('License type information is missing');
    }

    const licenseType = licenseTypeName.toLowerCase();

    // Extract core type (ignoring new/renewal/transfer/variation)
    if (licenseType.includes('ground water')) {
      return 'FORM A1 - GROUND WATER ABSTRACTION PERMIT';
    }
    
    if (licenseType.includes('surface water')) {
      return 'FORM B1 - SURFACE WATER ABSTRACTION PERMIT';
    }
    
    if (licenseType.includes('effluent discharge')) {
      return 'FORM D1 - EFFLUENT DISCHARGE PERMIT';
    }
    
    if (licenseType.includes('drilling')) {
      return 'FORM C3 - BOREHOLE DRILLING PERMIT';
    }
    
    if (licenseType.includes('borehole')) {
      return 'FORM C2 - BOREHOLE CONSTRUCTION PERMIT';
    }

    // No default fallback - throw error
    throw new Error('Unrecognized license type');
  }

  getValidityDuration(): string {
    if (this.hasError) {
      return 'DURATION UNAVAILABLE';
    }
    
    // Handle different data structure possibilities for dates
    let issueDate = null;
    let expiryDate = null;
    
    // Try to get dates from different possible locations
    if (this.permitDataInput?.issueDate && this.permitDataInput?.expiryDate) {
      issueDate = this.permitDataInput.issueDate;
      expiryDate = this.permitDataInput.expiryDate;
    } else if (this.permitDataInput?.license?.dateIssued && this.permitDataInput?.license?.expirationDate) {
      issueDate = this.permitDataInput.license.dateIssued;
      expiryDate = this.permitDataInput.license.expirationDate;
    } else if (this.permitDataInput?.dateIssued && this.permitDataInput?.expirationDate) {
      issueDate = this.permitDataInput.dateIssued;
      expiryDate = this.permitDataInput.expirationDate;
    }
    
    if (!issueDate || !expiryDate) {
      throw new Error('License issue date or expiration date is missing');
    }

    try {
      const issueDateObj = new Date(issueDate);
      const expiryDateObj = new Date(expiryDate);
      
      if (isNaN(issueDateObj.getTime()) || isNaN(expiryDateObj.getTime())) {
        throw new Error('Invalid date format');
      }
      
      const timeDifference = expiryDateObj.getTime() - issueDateObj.getTime();
      const totalDays = Math.ceil(timeDifference / (1000 * 3600 * 24));
      
      if (totalDays <= 0) {
        throw new Error('Invalid date range - expiry date must be after issue date');
      }
      
      return this.formatDurationText(totalDays);
    } catch (error) {
      throw error;
    }
  }

  private formatDurationText(totalDays: number): string {
    let years = Math.floor(totalDays / 365);
    let remainingAfterYears = totalDays % 365;
    let months = Math.floor(remainingAfterYears / 30);

    // Convert 12+ months to years
    if (months >= 12) {
      years += Math.floor(months / 12);
      months = months % 12;
    }

    const parts: string[] = [];

    if (years > 0) {
      parts.push(`${years} ${years === 1 ? 'year' : 'years'}`);
    }

    if (months > 0) {
      parts.push(`${months} ${months === 1 ? 'month' : 'months'}`);
    }

    // Handle edge cases
    if (parts.length === 0) {
      if (totalDays <= 7) {
        return `${totalDays} ${totalDays === 1 ? 'day' : 'days'}`;
      } else if (totalDays < 60) {
        const weeks = Math.floor(totalDays / 7);
        return `${weeks} ${weeks === 1 ? 'week' : 'weeks'}`;
      } else {
        return 'two months'; // Approximate for edge cases
      }
    }

    // Join parts naturally
    if (parts.length === 1) {
      return parts[0];
    } else {
      return parts.join(' ');
    }
  }

  initializePermitData() {
    try {
      this.hasError = false;
      this.errorMessage = '';
      this.missingFields = [];
      
      if (!this.permitDataInput) {
        throw new Error('No permit data provided');
      }

      // Handle different data structure possibilities
      let clientInfo = null;
      let permitNumber = '';
      let issueDate = '';
      let expiryDate = '';
      let companyName = '';
      let companyAddress = '';

      
      // Try to parse clientInfo from different possible locations
      if (this.permitDataInput.license?.coreLicenseApplication?.clientInfo) {
        try {
          clientInfo = JSON.parse(this.permitDataInput.license.coreLicenseApplication.clientInfo);
        } catch (e) {
          throw new Error('Failed to parse client information from license data');
        }
      } else if (this.permitDataInput.clientInfo) {
        try {
          clientInfo = typeof this.permitDataInput.clientInfo === 'string' 
            ? JSON.parse(this.permitDataInput.clientInfo) 
            : this.permitDataInput.clientInfo;
        } catch (e) {
          throw new Error('Failed to parse client information');
        }
      }
      
      // Get permit number - required field
      if (this.permitDataInput.license?.licenseNumber) {
        permitNumber = this.permitDataInput.license.licenseNumber;
      } else if (this.permitDataInput.permitNumber) {
        permitNumber = this.permitDataInput.permitNumber;
      } else {
        this.missingFields.push('License Number');
      }
      
      // Get dates - required fields
      if (this.permitDataInput.license?.dateIssued && this.permitDataInput.license?.expirationDate) {
        issueDate = this.permitDataInput.license.dateIssued;
        expiryDate = this.permitDataInput.license.expirationDate;
      } else if (this.permitDataInput.issueDate && this.permitDataInput.expiryDate) {
        issueDate = this.permitDataInput.issueDate;
        expiryDate = this.permitDataInput.expiryDate;
      } else {
        if (!issueDate) this.missingFields.push('Issue Date');
        if (!expiryDate) this.missingFields.push('Expiration Date');
      }
      
      // Get company information - required fields
      companyName = clientInfo?.companyName || clientInfo?.clientName || this.permitDataInput.applicantName || this.permitDataInput.sourceOwnerFullname;
      companyAddress = clientInfo?.companyAddress || clientInfo?.address || this.permitDataInput.companyAddress;
      
      // if (!companyName) this.missingFields.push('Company Name');
      // if (!companyAddress) this.missingFields.push('Company Address');
      
      // Check if we have required fields
      if (this.missingFields.length > 0) {
        throw new Error(`Missing required fields: ${this.missingFields.join(', ')}`);
      }
      console.log(this.permitDataInput)
      // Use provided permit data
      this.permitData = {
        permitNumber: permitNumber,
        companyName: this.permitDataInput.license.firstName+ " " + this.permitDataInput.license.lastName,
        firstName:this.permitDataInput.license.firstName,
        latName:this.permitDataInput.license.lastName,

        companyAddress: companyAddress,
        issueDate: this.formatDate(issueDate),
        expiryDate: this.formatDate(expiryDate),
        directorName: this.permitDataInput.directorName || 'Dwight Kambuku PhD',
        contactPhone: this.permitDataInput.contactPhone || '+265 (0) 995 511 963',
        contactEmail: this.permitDataInput.contactEmail || 'ceo@nwra.mw'
      };

      // Generate QR code data
      this.qrData = this.permitDataInput.qrCodeData || this.generateDefaultQRData();
      
      // Set conditions
      if (this.permitDataInput.conditionsText) {
        this.conditions = this.permitDataInput.conditionsText.split('\n').filter((c: string) => c.trim());
      } else {
        this.conditions = this.getDefaultConditions();
      }
      
    } catch (error: any) {
      this.hasError = true;
      this.errorMessage = error.message || 'Failed to initialize license data';
      console.error('License data initialization error:', error);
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

  private generateDefaultQRData(): string {
    return `NWRA BOREHOLE PERMIT
Number: ${this.permitData.permitNumber}
Holder: ${this.permitData.companyName}
Valid: ${this.permitData.issueDate} to ${this.permitData.expiryDate}`;
  }

  private getDefaultConditions(): string[] {
    return [
      'Backfill dry boreholes when encountered',
      'Compile and submit all drilling data to NWRA',
      'Adhere to standard borehole specifications',
      'Report unusual hydrogeological findings',
      'Only drill for clients with valid abstraction permits'
    ];
  }

  async generatePDF() {
    const element = document.getElementById('permit-content');
    const button = document.querySelector('button');

    if (button) button.style.display = 'none';

    // Create watermark canvas
    const watermark = await this.createWatermark();

    html2canvas(element!, {
      scale: 2,
      logging: false,
      useCORS: true,
      backgroundColor: '#ffffff'
    }).then(canvas => {
      const pdf = new jsPDF('p', 'mm', 'a4'); // Portrait mode
      const imgProps = pdf.getImageProperties(canvas);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

      // Add watermark first
      pdf.addImage(watermark, 'PNG', 0, 0, pdfWidth, pdfHeight, undefined, 'FAST');

      // Add main content
      pdf.addImage(canvas, 'PNG', 0, 0, pdfWidth, pdfHeight, undefined, 'FAST');

      pdf.save(`Borehole_Permit_${this.permitData.permitNumber}.pdf`);

      if (button) button.style.display = 'block';
    });
  }

  private createWatermark(): Promise<string> {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas');
      canvas.width = 600;
      canvas.height = 800;
      const ctx = canvas.getContext('2d')!;

      // Create watermark image
      const img = new Image();
      img.src = '/logo_docs.png'; // NWRA logo
      img.onload = () => {
        ctx.globalAlpha = 0.08; // 8% opacity for better subtlety
        
        // Draw multiple watermarks across the document
        const logoSize = 200;
        const spacing = 250;
        
        for (let x = -100; x < canvas.width + 100; x += spacing) {
          for (let y = -100; y < canvas.height + 100; y += spacing) {
            ctx.drawImage(img, x, y, logoSize, logoSize);
          }
        }
        
        // Add a larger centered watermark
        ctx.globalAlpha = 0.05;
        ctx.drawImage(img, 150, 250, 300, 300);
        
        resolve(canvas.toDataURL('image/png'));
      };

      // Fallback if image fails to load
      img.onerror = () => {
        ctx.globalAlpha = 0.08;
        ctx.font = '48px Arial';
        ctx.fillStyle = '#000000';
        ctx.textAlign = 'center';
        
        // Create text watermark pattern
        for (let x = 150; x < canvas.width; x += 300) {
          for (let y = 200; y < canvas.height; y += 200) {
            ctx.fillText('NWRA', x, y);
            ctx.fillText('OFFICIAL', x, y + 50);
          }
        }
        
        resolve(canvas.toDataURL('image/png'));
      };
    });
  }
}
