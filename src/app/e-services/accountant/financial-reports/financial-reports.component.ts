import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTabsModule } from '@angular/material/tabs';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatMenuModule } from '@angular/material/menu';
import { MatDialog } from '@angular/material/dialog';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../../shared/services/auth.service';
import { provideNativeDateAdapter } from '@angular/material/core';
import { CoreFinancialYearService } from '../../../shared/services/core-financial-year.service';
import { CoreFinancialYear } from '../../../shared/schema/core-financial-year';
import { AddFinancialYearDialog } from './dialogs/add-financial-year-dialog.component';
import { FinancialYearDetailsDialog } from './dialogs/financial-year-details-dialog.component';
import { environment } from '../../../../environments/environment';

interface Payment {
  id: string;
  amountPaid: number;
  paymentStatus: string;
  paymentMethod: string;
  dateCreated: string;
  coreLicenseApplication: any;
  coreFeesType: any;
  coreFinancialYear: any;
}

@Component({
  selector: 'app-financial-reports',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatTabsModule, MatCardModule, MatTableModule,
    MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule,
    MatDatepickerModule, MatNativeDateModule, MatSelectModule, MatProgressSpinnerModule,
    MatChipsModule, MatMenuModule
  ],

  template: `
    <div class="financial-reports-container">
      <mat-tab-group>
        <mat-tab label="Financial Years">
          <div class="tab-content">
            <mat-card>
              <mat-card-header>
                <mat-card-title>Financial Years Management</mat-card-title>
                <div class="header-actions" *ngIf="!isManager()">
                  <button mat-raised-button color="primary" (click)="addFinancialYear()">
                    <mat-icon>add</mat-icon> Add Financial Year
                  </button>
                </div>
              </mat-card-header>
              <mat-card-content>
                <div *ngIf="loading" class="loading">
                  <mat-spinner></mat-spinner>
                </div>

                <table mat-table [dataSource]="financialYears" *ngIf="!loading">
                  <ng-container matColumnDef="name">
                    <th mat-header-cell *matHeaderCellDef>Name</th>
                    <td mat-cell *matCellDef="let element">{{element.name}}</td>
                  </ng-container>

                  <ng-container matColumnDef="startDate">
                    <th mat-header-cell *matHeaderCellDef>Start Date</th>
                    <td mat-cell *matCellDef="let element">{{element.startDate | date}}</td>
                  </ng-container>

                  <ng-container matColumnDef="endDate">
                    <th mat-header-cell *matHeaderCellDef>End Date</th>
                    <td mat-cell *matCellDef="let element">{{element.endDate | date}}</td>
                  </ng-container>

                  <ng-container matColumnDef="status">
                    <th mat-header-cell *matHeaderCellDef>Status</th>
                    <td mat-cell *matCellDef="let element">
                      <mat-chip [color]="getStatusColor(element.status)">
                        {{element.status}}
                      </mat-chip>
                    </td>
                  </ng-container>

                  <ng-container matColumnDef="createdAt">
                    <th mat-header-cell *matHeaderCellDef>Created</th>
                    <td mat-cell *matCellDef="let element">{{element.createdAt | date}}</td>
                  </ng-container>

                  <ng-container matColumnDef="actions">
                    <th mat-header-cell *matHeaderCellDef>Actions</th>
                    <td mat-cell *matCellDef="let element">
                      <button mat-icon-button [matMenuTriggerFor]="menu">
                        <mat-icon>more_vert</mat-icon>
                      </button>
                      <mat-menu #menu="matMenu">
                        <button mat-menu-item (click)="viewDetails(element)">
                          <mat-icon>visibility</mat-icon>
                          <span>View Details</span>
                        </button>
                        <button mat-menu-item *ngIf="element.status === 'ACTIVE'" (click)="requestClose(element)">
                          <mat-icon>lock</mat-icon>
                          <span>Request Close</span>
                        </button>
                        <button mat-menu-item *ngIf="element.status === 'PENDING' && isManager()" (click)="approveFinancialYear(element)">
                          <mat-icon>check</mat-icon>
                          <span>Approve</span>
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
        </mat-tab>
        
        <mat-tab label="Financial Transactions">
          <div class="tab-content">
            <mat-card>
              <mat-card-header>
                <mat-card-title>Financial Transactions</mat-card-title>
              </mat-card-header>
              <mat-card-content>
                <div class="filter-section">
                  <mat-form-field>
                    <mat-label>Financial Year</mat-label>
                    <mat-select [(value)]="selectedFinancialYearId" (selectionChange)="onFinancialYearChange()">
                      <mat-option value="">Select Financial Year</mat-option>
                      <mat-option *ngFor="let year of financialYears" [value]="year.id">
                        {{year.name}} ({{year.status}})
                      </mat-option>
                    </mat-select>
                  </mat-form-field>
                </div>

                <div *ngIf="transactionsLoading" class="loading">
                  <mat-spinner></mat-spinner>
                </div>

                <table mat-table [dataSource]="payments" *ngIf="!transactionsLoading && selectedFinancialYearId">
                  <ng-container matColumnDef="number">
                    <th mat-header-cell *matHeaderCellDef>#</th>
                    <td mat-cell *matCellDef="let element; let i = index">{{i + 1}}</td>
                  </ng-container>

                  <ng-container matColumnDef="amount">
                    <th mat-header-cell *matHeaderCellDef>Amount</th>
                    <td mat-cell *matCellDef="let element">MWK {{element.amountPaid | number:'1.2-2'}}</td>
                  </ng-container>

                  <ng-container matColumnDef="paymentMethod">
                    <th mat-header-cell *matHeaderCellDef>Payment Method</th>
                    <td mat-cell *matCellDef="let element">{{element.paymentMethod || 'N/A'}}</td>
                  </ng-container>

                  <ng-container matColumnDef="status">
                    <th mat-header-cell *matHeaderCellDef>Status</th>
                    <td mat-cell *matCellDef="let element">
                      <mat-chip [color]="getPaymentStatusColor(element.paymentStatus)">
                        {{element.paymentStatus}}
                      </mat-chip>
                    </td>
                  </ng-container>

                  <ng-container matColumnDef="feeType">
                    <th mat-header-cell *matHeaderCellDef>Fee Type</th>
                    <td mat-cell *matCellDef="let element">{{element.coreFeesType?.name || 'N/A'}}</td>
                  </ng-container>

                  <ng-container matColumnDef="dateCreated">
                    <th mat-header-cell *matHeaderCellDef>Date Created</th>
                    <td mat-cell *matCellDef="let element">{{element.dateCreated | date}}</td>
                  </ng-container>

                  <tr mat-header-row *matHeaderRowDef="transactionColumns"></tr>
                  <tr mat-row *matRowDef="let row; columns: transactionColumns;"></tr>
                </table>

                <div *ngIf="!transactionsLoading && selectedFinancialYearId && payments.length === 0" class="no-data">
                  No payments found for the selected financial year.
                </div>
              </mat-card-content>
            </mat-card>
          </div>
        </mat-tab>
      </mat-tab-group>
    </div>
  `,
  styles: [`
    .financial-reports-container { padding: 20px; }
    .tab-content { padding: 20px 0; }
    .header-actions { margin-left: auto; }
    .loading { text-align: center; padding: 40px; }
    mat-card-header { display: flex; align-items: center; }
    .filter-section { margin-bottom: 20px; }
    .no-data { text-align: center; padding: 40px; color: #666; }
  `]
})
export class FinancialReportsComponent implements OnInit {
  financialYears: CoreFinancialYear[] = [];
  loading = false;
  displayedColumns = ['name', 'startDate', 'endDate', 'status', 'createdAt', 'actions'];
  
