import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class CsvExportService {

  constructor() { }

  generateWaterPermitsDistributionCSV(reportData: any): void {
    if (!reportData?.waterResourceAreas) {
      console.error('No data available for CSV export');
      return;
    }

    const headers = ['Area Name', 'Approved Licenses', '% of Total', 'Units Count', 'Status'];
    const csvContent = [
      headers.join(','),
      ...reportData.waterResourceAreas.map((area: any) => [
        `"${area.areaName || 'Unknown'}"`,
        area.approvedLicenses || 0,
        (area.percentageOfTotal || 0).toFixed(2),
        area.unitsCount || 0,
        `"${area.distributionStatus || 'Unknown'}"`
      ].join(','))
    ].join('\n');

    this.downloadCSV(csvContent, 'water-permits-distribution-report.csv');
  }

  generateWaterAllocationLevelCSV(reportData: any): void {
    if (!reportData?.waterResourceAreas) {
      console.error('No data available for CSV export');
      return;
    }

    const headers = ['Area Name', 'Abstraction (m³/day)', 'Runoff (m³/day)', 'Allocation Level (%)', 'Active Permits', 'Status'];
    const csvContent = [
      headers.join(','),
      ...reportData.waterResourceAreas.map((area: any) => [
        `"${area.areaName || 'Unknown'}"`,
        area.abstraction || 0,
        area.runoff || 0,
        (area.level || 0).toFixed(2),
        area.permits || 0,
        `"${area.status || 'Unknown'}"`
      ].join(','))
    ].join('\n');

    this.downloadCSV(csvContent, 'water-allocation-level-report.csv');
  }

  generateWaterUseDistributionCSV(reportData: any): void {
    if (!reportData?.waterResourceAreas) {
      console.error('No data available for CSV export');
      return;
    }

    const headers = ['Area Name', 'Total Abstraction (m³/day)', '% of National', 'Active Permits', 'Status'];
    const csvContent = [
      headers.join(','),
      ...reportData.waterResourceAreas.map((area: any) => [
        `"${area.areaName || 'Unknown'}"`,
        (area.totalAbstraction || 0).toFixed(2),
        (area.percentageOfNational || 0).toFixed(2),
        area.activeAbstractionPermits || 0,
        `"${area.abstractionStatus || 'Unknown'}"`
      ].join(','))
    ].join('\n');

    this.downloadCSV(csvContent, 'water-use-distribution-report.csv');
  }

  generateWaterDischargeDistributionCSV(reportData: any): void {
    if (!reportData?.waterResourceAreas) {
      console.error('No data available for CSV export');
      return;
    }

    const headers = ['Area Name', 'Total Discharge (m³/day)', '% of National', 'Active Permits', 'Status'];
    const csvContent = [
      headers.join(','),
      ...reportData.waterResourceAreas.map((area: any) => [
        `"${area.areaName || 'Unknown'}"`,
        (area.totalDischarge || 0).toFixed(2),
        (area.percentageOfNational || 0).toFixed(2),
        area.activeDischargePermits || 0,
        `"${area.dischargeStatus || 'Unknown'}"`
      ].join(','))
    ].join('\n');

    this.downloadCSV(csvContent, 'water-discharge-distribution-report.csv');
  }

  generateWaterLicenseRevenueDistributionCSV(reportData: any): void {
    if (!reportData?.waterResourceAreas) {
      console.error('No data available for CSV export');
      return;
    }

    const headers = ['Area Name', 'License Revenue (MWK)', '% of Total Revenue', 'Paid Licenses', 'Status'];
    const csvContent = [
      headers.join(','),
      ...reportData.waterResourceAreas.map((area: any) => [
        `"${area.areaName || 'Unknown'}"`,
        (area.licenseRevenue || 0).toFixed(2),
        (area.percentageOfTotalRevenue || 0).toFixed(2),
        area.paidLicensesCount || 0,
        `"${area.revenueStatus || 'Unknown'}"`
      ].join(','))
    ].join('\n');

    this.downloadCSV(csvContent, 'water-license-revenue-distribution-report.csv');
  }

  generateLargestRevenueLicencesCSV(reportData: any): void {
    if (!reportData?.largestRevenueLicences) {
      console.error('No data available for CSV export');
      return;
    }

    const headers = ['Rank', 'Applicant Name', 'Organization', 'Revenue Amount (MWK)', '% of Total Revenue', 'Category'];
    const csvContent = [
      headers.join(','),
      ...reportData.largestRevenueLicences.map((licence: any) => [
        licence.rank || 'N/A',
        `"${licence.applicantName || 'Unknown'}"`,
        `"${licence.organization || 'Unknown'}"`,
        (licence.revenueAmount || 0).toFixed(2),
        (licence.percentageOfTotal || 0).toFixed(2),
        `"${licence.revenueCategory || 'Unknown'}"`
      ].join(','))
    ].join('\n');

    this.downloadCSV(csvContent, 'largest-revenue-licences-report.csv');
  }

  generateLargestDebtHoldersCSV(reportData: any): void {
    if (!reportData?.largestDebtHolders) {
      console.error('No data available for CSV export');
      return;
    }

    const headers = ['Rank', 'Applicant Name', 'Organization', 'Debt Amount (MWK)', '% of Total Debt', 'Category'];
    const csvContent = [
      headers.join(','),
      ...reportData.largestDebtHolders.map((holder: any) => [
        holder.rank || 'N/A',
        `"${holder.applicantName || 'Unknown'}"`,
        `"${holder.organization || 'Unknown'}"`,
        (holder.debtAmount || 0).toFixed(2),
        (holder.percentageOfTotal || 0).toFixed(2),
        `"${holder.debtCategory || 'Unknown'}"`
      ].join(','))
    ].join('\n');

    this.downloadCSV(csvContent, 'largest-debt-holders-report.csv');
  }

  generateWaterLicenseDebtDistributionCSV(reportData: any): void {
    if (!reportData?.waterResourceAreas) {
      console.error('No data available for CSV export');
      return;
    }

    const headers = ['Area Name', 'Unpaid Debt (MWK)', '% of Total Debt', 'Unpaid Payments', 'Status'];
    const csvContent = [
      headers.join(','),
      ...reportData.waterResourceAreas.map((area: any) => [
        `"${area.areaName || 'Unknown'}"`,
        (area.unpaidDebt || 0).toFixed(2),
        (area.percentageOfTotalDebt || 0).toFixed(2),
        area.unpaidPaymentsCount || 0,
        `"${area.debtStatus || 'Unknown'}"`
      ].join(','))
    ].join('\n');

    this.downloadCSV(csvContent, 'water-license-debt-distribution-report.csv');
  }

  private downloadCSV(content: string, filename: string): void {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}