import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

interface ImageDialogData {
  imageData: string;
  title: string;
  fieldKey: string;
}

@Component({
  selector: 'app-image-viewer-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule],
  template: `
    <div class="image-viewer-container">
      <div class="image-viewer-header">
        <h2 mat-dialog-title>{{ data.title }}</h2>
        <button mat-icon-button (click)="close()" class="close-button">
          <mat-icon>close</mat-icon>
        </button>
      </div>
      
      <div class="image-viewer-content" mat-dialog-content>
        <div class="image-container">
          <img 
            [src]="data.imageData" 
            [alt]="data.title"
            class="fullscreen-image"
            (click)="toggleZoom()"
            [class.zoomed]="isZoomed"
          />
        </div>
      </div>
      
      <div class="image-viewer-actions" mat-dialog-actions>
        <button mat-button (click)="downloadImage()" class="download-btn">
          <mat-icon>download</mat-icon>
          Download
        </button>
        <button mat-button (click)="toggleZoom()" class="zoom-btn">
          <mat-icon>{{ isZoomed ? 'zoom_out' : 'zoom_in' }}</mat-icon>
          {{ isZoomed ? 'Zoom Out' : 'Zoom In' }}
        </button>
        <button mat-button (click)="close()" class="close-btn">
          <mat-icon>close</mat-icon>
          Close
        </button>
      </div>
    </div>
  `,
  styles: [`
    .image-viewer-container {
      display: flex;
      flex-direction: column;
      max-height: 90vh;
      max-width: 90vw;
      width: auto;
      height: auto;
    }

    .image-viewer-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 24px;
      border-bottom: 1px solid #e0e0e0;
      background: #fafafa;
    }

    .image-viewer-header h2 {
      margin: 0;
      color: #333;
      font-size: 1.5rem;
      font-weight: 500;
    }

    .close-button {
      color: #666;
    }

    .image-viewer-content {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
      background: #f5f5f5;
      overflow: auto;
      max-height: 70vh;
    }

    .image-container {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      height: 100%;
    }

    .fullscreen-image {
      max-width: 100%;
      max-height: 100%;
      object-fit: contain;
      cursor: pointer;
      transition: transform 0.3s ease;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }

    .fullscreen-image.zoomed {
      transform: scale(1.5);
      cursor: zoom-out;
    }

    .image-viewer-actions {
      display: flex;
      justify-content: center;
      gap: 12px;
      padding: 16px 24px;
      border-top: 1px solid #e0e0e0;
      background: #fafafa;
    }

    .download-btn {
      background: #4caf50;
      color: white;
    }

    .download-btn:hover {
      background: #45a049;
    }

    .zoom-btn {
      background: #2196f3;
      color: white;
    }

    .zoom-btn:hover {
      background: #1976d2;
    }

    .close-btn {
      background: #f44336;
      color: white;
    }

    .close-btn:hover {
      background: #d32f2f;
    }

    ::ng-deep .image-viewer-dialog {
      z-index: 9999 !important;
    }

    ::ng-deep .image-viewer-dialog .mat-mdc-dialog-container {
      padding: 0;
      border-radius: 12px;
      overflow: hidden;
      z-index: 9999 !important;
    }

    ::ng-deep .image-viewer-dialog .mat-mdc-dialog-surface {
      border-radius: 12px;
      z-index: 9999 !important;
    }

    ::ng-deep .cdk-overlay-pane {
      z-index: 9999 !important;
    }

    @media (max-width: 768px) {
      .image-viewer-container {
        max-height: 95vh;
        max-width: 95vw;
      }

      .image-viewer-header {
        padding: 12px 16px;
      }

      .image-viewer-header h2 {
        font-size: 1.2rem;
      }

      .image-viewer-content {
        padding: 15px;
        max-height: 65vh;
      }

      .image-viewer-actions {
        flex-direction: column;
        gap: 8px;
        padding: 12px 16px;
      }

      .fullscreen-image.zoomed {
        transform: scale(1.2);
      }
    }
  `]
})
export class ImageViewerDialogComponent {
  isZoomed = false;

  constructor(
    public dialogRef: MatDialogRef<ImageViewerDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ImageDialogData
  ) {}

  close(): void {
    this.dialogRef.close();
  }

  toggleZoom(): void {
    this.isZoomed = !this.isZoomed;
  }

  downloadImage(): void {
    try {
      // Convert data URL to blob and download
      const byteCharacters = atob(this.data.imageData.split(',')[1]);
      const byteNumbers = new Array(byteCharacters.length);
      
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray]);
      
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${this.data.fieldKey}_image.${this.getFileExtension()}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading image:', error);
    }
  }

  private getFileExtension(): string {
    const mimeType = this.data.imageData.split(';')[0].split(':')[1];
    switch (mimeType) {
      case 'image/jpeg':
      case 'image/jpg':
        return 'jpg';
      case 'image/png':
        return 'png';
      case 'image/gif':
        return 'gif';
      case 'image/webp':
        return 'webp';
      default:
        return 'jpg';
    }
  }
}