  // Financial Transactions properties
  selectedFinancialYearId: string = '';
  payments: Payment[] = [];
  transactionsLoading = false;
  transactionColumns = ['number', 'amount', 'paymentMethod', 'status', 'feeType', 'dateCreated'];

  constructor(
      private financialYearService: CoreFinancialYearService,
      private dialog: MatDialog,
      private authService: AuthService,
      private http: HttpClient
  ) {}

  ngOnInit() {
    this.loadFinancialYears();
  }

  async loadFinancialYears() {
    this.loading = true;
    try {
      this.financialYears = await this.financialYearService.getAll();
    } catch (error) {
      console.error('Error loading financial years:', error);
    } finally {
      this.loading = false;
    }
  }

  addFinancialYear() {
    this.dialog.open(AddFinancialYearDialog, {
      width: '600px'
    }).afterClosed().subscribe(result => {
      if (result) {
        this.loadFinancialYears();
      }
    });
  }

  async requestClose(financialYear: CoreFinancialYear) {
    try {
      await this.financialYearService.update(financialYear.id, { status: 'PENDING' });
      this.loadFinancialYears();
    } catch (error) {
      console.error('Error requesting close:', error);
    }
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'ACTIVE': return 'primary';
      case 'PENDING': return 'accent';
      case 'CLOSED': return 'warn';
      default: return 'basic';
    }
  }

  isManager(): boolean {
    const currentUser = this.authService.getCurrentUser();
    return currentUser?.sysUserGroup?.name?.toLowerCase() === 'licensing_manager';
  }

  viewDetails(financialYear: CoreFinancialYear) {
    this.dialog.open(FinancialYearDetailsDialog, {
      width: '500px',
      data: financialYear
    }).afterClosed().subscribe(result => {
      if (result) {
        this.loadFinancialYears();
      }
    });
  }

  async approveFinancialYear(financialYear: CoreFinancialYear) {
    try {
      await this.financialYearService.update(financialYear.id, { status: 'ACTIVE' });
      this.loadFinancialYears();
    } catch (error) {
      console.error('Error approving financial year:', error);
    }
  }

  onFinancialYearChange() {
    if (this.selectedFinancialYearId) {
      this.loadPayments();
    }
  }

  loadPayments() {
    if (!this.selectedFinancialYearId) return;
    
    this.transactionsLoading = true;
    this.http.get<Payment[]>(`${environment.apiURL}/licensing-manager/financial-transactions`, {
      params: { financialYearId: this.selectedFinancialYearId }
    }).subscribe({
      next: (data) => {
        this.payments = data;
        this.transactionsLoading = false;
      },
      error: (error) => {
        console.error('Error loading payments:', error);
        this.transactionsLoading = false;
      }
    });
  }

  getPaymentStatusColor(status: string): string {
    switch (status?.toLowerCase()) {
      case 'paid': return 'primary';
      case 'pending': return 'warn';
      case 'failed': return 'warn';
      default: return 'basic';
    }
  }
}