import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { CoreLicenseTypeService } from '../../../shared/services/core-license-type.service';
import { CoreFeesTypeService } from '../../../shared/services/core-fees-type.service';
import { CoreLicenseType } from '../../../shared/schema/core-license-type';
import { MatDialog } from '@angular/material/dialog';
import { MatMenuModule } from '@angular/material/menu';
import { LicenseTypeDetailsDialog } from './dialogs/license-type-details-dialog.component';
import { UpdatePricingDialog } from './dialogs/update-pricing-dialog.component';
import { AddLicenseTypeDialog } from './dialogs/add-license-type-dialog.component';



@Component({
  selector: 'app-license-pricing',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatCardModule, MatTableModule, MatButtonModule,
    MatIconModule, MatInputModule, MatSelectModule, MatDatepickerModule,
    MatNativeDateModule, MatProgressSpinnerModule, MatMenuModule
  ],
  template: `
    <div class="pricing-container">
      <mat-card>
        <mat-card-header>
          <mat-card-title>License Pricing Management</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <div class="controls">
            <button mat-raised-button color="primary" (click)="addLicenseType()">
              <mat-icon>add</mat-icon> Add License Type
            </button>
          </div>

          <div *ngIf="loading" class="loading">
            <mat-spinner></mat-spinner>
          </div>

          <table mat-table [dataSource]="licenseTypes" *ngIf="!loading">
            <ng-container matColumnDef="name">
              <th mat-header-cell *matHeaderCellDef>License Type</th>
              <td mat-cell *matCellDef="let element">{{element.name}}</td>
            </ng-container>

            <ng-container matColumnDef="description">
              <th mat-header-cell *matHeaderCellDef>Description</th>
              <td mat-cell *matCellDef="let element">{{element.description}}</td>
            </ng-container>

            <ng-container matColumnDef="applicationFees">
              <th mat-header-cell *matHeaderCellDef>Application Fees</th>
              <td mat-cell *matCellDef="let element">{{element.applicationFees | currency}}</td>
            </ng-container>

            <ng-container matColumnDef="licenseFees">
              <th mat-header-cell *matHeaderCellDef>License Fees</th>
              <td mat-cell *matCellDef="let element">{{element.licenseFees | currency}}</td>
            </ng-container>

            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef>Actions</th>
              <td mat-cell *matCellDef="let element">
                <button mat-icon-button [matMenuTriggerFor]="actionMenu">
                  <mat-icon>more_vert</mat-icon>
                </button>
                <mat-menu #actionMenu="matMenu">
                  <button mat-menu-item (click)="viewDetails(element)">
                    <mat-icon>visibility</mat-icon>
                    <span>View Details</span>
                  </button>
                  <button mat-menu-item (click)="updatePricing(element)">
                    <mat-icon>edit</mat-icon>
                    <span>Update License Prices</span>
                  </button>
                </mat-menu>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
          </table>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .pricing-container { padding: 20px; }
    .controls { display: flex; gap: 16px; margin-bottom: 20px; align-items: center; }
    .loading { text-align: center; padding: 40px; }
    mat-form-field { min-width: 120px; }
  `]
})
export class LicensePricingComponent implements OnInit {
  licenseTypes: CoreLicenseType[] = [];
  loading = false;
  displayedColumns = ['name', 'description', 'applicationFees', 'licenseFees', 'actions'];

  constructor(
    private licenseTypeService: CoreLicenseTypeService,
    private feesTypeService: CoreFeesTypeService,
    private dialog: MatDialog
  ) {}

  ngOnInit() {
    this.loadLicenseTypes();
  }

  async loadLicenseTypes() {
    this.loading = true;
    try {
      this.licenseTypes = await this.licenseTypeService.getAll();
    } catch (error) {
      console.error('Error loading license types:', error);
    } finally {
      this.loading = false;
    }
  }

  viewDetails(licenseType: CoreLicenseType) {
    this.dialog.open(LicenseTypeDetailsDialog, {
      width: '600px',
      data: licenseType
    });
  }

  updatePricing(licenseType: CoreLicenseType) {
    this.dialog.open(UpdatePricingDialog, {
      width: '500px',
      data: licenseType
    }).afterClosed().subscribe(result => {
      if (result) {
        this.loadLicenseTypes();
      }
    });
  }

  addLicenseType() {
    this.dialog.open(AddLicenseTypeDialog, {
      width: '600px'
    }).afterClosed().subscribe(result => {
      if (result) {
        this.loadLicenseTypes();
      }
    });
  }
}