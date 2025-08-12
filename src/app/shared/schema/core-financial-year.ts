export interface CoreFinancialYear {
  id?: string;
  name: string;
  description?: string;
  startDate: Date;
  endDate: Date;
  status: 'ACTIVE' | 'CLOSED' | 'PENDING';
  createdBy?: string;
  createdAt?: Date;
}