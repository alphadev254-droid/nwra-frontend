import {Component, Inject} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef, MatDialogModule} from '@angular/material/dialog';
import {MatButton, MatIconButton} from '@angular/material/button';
import {MatIcon} from '@angular/material/icon';
import {NgIf, NgFor, DecimalPipe} from '@angular/common';
import {CoreApplicationDocument} from '../../../../shared/schema/core-application-document';
import {SafeResourceUrlPipe} from '../../../../shared/pipes/safe-resource-url.pipe';
import {COMMON_MODULES} from "../../../../custom-material/custom-material.module";
import {MatTab, MatTabGroup} from '@angular/material/tabs';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export interface DialogData {
  document?: CoreApplicationDocument;
  documentUrl?: string;
  title?: string;
  fullApplication?: any;
  isLoading?: boolean;
}

@Component({
  selector: 'app-document-preview-dialog',
  standalone: true,
    imports: [
        MatDialogModule,
        MatButton,
        MatIconButton,
        MatIcon,
        NgIf,
        NgFor,
        DecimalPipe,
        SafeResourceUrlPipe,
        MatTab,
        MatTabGroup,
        COMMON_MODULES
    ],
  templateUrl: './document-preview-dialog.component.html',
  styleUrl: './document-preview-dialog.component.scss'
})
export class DocumentPreviewDialogComponent {
  parsedClientInfo: any = null;
  parsedLocationInfo: any = null;
  parsedApplicationMetadata: any = null;
  parsedFormSpecificData: any = null;

  constructor(
    public dialogRef: MatDialogRef<DocumentPreviewDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData
  ) {
    this.parseApplicationData();
  }

  parseApplicationData(): void {
    if (this.data.fullApplication) {
      try {
        // Parse JSON strings into objects
        if (this.data.fullApplication.clientInfo && typeof this.data.fullApplication.clientInfo === 'string') {
          this.parsedClientInfo = JSON.parse(this.data.fullApplication.clientInfo);
        }
        if (this.data.fullApplication.locationInfo && typeof this.data.fullApplication.locationInfo === 'string') {
          this.parsedLocationInfo = JSON.parse(this.data.fullApplication.locationInfo);
        }
        if (this.data.fullApplication.applicationMetadata && typeof this.data.fullApplication.applicationMetadata === 'string') {
          this.parsedApplicationMetadata = JSON.parse(this.data.fullApplication.applicationMetadata);
        }
        if (this.data.fullApplication.formSpecificData && typeof this.data.fullApplication.formSpecificData === 'string') {
          this.parsedFormSpecificData = JSON.parse(this.data.fullApplication.formSpecificData);
        }
      } catch (error) {
        console.error('Error parsing application data:', error);
      }
    }
  }

  isApplicationDetails(): boolean {
    return !!this.data.fullApplication;
  }

  onClose(): void {
    this.dialogRef.close();
  }

