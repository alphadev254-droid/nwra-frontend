import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-water-permits',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatIconModule],
  template: `
    <div style="padding: 20px;">
      <mat-card>
        <mat-card-header>
          <mat-card-title>
            <mat-icon>water</mat-icon>
            Water Permits Report
          </mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <p>Water permits reporting functionality will be implemented here.</p>
        </mat-card-content>
      </mat-card>
    </div>
  `
})
export class WaterPermitsComponent {}