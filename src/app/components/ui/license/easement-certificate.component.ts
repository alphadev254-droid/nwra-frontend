import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { QRCodeComponent } from 'angularx-qrcode';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { ConfigService } from '../../../shared/services/config.service';
import { SysConfig } from '../../../shared/schema/sys-config';

@Component({
  selector: 'app-easement-certificate',
  standalone: true,
  imports: [CommonModule, QRCodeComponent],
  template: `
    <div class="permit-container">
      <div *ngIf="hasError" class="error-container">
        <div class="error-content">
          <div class="error-icon">⚠️</div>
          <h2>Easement Certificate Data Error</h2>
          <p class="error-message">{{ errorMessage }}</p>
        </div>
      </div>

      <div *ngIf="!hasError" id="easement-content" class="permit-content">
        <div class="qr-code-container">
          <qrcode [qrdata]="qrData" [width]="100" [errorCorrectionLevel]="'M'" [colorDark]="'#000000'" [margin]="1"></qrcode>
          <p class="qr-label">OFFICIAL CERTIFICATE</p>
        </div>

        <div class="header">
          <div class="logo-placeholder">
            <img src="/logo_docs.png" alt="NWRA Logo" class="logo">
            <div class="logo-text">NWRA OFFICIAL SEAL</div>
          </div>
          <div class="header-text">
            <h1>TWENTY SECOND SCHEDULE</h1>
            <h2>WATER RESOURCES ACT (Cap.72:03)</h2>
            <h3>WATER RESOURCES REGULATIONS, 2017</h3>
            <h4>FORM C6</h4>
            <h4>CERTIFICATE OF AN EASEMENT</h4>
            <p style="font-size: 12px; margin-top: 10px;">To be completed in triplicate.</p>
          </div>
        </div>

        <div class="permit-details">
          <p><strong>Permit No.</strong> {{ certificateData.permitNumber }}</p>
          
          <p><strong>Name and address</strong> {{ certificateData.holderName }}<br>
          {{ certificateData.holderAddress }}</p>

          <p class="authorization">
            You are granted an easement under section 64 of the Act and regulation 173.
          </p>

          <p><strong>Description of the benefitted land:</strong><br>
          {{ certificateData.benefittedLandDescription }}</p>

          <p><strong>Description of the burdened land (district, traditional authority, village, volume/block, folio number/plot number)</strong><br>
          {{ certificateData.burdenedLandDescription }}</p>

          <p><strong>Name of owner</strong> {{ getOwnerName() }}</p>
          <p><strong>Address of owner</strong> {{ getOwnerAddress() }}</p>

          <p><strong>Nature of burden imposed on burdened land</strong> {{ getNatureOfBurden() }}</p>

          <p>This permit shall be valid from (date) <strong>{{ certificateData.issueDate }}</strong> to (date) <strong>{{ certificateData.expiryDate }}</strong></p>

          <p>This permit is subject to the following conditions—</p>
        </div>

        <div class="conditions">
          <ol>
            <li *ngFor="let condition of conditions; let i = index">
              {{ condition }}
              <span *ngIf="i < 5 && !condition" style="border-bottom: 1px solid #000; display: inline-block; width: 300px; margin-left: 10px;"></span>
            </li>
            <li *ngFor="let i of getEmptyConditionSlots()" style="border-bottom: 1px solid #000; height: 20px; margin: 10px 0;"></li>
          </ol>
        </div>

        <div class="signature-section">
          <p><strong>Date: {{ certificateData.issueDate }}</strong></p>
          <p><strong>Name: {{ certificateData.directorName || 'Dwight Kambuku PhD' }}</strong></p>
          <p class="relative gap-2 items-end flex">
            <strong>Signature:</strong>
            <span class="flex select-none pointer-events-none flex-col">
              <img src="/img/signature.png" alt="Signature" class="!h-8 -mb-5 !object-cover"> _________________________
            </span>
          </p>
        </div>

        <div class="footer">
          <p>
            The Executive Director, {{ systemConfig?.systemNameFull || 'National Water Resources Authority' }},<br>
            {{ systemConfig?.contactPostalAddress || 'Private Bag 363, Lilongwe 3' }}
          </p>
          <p>
            Telephone: {{ systemConfig?.contactPhone || '+265 (0) 995 511 963' }} | Email: {{ systemConfig?.contactEmailAddress || 'ceo@nwra.mw' }}
          </p>
        </div>
      </div>

      <button *ngIf="showBtn" (click)="generatePDF()">
        <i class="fas fa-download"></i> DOWNLOAD CERTIFICATE
      </button>
    </div>
  `,
  styleUrls: ['./license.component.css']
})
export class EasementCertificateComponent implements OnInit {
  @Input() easementData: any = null;
  @Input() showBtn: boolean = true;

  certificateData: any = {};
  systemConfig: SysConfig | null = null;
  qrData = '';
  conditions: string[] = [];
  hasError = false;
  errorMessage = '';

  constructor(private configService: ConfigService) {}

  async ngOnInit() {
    try {
      this.systemConfig = await this.configService.getAllConfigurations();
    } catch (error) {
      console.error('Failed to load system configuration:', error);
    }
    this.initializeCertificateData();
  }

