import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';

@Component({
  selector: 'app-water-permits',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatIconModule, MatButtonModule, MatMenuModule],
  template: `
    <div style="padding: 20px;">
      <mat-card>
        <mat-card-header>
          <mat-card-title>
            <mat-icon>water</mat-icon>
            Water Permits Report
          </mat-card-title>
          <div class="header-actions">
            <button mat-button [matMenuTriggerFor]="downloadMenu">
              <mat-icon>download</mat-icon>
              Download
              <mat-icon>arrow_drop_down</mat-icon>
            </button>
            <mat-menu #downloadMenu="matMenu">
              <button mat-menu-item (click)="downloadPDF()">
                <mat-icon>picture_as_pdf</mat-icon>
                <span>Download PDF</span>
              </button>
              <button mat-menu-item (click)="downloadCSV()">
                <mat-icon>table_view</mat-icon>
                <span>Download CSV</span>
              </button>
            </mat-menu>
          </div>
        </mat-card-header>
        <mat-card-content>
          <p>Water permits reporting functionality will be implemented here.</p>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .header-actions {
      margin-left: auto;
    }
    mat-card-header {
      display: flex;
      align-items: center;
    }
  `]
})
export class WaterPermitsComponent {
  
  downloadPDF() {
    console.log('Downloading PDF...');
  }

  downloadCSV() {
    console.log('Downloading CSV...');
  }
}