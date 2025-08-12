import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { LicensePricingService } from '../../../shared/services/license-pricing.service';


@Component({
  selector: 'app-financial-transactions',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatCardModule, MatTableModule, MatButtonModule,
    MatIconModule, MatSelectModule, MatInputModule, MatChipsModule, MatProgressSpinnerModule
  ],
  template: `
    <div class="transactions-container">
      <mat-card>
        <mat-card-header>
          <mat-card-title>Financial Year Transactions</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <div class="controls">
            <mat-form-field>
              <mat-label>Financial Year</mat-label>
              <mat-select [(value)]="selectedFinancialYear" (selectionChange)="loadTransactions()">
                <mat-option *ngFor="let year of financialYears" [value]="year">{{year}}</mat-option>
              </mat-select>
            </mat-form-field>

          </div>

          <div class="summary-cards" *ngIf="summary">
            <mat-card class="summary-card">
              <mat-card-content>
                <h3>Total Revenue</h3>
                <p class="amount">{{summary.totalRevenue | currency}}</p>
              </mat-card-content>
            </mat-card>
          </div>

          <div *ngIf="loading" class="loading">
            <mat-spinner></mat-spinner>
          </div>

          <table mat-table [dataSource]="transactions" *ngIf="!loading">
            <ng-container matColumnDef="number">
              <th mat-header-cell *matHeaderCellDef>#</th>
              <td mat-cell *matCellDef="let element; let i = index">{{i + 1}}</td>
            </ng-container>

            <ng-container matColumnDef="applicantName">
              <th mat-header-cell *matHeaderCellDef>Applicant</th>
              <td mat-cell *matCellDef="let element">{{element.coreLicenseApplication?.destOwnerFullname || element.coreLicenseApplication?.sourceOwnerFullname || 'N/A'}}</td>
            </ng-container>

            <ng-container matColumnDef="licenseTypeName">
              <th mat-header-cell *matHeaderCellDef>License Type</th>
              <td mat-cell *matCellDef="let element">{{element.coreLicenseApplication?.coreLicenseType?.name || 'N/A'}}</td>
            </ng-container>

            <ng-container matColumnDef="transactionType">
              <th mat-header-cell *matHeaderCellDef>Type</th>
              <td mat-cell *matCellDef="let element">
                <mat-chip [color]="getTypeColor(element.coreFeesType?.name)">
                  {{element.coreFeesType?.name || 'N/A'}}
                </mat-chip>
              </td>
            </ng-container>

            <ng-container matColumnDef="amount">
              <th mat-header-cell *matHeaderCellDef>Amount</th>
              <td mat-cell *matCellDef="let element">{{element.amountPaid | currency}}</td>
            </ng-container>

            <ng-container matColumnDef="paymentStatus">
              <th mat-header-cell *matHeaderCellDef>Status</th>
              <td mat-cell *matCellDef="let element">
                <mat-chip [color]="getStatusColor(element.paymentStatus)">
                  {{element.paymentStatus}}
                </mat-chip>
              </td>
            </ng-container>

            <ng-container matColumnDef="transactionDate">
              <th mat-header-cell *matHeaderCellDef>Transaction Date</th>
              <td mat-cell *matCellDef="let element">{{element.dateCreated | date}}</td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
          </table>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .transactions-container { padding: 20px; }
    .controls { display: flex; gap: 16px; margin-bottom: 20px; align-items: center; }
    .summary-cards { display: grid; grid-template-columns: 1fr; gap: 16px; margin-bottom: 20px; max-width: 300px; }
    .summary-card { text-align: center; }
    .amount { font-size: 24px; font-weight: bold; color: #1976d2; margin: 0; }
    .count { font-size: 24px; font-weight: bold; color: #388e3c; margin: 0; }
    .loading { text-align: center; padding: 40px; }
    mat-form-field { min-width: 150px; }
  `]
})
export class FinancialTransactionsComponent implements OnInit {
  transactions: any[] = [];
  financialYears: string[] = [];
  selectedFinancialYear = new Date().getFullYear().toString();

  loading = false;
  summary: any = null;
  displayedColumns = ['number', 'applicantName', 'licenseTypeName', 'transactionType', 'amount', 'paymentStatus', 'transactionDate'];

  constructor(private pricingService: LicensePricingService) {}

  ngOnInit() {
    this.loadFinancialYears();
    this.loadTransactions();
  }

  async loadFinancialYears() {
    try {
      this.financialYears = await this.pricingService.getFinancialYears();
    } catch (error) {
      console.error('Error loading financial years:', error);
    }
  }

  async loadTransactions() {
    this.loading = true;
    try {
      this.transactions = await this.pricingService.getFinancialYearTransactions(this.selectedFinancialYear);
      this.calculateSummary();
    } catch (error) {
      console.error('Error loading transactions:', error);
    } finally {
      this.loading = false;
    }
  }

  calculateSummary() {
    const totalRevenue = this.transactions.reduce((sum, transaction) => sum + (transaction.amountPaid || 0), 0);
    this.summary = { totalRevenue };
  }

  getTypeColor(type: string): string {
    switch (type) {
      case 'Application fee': return 'primary';
      case 'License fees': return 'accent';
      case 'Processing fee': return 'warn';
      case 'Penalty fee': return 'warn';
      default: return 'basic';
    }
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'VERIFIED': return 'primary';
      case 'PENDING': return 'accent';
      case 'AWAITING_APPROVAL': return 'warn';
      case 'REJECTED': return 'warn';
      default: return 'basic';
    }
  }
}