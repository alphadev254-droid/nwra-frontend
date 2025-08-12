import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ImageOptimizerService {

  optimizeImageDisplay(imgElement: HTMLImageElement): void {
    // Set max dimensions to prevent oversized rendering
    const maxWidth = 400;
    const maxHeight = 300;
    
    imgElement.style.maxWidth = `${maxWidth}px`;
    imgElement.style.maxHeight = `${maxHeight}px`;
    imgElement.style.width = 'auto';
    imgElement.style.height = 'auto';
    imgElement.style.objectFit = 'contain';
  }
}