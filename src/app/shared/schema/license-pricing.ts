import { BaseEntity } from "./base-entity";

export interface LicensePricing extends BaseEntity {
  licenseTypeId: string;
  licenseTypeName?: string;
  basePrice: number;
  processingFee: number;
  renewalFee: number;
  effectiveDate: Date;
  expiryDate?: Date;
  isActive: boolean;
  financialYear: string;
  createdBy?: string;
  updatedBy?: string;
}

export interface FinancialYearTransaction extends BaseEntity {
  applicationId: string;
  licenseTypeId: string;
  transactionType: 'APPLICATION' | 'RENEWAL' | 'PROCESSING' | 'PENALTY';
  amount: number;
  paymentStatus: 'PENDING' | 'PAID' | 'OVERDUE' | 'CANCELLED';
  financialYear: string;
  transactionDate: Date;
  paymentDate?: Date;
  referenceNumber: string;
  applicantName?: string;
  licenseTypeName?: string;
}