  onDownload(): void {
    if (this.isApplicationDetails() && this.data.fullApplication) {
      // Generate PDF for application details
      this.generateApplicationPDF();
    } else if (this.data.documentUrl) {
      // Download document file
      const link = document.createElement('a');
      link.href = this.data.documentUrl;
      link.download = this.getFileName();
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }

  generateApplicationPDF(): void {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    let yPos = 15;

    // Title
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('Application Details', pageWidth / 2, yPos, { align: 'center' });
    yPos += 10;

    // Application ID
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Application ID: ${this.data.fullApplication.id}`, 15, yPos);
    yPos += 10;

    // Basic Information Section
    this.addSectionHeader(doc, 'Basic Information', yPos);
    yPos += 7;

    const basicInfoData = [
      ['Date Created', this.data.fullApplication.dateCreated || 'N/A'],
      ['Date Submitted', this.data.fullApplication.dateSubmitted || 'N/A'],
      ['Status', this.data.fullApplication.coreApplicationStatus?.name || 'N/A'],
      ['Current Step', this.data.fullApplication.coreApplicationStep?.name || 'N/A'],
      ['License Type', this.data.fullApplication.coreLicenseType?.name || 'N/A'],
      ['Application Fees', `MWK ${this.data.fullApplication.coreLicenseType?.applicationFees?.toLocaleString() || '0'}`],
      ['License Fees', `MWK ${this.data.fullApplication.coreLicenseType?.licenseFees?.toLocaleString() || '0'}`]
    ];

    autoTable(doc, {
      startY: yPos,
      head: [['Field', 'Value']],
      body: basicInfoData,
      theme: 'grid',
      headStyles: { fillColor: [41, 128, 185] },
      styles: { fontSize: 9 }
    });

    yPos = (doc as any).lastAutoTable.finalY + 10;

    // Client Information Section
    if (this.parsedClientInfo) {
      if (yPos > 250) {
        doc.addPage();
        yPos = 15;
      }
      this.addSectionHeader(doc, 'Client Information', yPos);
      yPos += 7;

      const clientData = this.getObjectKeys(this.parsedClientInfo).map(key => [
        this.formatKey(key),
        this.formatValue(this.parsedClientInfo[key])
      ]);

      autoTable(doc, {
        startY: yPos,
        head: [['Field', 'Value']],
        body: clientData,
        theme: 'grid',
        headStyles: { fillColor: [52, 152, 219] },
        styles: { fontSize: 9 }
      });

      yPos = (doc as any).lastAutoTable.finalY + 10;
    }

    // Location Information Section
    if (this.parsedLocationInfo) {
      if (yPos > 250) {
        doc.addPage();
        yPos = 15;
      }
      this.addSectionHeader(doc, 'Location Information', yPos);
      yPos += 7;

      const locationData = this.getObjectKeys(this.parsedLocationInfo).map(key => [
        this.formatKey(key),
        this.formatValue(this.parsedLocationInfo[key])
      ]);

      autoTable(doc, {
        startY: yPos,
        head: [['Field', 'Value']],
        body: locationData,
        theme: 'grid',
        headStyles: { fillColor: [46, 204, 113] },
        styles: { fontSize: 9 }
      });

      yPos = (doc as any).lastAutoTable.finalY + 10;
    }

    // Application Metadata Section
    if (this.parsedApplicationMetadata) {
      if (yPos > 250) {
        doc.addPage();
        yPos = 15;
      }
      this.addSectionHeader(doc, 'Application Metadata', yPos);
      yPos += 7;

      const metadataData = this.getObjectKeys(this.parsedApplicationMetadata).map(key => [
        this.formatKey(key),
        this.formatValue(this.parsedApplicationMetadata[key])
      ]);

      autoTable(doc, {
        startY: yPos,
        head: [['Field', 'Value']],
        body: metadataData,
        theme: 'grid',
        headStyles: { fillColor: [155, 89, 182] },
        styles: { fontSize: 9 }
      });

      yPos = (doc as any).lastAutoTable.finalY + 10;
    }

    // Form Specific Data Section
    if (this.parsedFormSpecificData) {
      if (yPos > 250) {
        doc.addPage();
        yPos = 15;
      }
      this.addSectionHeader(doc, 'Form Specific Data', yPos);
      yPos += 7;

      // Water Uses subsection
      if (this.parsedFormSpecificData.waterUses && Array.isArray(this.parsedFormSpecificData.waterUses)) {
        doc.setFontSize(10);
        doc.setFont('helvetica', 'bold');
        doc.text('Water Uses:', 15, yPos);
        yPos += 5;

        const waterUsesData = this.parsedFormSpecificData.waterUses.map((use: any) => [
          use.useType || 'N/A',
          `${use.quantity || 0} units`
        ]);

        autoTable(doc, {
          startY: yPos,
          head: [['Use Type', 'Quantity']],
          body: waterUsesData,
          theme: 'striped',
          headStyles: { fillColor: [231, 76, 60] },
          styles: { fontSize: 9 }
        });

        yPos = (doc as any).lastAutoTable.finalY + 10;
      }

      // Other form data (excluding waterUses)
      const formDataKeys = this.getObjectKeys(this.parsedFormSpecificData).filter(key => key !== 'waterUses');
      if (formDataKeys.length > 0) {
        if (yPos > 250) {
          doc.addPage();
          yPos = 15;
        }

        const formData = formDataKeys.map(key => [
          this.formatKey(key),
          this.formatValue(this.parsedFormSpecificData[key])
        ]);

        autoTable(doc, {
          startY: yPos,
          head: [['Field', 'Value']],
          body: formData,
          theme: 'grid',
          headStyles: { fillColor: [230, 126, 34] },
          styles: { fontSize: 8 }
        });

        yPos = (doc as any).lastAutoTable.finalY + 10;
      }
    }

    // User Account Section
    if (this.data.fullApplication.sysUserAccount) {
      if (yPos > 250) {
        doc.addPage();
        yPos = 15;
      }
      this.addSectionHeader(doc, 'Applicant Information', yPos);
      yPos += 7;

      const user = this.data.fullApplication.sysUserAccount;
      const userData = [
        ['Name', `${user.firstName} ${user.lastName}`],
        ['Email', user.emailAddress],
        ['Phone', user.phoneNumber],
        ['District', user.coreDistrict?.name || 'N/A'],
        ['National ID', user.nationalId || 'N/A'],
        ['Designation', user.designation || 'N/A'],
        ['User Group', user.sysUserGroup?.name || 'N/A']
      ];

      autoTable(doc, {
        startY: yPos,
        head: [['Field', 'Value']],
        body: userData,
        theme: 'grid',
        headStyles: { fillColor: [52, 73, 94] },
        styles: { fontSize: 9 }
      });
    }

    // Save PDF
    const fileName = `Application_${this.data.fullApplication.id.substring(0, 8)}_${new Date().getTime()}.pdf`;
    doc.save(fileName);
  }

  addSectionHeader(doc: jsPDF, title: string, yPos: number): void {
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(52, 73, 94);
    doc.text(title, 15, yPos);
    doc.setTextColor(0, 0, 0);
  }

  onOpenInNewTab(): void {
    if (this.data.documentUrl) {
      window.open(this.data.documentUrl, '_blank');
    }
  }

  protected getFileName(): string {
    return this.data.documentUrl?.split('/').pop() || 'document';
  }

  getFileType(): string {
    const extension = this.data.documentUrl?.split('.').pop()?.toLowerCase();
    return extension || 'unknown';
  }

  isPdf(): boolean {
    return this.getFileType() === 'pdf';
  }

  isImage(): boolean {
    const imageTypes = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'svg'];
    return imageTypes.includes(this.getFileType());
  }

  isVideo(): boolean {
    const videoTypes = ['mp4', 'avi', 'mov', 'wmv', 'flv', 'webm'];
    return videoTypes.includes(this.getFileType());
  }

  isText(): boolean {
    const textTypes = ['txt', 'json', 'xml', 'csv'];
    return textTypes.includes(this.getFileType());
  }

  canPreview(): boolean {
    return this.isPdf() || this.isImage() || this.isVideo() || this.isText();
  }

  formatKey(key: string): string {
    // Convert camelCase to Title Case with spaces
    return key
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, str => str.toUpperCase())
      .trim();
  }

  formatValue(value: any): string {
    if (value === null || value === undefined) {
      return 'N/A';
    }
    if (typeof value === 'boolean') {
      return value ? 'Yes' : 'No';
    }
    if (typeof value === 'object') {
      return JSON.stringify(value, null, 2);
    }
    return String(value);
  }

  getObjectKeys(obj: any): string[] {
    return obj ? Object.keys(obj) : [];
  }
}