  initializeCertificateData() {
    try {
      this.hasError = false;
      this.errorMessage = '';

      if (!this.easementData) {
        throw new Error('No easement data provided');
      }

      const permitNumber = this.easementData.license?.licenseNumber || 
                          this.easementData.permitNumber || 
                          'EASEMENT-' + Date.now();

      const holderName = (this.easementData.license?.firstName || '') + ' ' + (this.easementData.license?.lastName || '') ||
                        this.easementData.applicantName ||
                        'Not specified';

      const holderAddress = this.easementData.companyAddress || 
                           this.easementData.address ||
                           'Address not specified';

      const issueDate = this.easementData.license?.dateIssued || 
                       this.easementData.issueDate ||
                       new Date().toISOString();

      const expiryDate = this.easementData.license?.expirationDate || 
                        this.easementData.expiryDate ||
                        new Date(Date.now() + 5 * 365 * 24 * 60 * 60 * 1000).toISOString();

      this.certificateData = {
        permitNumber,
        holderName: holderName.trim(),
        holderAddress,
        issueDate: this.formatDate(issueDate),
        expiryDate: this.formatDate(expiryDate),
        benefittedLandDescription: this.easementData.benefittedLandDescription || 'Benefitted land description not specified',
        burdenedLandDescription: this.easementData.burdenedLandDescription || 'Burdened land description not specified',
        permitConditions: this.easementData.permitConditions || ''
      };

      this.conditions = this.parseConditions(this.certificateData.permitConditions);
      this.qrData = `NWRA EASEMENT CERTIFICATE\nPermit: ${permitNumber}\nHolder: ${holderName.trim()}\nValid: ${this.certificateData.issueDate} to ${this.certificateData.expiryDate}`;

    } catch (error: any) {
      this.hasError = true;
      this.errorMessage = error.message || 'Failed to initialize easement certificate data';
      console.error('Easement certificate initialization error:', error);
    }
  }

  private parseConditions(conditionsText: string): string[] {
    if (!conditionsText || conditionsText.trim() === '') {
      return [];
    }
    return conditionsText.split(',')
      .map(condition => condition.trim())
      .filter(condition => condition.length > 0)
      .slice(0, 6);
  }

  getEmptyConditionSlots(): number[] {
    const emptySlots = 6 - this.conditions.length;
    return Array(Math.max(0, emptySlots)).fill(0).map((_, i) => i);
  }

  getOwnerName(): string {
    return this.certificateData.holderName || 'Owner name not specified';
  }

  getOwnerAddress(): string {
    return this.certificateData.holderAddress || 'Owner address not specified';
  }

  getNatureOfBurden(): string {
    return this.easementData.natureOfBurden || 'Nature of burden not specified';
  }

  private formatDate(dateString: string): string {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      const day = date.getDate();
      const month = date.toLocaleDateString('en-GB', { month: 'long' });
      const year = date.getFullYear();
      const ordinal = this.getOrdinalSuffix(day);
      return `${day}${ordinal} ${month} ${year}`;
    } catch {
      return dateString;
    }
  }

  private getOrdinalSuffix(day: number): string {
    if (day > 3 && day < 21) return 'th';
    switch (day % 10) {
      case 1: return 'st';
      case 2: return 'nd';
      case 3: return 'rd';
      default: return 'th';
    }
  }

  async generatePDF() {
    const element = document.getElementById('easement-content');
    const button = document.querySelector('button');

    if (button) button.style.display = 'none';

    const watermark = await this.createWatermark();

    html2canvas(element!, {
      scale: 2,
      logging: false,
      useCORS: true,
      backgroundColor: '#ffffff'
    }).then(canvas => {
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgProps = pdf.getImageProperties(canvas);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

      pdf.addImage(watermark, 'PNG', 0, 0, pdfWidth, pdfHeight, undefined, 'FAST');
      pdf.addImage(canvas, 'PNG', 0, 0, pdfWidth, pdfHeight, undefined, 'FAST');

      pdf.save(`Easement_Certificate_${this.certificateData.permitNumber}.pdf`);

      if (button) button.style.display = 'block';
    });
  }

  private createWatermark(): Promise<string> {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas');
      canvas.width = 600;
      canvas.height = 800;
      const ctx = canvas.getContext('2d')!;

      const img = new Image();
      img.src = '/logo_docs.png';
      img.onload = () => {
        ctx.globalAlpha = 0.25;
        const logoSize = 400;
        const x = (canvas.width - logoSize) / 2;
        const y = (canvas.height - logoSize) / 2;
        ctx.drawImage(img, x, y, logoSize, logoSize);
        resolve(canvas.toDataURL('image/png'));
      };

      img.onerror = () => {
        ctx.globalAlpha = 0.25;
        ctx.font = '72px Arial';
        ctx.fillStyle = '#000000';
        ctx.textAlign = 'center';
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        ctx.fillText('NWRA', centerX, centerY);
        ctx.fillText('OFFICIAL', centerX, centerY + 80);
        resolve(canvas.toDataURL('image/png'));
      };
    });
  }
}