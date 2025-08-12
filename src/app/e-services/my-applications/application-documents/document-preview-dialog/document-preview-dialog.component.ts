import {Component, Inject} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef, MatDialogModule} from '@angular/material/dialog';
import {MatButton, MatIconButton} from '@angular/material/button';
import {MatIcon} from '@angular/material/icon';
import {NgIf} from '@angular/common';
import {CoreApplicationDocument} from '../../../../shared/schema/core-application-document';
import {SafeResourceUrlPipe} from '../../../../shared/pipes/safe-resource-url.pipe';
import {COMMON_MODULES} from "../../../../custom-material/custom-material.module";

export interface DialogData {
  document: CoreApplicationDocument;
  documentUrl: string;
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
        SafeResourceUrlPipe,
        COMMON_MODULES
    ],
  templateUrl: './document-preview-dialog.component.html',
  styleUrl: './document-preview-dialog.component.scss'
})
export class DocumentPreviewDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<DocumentPreviewDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData
  ) {}

  onClose(): void {
    this.dialogRef.close();
  }

  onDownload(): void {
    // Create a temporary link element and trigger download
    const link = document.createElement('a');
    link.href = this.data.documentUrl;
    link.download = this.getFileName();
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  onOpenInNewTab(): void {
    window.open(this.data.documentUrl, '_blank');
  }

  protected getFileName(): string {
    return this.data.documentUrl.split('/').pop() || 'document';
  }

  getFileType(): string {
    const extension = this.data.documentUrl.split('.').pop()?.toLowerCase();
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
}