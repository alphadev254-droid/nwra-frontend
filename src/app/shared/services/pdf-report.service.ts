import { Injectable } from '@angular/core';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

@Injectable({
  providedIn: 'root'
})
export class PdfReportService {
  private readonly pageWidth = 210; // A4 width in mm
  private readonly pageHeight = 297; // A4 height in mm
  private readonly margin = 20;

  constructor() {}

  // 1. Water Allocation Level Report
  generateWaterAllocationLevelReport(reportData: any): void {
    const doc = new jsPDF();
    const title = 'Water Allocation Level Report';
    
    this.addHeader(doc, title);
    
    let yPos = 40;
    
    // National summary
    yPos = this.addNationalSummary(doc, reportData, yPos);
    
    // Summary statistics
    yPos = this.addSummaryStats(doc, reportData, yPos);
    
    // High allocation areas
    if (reportData.highAllocationAreas && reportData.highAllocationAreas.length > 0) {
      yPos = this.addHighAllocationAreas(doc, reportData.highAllocationAreas, yPos);
    }
    
    // Detailed areas table
    if (reportData.waterResourceAreas && reportData.waterResourceAreas.length > 0) {
      this.addAreasTable(doc, reportData.waterResourceAreas, yPos);
    }
    
    this.addFooter(doc, title);
    doc.save('water-allocation-level-report.pdf');
  }

  // 2. Water Discharge Distribution Report
  generateWaterDischargeDistributionReport(reportData: any): void {
    const doc = new jsPDF();
    const title = 'Water Discharge Distribution Report';
    
    this.addHeader(doc, title);
    
    let yPos = 40;
    
    // National summary
    yPos = this.addDischargeNationalSummary(doc, reportData, yPos);
    
    // Summary statistics
    if (reportData.summary) {
      yPos = this.addDistributionSummaryStats(doc, reportData, yPos, 'Discharge');
    }
    
    // High discharge areas
    if (reportData.highDischargeAreas && reportData.highDischargeAreas.length > 0) {
      yPos = this.addHighDischargeAreas(doc, reportData.highDischargeAreas, yPos);
    }
    
    // Detailed areas table
    if (reportData.waterResourceAreas && reportData.waterResourceAreas.length > 0) {
      this.addDischargeAreasTable(doc, reportData.waterResourceAreas, yPos);
    }
    
    this.addFooter(doc, title);
    doc.save('water-discharge-distribution-report.pdf');
  }

  // 3. Water Use Distribution Report
  generateWaterUseDistributionReport(reportData: any): void {
    const doc = new jsPDF();
    const title = 'Water Use Distribution Report';
    
    this.addHeader(doc, title);
    
    let yPos = 40;
    
    // National summary
    yPos = this.addUseNationalSummary(doc, reportData, yPos);
    
    // Summary statistics
    if (reportData.summary) {
      yPos = this.addDistributionSummaryStats(doc, reportData, yPos, 'Water Use');
    }
    
    // High usage areas
    if (reportData.highUsageAreas && reportData.highUsageAreas.length > 0) {
      yPos = this.addHighUsageAreas(doc, reportData.highUsageAreas, yPos);
    }
    
    // Detailed areas table
    if (reportData.waterResourceAreas && reportData.waterResourceAreas.length > 0) {
      this.addUsageAreasTable(doc, reportData.waterResourceAreas, yPos);
    }
    
    this.addFooter(doc, title);
    doc.save('water-use-distribution-report.pdf');
  }

  // 4. Water Permits Distribution Report
  generateWaterPermitsDistributionReport(reportData: any): void {
    const doc = new jsPDF();
    const title = 'Water Permits Distribution Report';
    
    this.addHeader(doc, title);
    
    let yPos = 40;
    
    // National summary
    yPos = this.addPermitsNationalSummary(doc, reportData, yPos);
    
    // Summary statistics
    if (reportData.summary) {
      yPos = this.addPermitsDistributionStats(doc, reportData, yPos);
    }
    
    // High distribution areas
    if (reportData.highDistributionAreas && reportData.highDistributionAreas.length > 0) {
      yPos = this.addHighPermitAreas(doc, reportData.highDistributionAreas, yPos);
    }
    
    // Detailed areas table
    if (reportData.waterResourceAreas && reportData.waterResourceAreas.length > 0) {
      this.addPermitsAreasTable(doc, reportData.waterResourceAreas, yPos);
    }
    
    this.addFooter(doc, title);
    doc.save('water-permits-distribution-report.pdf');
  }

  // 5. Water License Debt Distribution Report
  generateWaterLicenseDebtDistributionReport(reportData: any): void {
    const doc = new jsPDF();
    const title = 'Water License Debt Distribution Report';
    
    this.addHeader(doc, title);
    
    let yPos = 40;
    
    // National summary
    yPos = this.addDebtNationalSummary(doc, reportData, yPos);
    
    // Summary statistics
    if (reportData.summary) {
      yPos = this.addDebtDistributionStats(doc, reportData, yPos);
    }
    
    // High debt areas
    if (reportData.highDebtAreas && reportData.highDebtAreas.length > 0) {
      yPos = this.addHighDebtAreas(doc, reportData.highDebtAreas, yPos);
    }
    
    // Detailed areas table
    if (reportData.waterResourceAreas && reportData.waterResourceAreas.length > 0) {
      this.addDebtAreasTable(doc, reportData.waterResourceAreas, yPos);
    }
    
    this.addFooter(doc, title);
    doc.save('water-license-debt-distribution-report.pdf');
  }

  // 6. Water License Revenue Distribution Report
  generateWaterLicenseRevenueDistributionReport(reportData: any): void {
    const doc = new jsPDF();
    const title = 'Water License Revenue Distribution Report';
    
    this.addHeader(doc, title);
    
    let yPos = 40;
    
    // National summary
    yPos = this.addRevenueNationalSummary(doc, reportData, yPos);
    
    // Summary statistics
    if (reportData.summary) {
      yPos = this.addRevenueDistributionStats(doc, reportData, yPos);
    }
    
    // High revenue areas
    if (reportData.highRevenueAreas && reportData.highRevenueAreas.length > 0) {
      yPos = this.addHighRevenueAreas(doc, reportData.highRevenueAreas, yPos);
    }
    
    // Detailed areas table
    if (reportData.waterResourceAreas && reportData.waterResourceAreas.length > 0) {
      this.addRevenueAreasTable(doc, reportData.waterResourceAreas, yPos);
    }
    
    this.addFooter(doc, title);
    doc.save('water-license-revenue-distribution-report.pdf');
  }

  // 7. Largest Water Users Report
  generateLargestWaterUsersReport(reportData: any): void {
    const doc = new jsPDF();
    const title = 'Largest Water Users Report';
    
    this.addHeader(doc, title);
    
    let yPos = 40;
    
    // National summary
    yPos = this.addLargestUsersNationalSummary(doc, reportData, yPos);
    
    // Summary statistics
    if (reportData.summary) {
      yPos = this.addLargestUsersStats(doc, reportData, yPos);
    }
    
    // Top 3 users highlight
    if (reportData.largestUsers && reportData.largestUsers.length > 0) {
      yPos = this.addTopUsersHighlight(doc, reportData.largestUsers.slice(0, 3), yPos);
    }
    
    // Complete ranking table
    if (reportData.largestUsers && reportData.largestUsers.length > 0) {
      this.addLargestUsersTable(doc, reportData.largestUsers, yPos);
    }
    
    this.addFooter(doc, title);
    doc.save('largest-water-users-report.pdf');
  }

  // 8. Largest Water Discharge Report
  generateLargestDischargeReport(reportData: any): void {
    const doc = new jsPDF();
    const title = 'Largest Water Discharge Report';
    
    this.addHeader(doc, title);
    
    let yPos = 40;
    
    // National summary
    yPos = this.addLargestDischargeNationalSummary(doc, reportData, yPos);
    
    // Summary statistics
    if (reportData.summary) {
      yPos = this.addLargestDischargeStats(doc, reportData, yPos);
    }
    
    // Top 3 dischargers highlight
    if (reportData.largestDischargers && reportData.largestDischargers.length > 0) {
      yPos = this.addTopDischargersHighlight(doc, reportData.largestDischargers.slice(0, 3), yPos);
    }
    
    // Complete ranking table
    if (reportData.largestDischargers && reportData.largestDischargers.length > 0) {
      this.addLargestDischargersTable(doc, reportData.largestDischargers, yPos);
    }
    
    this.addFooter(doc, title);
    doc.save('largest-water-discharge-report.pdf');
  }

  // 9. Largest Debt Holders Report
  generateLargestDebtHoldersReport(reportData: any): void {
    const doc = new jsPDF();
    const title = 'Largest Debt Holders Report';
    
    this.addHeader(doc, title);
    
    let yPos = 40;
    
    // National summary
    yPos = this.addLargestDebtHoldersNationalSummary(doc, reportData, yPos);
    
    // Summary statistics
    if (reportData.summary) {
      yPos = this.addLargestDebtHoldersStats(doc, reportData, yPos);
    }
    
    // Top 3 debt holders highlight
    if (reportData.largestDebtHolders && reportData.largestDebtHolders.length > 0) {
      yPos = this.addTopDebtHoldersHighlight(doc, reportData.largestDebtHolders.slice(0, 3), yPos);
    }
    
    // Complete ranking table
    if (reportData.largestDebtHolders && reportData.largestDebtHolders.length > 0) {
      this.addLargestDebtHoldersTable(doc, reportData.largestDebtHolders, yPos);
    }
    
    this.addFooter(doc, title);
    doc.save('largest-debt-holders-report.pdf');
  }

  // 10. Largest Revenue Licences Report
  generateLargestRevenueLicencesReport(reportData: any): void {
    const doc = new jsPDF();
    const title = 'Largest Revenue Licences Report';
    
    this.addHeader(doc, title);
    
    let yPos = 40;
    
    // National summary
    yPos = this.addRevenueLicencesNationalSummary(doc, reportData, yPos);
    
    // Summary statistics
    if (reportData.summary) {
      yPos = this.addRevenueLicencesStats(doc, reportData, yPos);
    }
    
    // Top 3 licences highlight
    if (reportData.largestRevenueLicences && reportData.largestRevenueLicences.length > 0) {
      yPos = this.addTopRevenueLicencesHighlight(doc, reportData.largestRevenueLicences.slice(0, 3), yPos);
    }
    
    // Complete ranking table
    if (reportData.largestRevenueLicences && reportData.largestRevenueLicences.length > 0) {
      this.addRevenueLicencesTable(doc, reportData.largestRevenueLicences, yPos);
    }
    
    this.addFooter(doc, title);
    doc.save('largest-revenue-licences-report.pdf');
  }

  // Helper methods
  private addHeader(doc: jsPDF, title: string): void {
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('National Water Resources Authority (NWRA)', this.pageWidth / 2, 15, { align: 'center' });
    
    doc.setFontSize(14);
    doc.text(title, this.pageWidth / 2, 25, { align: 'center' });
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    const now = new Date().toLocaleString();
    doc.text(`Generated on: ${now}`, this.pageWidth - this.margin, 35, { align: 'right' });
  }

  private addFooter(doc: jsPDF, title: string): void {
    const pageCount = doc.getNumberOfPages();
    
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      
      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      doc.text('National Water Resources Authority (NWRA)', this.margin, this.pageHeight - 15);
      doc.text(title, this.pageWidth / 2, this.pageHeight - 15, { align: 'center' });
      doc.text(`Page ${i} of ${pageCount}`, this.pageWidth - this.margin, this.pageHeight - 15, { align: 'right' });
    }
  }

  private addNationalSummary(doc: jsPDF, reportData: any, yPos: number): number {
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('National Summary', this.margin, yPos);
    yPos += 10;
    
    const summaryData = [
      ['National Allocation Level', `${this.formatNumber(reportData.nationalAllocationLevel)}%`],
      ['Total National Abstraction', `${this.formatNumber(reportData.nationalTotalAbstraction)} m³/day`],
      ['Total National Runoff', `${this.formatNumber(reportData.nationalTotalRunoff)} m³/day`],
      ['Total Water Resource Areas', reportData.summary?.totalAreas || 0],
      ['Total Active Permits', reportData.summary?.totalPermits || 0]
    ];
    
    autoTable(doc, {
      startY: yPos,
      head: [['Metric', 'Value']],
      body: summaryData,
      margin: { left: this.margin, right: this.margin },
      styles: { fontSize: 10 }
    });
    
    return (doc.lastAutoTable?.finalY || yPos + 35) + 15;
  }

  private addSummaryStats(doc: jsPDF, reportData: any, yPos: number): number {
    if (!reportData.summary) return yPos;
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Summary Statistics', this.margin, yPos);
    yPos += 10;
    
    const statsData = [
      ['High Allocation Areas (≥80%)', reportData.summary.highAllocationAreas || 0],
      ['Medium Allocation Areas (50-79%)', reportData.summary.mediumAllocationAreas || 0],
      ['Low Allocation Areas (20-49%)', reportData.summary.lowAllocationAreas || 0],
      ['Minimal Allocation Areas (<20%)', reportData.summary.minimalAllocationAreas || 0],
      ['Average Allocation Level', `${this.formatNumber(reportData.summary.averageAllocationLevel)}%`]
    ];
    
    autoTable(doc, {
      startY: yPos,
      head: [['Category', 'Count/Value']],
      body: statsData,
      margin: { left: this.margin, right: this.margin },
      styles: { fontSize: 10 }
    });
    
    return (doc.lastAutoTable?.finalY || yPos + 35) + 15;
  }

  private addHighAllocationAreas(doc: jsPDF, highAreas: any[], yPos: number): number {
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('High Allocation Areas (≥80%)', this.margin, yPos);
    yPos += 10;
    
    const tableData = highAreas.map(area => [
      area.areaName || 'Unknown',
      `${this.formatNumber(area.level)}%`,
      `${this.formatNumber(area.abstraction)} m³/day`,
      `${this.formatNumber(area.runoff)} m³/day`,
      area.permits || 0
    ]);
    
    autoTable(doc, {
      startY: yPos,
      head: [['Area Name', 'Allocation Level', 'Abstraction', 'Runoff', 'Permits']],
      body: tableData,
      margin: { left: this.margin, right: this.margin },
      styles: { fontSize: 9 }
    });
    
    return (doc.lastAutoTable?.finalY || yPos + 35) + 15;
  }

  private addAreasTable(doc: jsPDF, areas: any[], yPos: number): void {
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('All Water Resource Areas', this.margin, yPos);
    yPos += 10;
    
    const tableData = areas.map(area => [
      area.areaName || 'Unknown',
      `${this.formatNumber(area.abstraction)} m³/day`,
      `${this.formatNumber(area.runoff)} m³/day`,
      `${this.formatNumber(area.level)}%`,
      area.permits || 0,
      area.status || 'Unknown'
    ]);
    
    autoTable(doc, {
      startY: yPos,
      head: [['Area Name', 'Abstraction', 'Runoff', 'Allocation Level', 'Permits', 'Status']],
      body: tableData,
      margin: { left: this.margin, right: this.margin },
      styles: { fontSize: 8 },
      columnStyles: {
        0: { cellWidth: 40 },
        1: { cellWidth: 30, halign: 'right' },
        2: { cellWidth: 30, halign: 'right' },
        3: { cellWidth: 25, halign: 'right' },
        4: { cellWidth: 20, halign: 'center' },
        5: { cellWidth: 25, halign: 'center' }
      }
    });
  }

  private generateDistributionReport(doc: jsPDF, reportData: any, valueColumnName: string, isCurrency: boolean): void {
    let yPos = 40;
    
    // Summary section
    if (reportData.summary) {
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.text('Summary', this.margin, yPos);
      yPos += 10;
      
      const summaryData = Object.entries(reportData.summary).map(([key, value]) => [
        this.formatKey(key),
        isCurrency ? this.formatCurrency(value) : this.formatNumber(value)
      ]);
      
      autoTable(doc, {
        startY: yPos,
        head: [['Metric', 'Value']],
        body: summaryData,
        margin: { left: this.margin, right: this.margin },
        styles: { fontSize: 10 }
      });
      
      yPos = (doc.lastAutoTable?.finalY || yPos + 35) + 15;
    }
    
    // Distribution data
    if (reportData.distribution && reportData.distribution.length > 0) {
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.text('Distribution by Area', this.margin, yPos);
      yPos += 5;
      
      const tableData = reportData.distribution.map((item: any) => [
        item.areaName || 'Unknown',
        item.count || 0,
        isCurrency ? this.formatCurrency(item.totalValue) : this.formatNumber(item.totalValue),
        `${this.formatNumber(item.percentage)}%`
      ]);
      
      autoTable(doc, {
        startY: yPos,
        head: [['Area Name', 'Count', valueColumnName, 'Percentage']],
        body: tableData,
        margin: { left: this.margin, right: this.margin },
        styles: { fontSize: 9 },
        columnStyles: {
          0: { cellWidth: 60 },
          1: { cellWidth: 30, halign: 'right' },
          2: { cellWidth: 50, halign: 'right' },
          3: { cellWidth: 30, halign: 'right' }
        }
      });
    }
  }

  private formatNumber(value: any): string {
    if (value === null || value === undefined) return '0.00';
    if (typeof value === 'number') {
      return value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }
    try {
      return parseFloat(value).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    } catch (e) {
      return value.toString();
    }
  }

  private formatCurrency(value: any): string {
    return 'MWK ' + this.formatNumber(value);
  }

  private formatKey(key: string): string {
    return key.replace(/([a-z])([A-Z])/g, '$1 $2')
              .replace(/_/g, ' ')
              .replace(/\b\w/g, l => l.toUpperCase());
  }

  // Additional helper methods for structured reports
  private addDischargeNationalSummary(doc: jsPDF, reportData: any, yPos: number): number {
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('National Summary', this.margin, yPos);
    yPos += 10;
    
    // Calculate totals from waterResourceAreas if not in summary
    let totalDischarge = reportData.totalNationalDischarge || reportData.summary?.totalDischarge || 0;
    let totalAreas = reportData.summary?.totalAreas || reportData.waterResourceAreas?.length || 0;
    
    if (totalDischarge === 0 && reportData.waterResourceAreas) {
      totalDischarge = reportData.waterResourceAreas.reduce((sum: number, area: any) => sum + (area.totalDischarge || 0), 0);
    }
    
    const summaryData = [
      ['Total National Discharge', `${this.formatNumber(totalDischarge)} m³/day`],
      ['Total Resource Areas', totalAreas],
      ['Total Active Discharge Permits', reportData.summary?.totalDischargePermits || reportData.summary?.totalPermits || 0],
      ['Average Discharge per Area', `${this.formatNumber(totalAreas > 0 ? totalDischarge / totalAreas : 0)} m³/day`],
      ['Highest Area Discharge', `${this.formatNumber(reportData.summary?.maxDischarge || 0)} m³/day`]
    ];
    
    autoTable(doc, {
      startY: yPos,
      head: [['Metric', 'Value']],
      body: summaryData,
      margin: { left: this.margin, right: this.margin },
      styles: { fontSize: 10 }
    });
    
    return (doc.lastAutoTable?.finalY || yPos + 35) + 15;
  }

  private addDistributionSummaryStats(doc: jsPDF, reportData: any, yPos: number, type: string): number {
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text(`${type} Distribution Statistics`, this.margin, yPos);
    yPos += 10;
    
    const statsData = [
      ['High Volume Areas (>15%)', reportData.summary.highVolumeAreas || 0],
      ['Medium Volume Areas (5-15%)', reportData.summary.mediumVolumeAreas || 0],
      ['Low Volume Areas (1-5%)', reportData.summary.lowVolumeAreas || 0],
      ['Minimal Volume Areas (<1%)', reportData.summary.minimalVolumeAreas || 0]
    ];
    
    autoTable(doc, {
      startY: yPos,
      head: [['Category', 'Count']],
      body: statsData,
      margin: { left: this.margin, right: this.margin },
      styles: { fontSize: 10 }
    });
    
    return (doc.lastAutoTable?.finalY || yPos + 35) + 15;
  }

  private addHighDischargeAreas(doc: jsPDF, highAreas: any[], yPos: number): number {
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('High Discharge Areas (>15% of Total)', this.margin, yPos);
    yPos += 10;
    
    const tableData = highAreas.map(area => [
      area.areaName || 'Unknown',
      `${this.formatNumber(area.totalDischarge)} m³/day`,
      `${this.formatNumber(area.percentageOfNational)}%`,
      area.activeDischargePermits || 0
    ]);
    
    autoTable(doc, {
      startY: yPos,
      head: [['Area Name', 'Total Discharge', '% of National', 'Active Permits']],
      body: tableData,
      margin: { left: this.margin, right: this.margin },
      styles: { fontSize: 9 }
    });
    
    return (doc.lastAutoTable?.finalY || yPos + 35) + 15;
  }

  private addDischargeAreasTable(doc: jsPDF, areas: any[], yPos: number): void {
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('All Water Resource Areas - Discharge Details', this.margin, yPos);
    yPos += 10;
    
    const tableData = areas.map(area => [
      area.areaName || 'Unknown',
      `${this.formatNumber(area.totalDischarge)} m³/day`,
      `${this.formatNumber(area.percentageOfNational)}%`,
      area.activeDischargePermits || 0,
      area.dischargeStatus || 'Unknown'
    ]);
    
    autoTable(doc, {
      startY: yPos,
      head: [['Area Name', 'Total Discharge', '% of National', 'Active Permits', 'Status']],
      body: tableData,
      margin: { left: this.margin, right: this.margin },
      styles: { fontSize: 8 },
      columnStyles: {
        0: { cellWidth: 40 },
        1: { cellWidth: 35, halign: 'right' },
        2: { cellWidth: 25, halign: 'right' },
        3: { cellWidth: 25, halign: 'center' },
        4: { cellWidth: 25, halign: 'center' }
      }
    });
  }

  // Helper methods for Water Use Distribution Report
  private addUseNationalSummary(doc: jsPDF, reportData: any, yPos: number): number {
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('National Summary', this.margin, yPos);
    yPos += 10;
    
    // Calculate totals from waterResourceAreas if not in summary
    let totalAbstraction = reportData.totalNationalAbstraction || reportData.summary?.totalAbstraction || 0;
    let totalAreas = reportData.summary?.totalAreas || reportData.waterResourceAreas?.length || 0;
    
    if (totalAbstraction === 0 && reportData.waterResourceAreas) {
      totalAbstraction = reportData.waterResourceAreas.reduce((sum: number, area: any) => sum + (area.totalAbstraction || 0), 0);
    }
    
    const summaryData = [
      ['Total National Water Use', `${this.formatNumber(totalAbstraction)} m³/day`],
      ['Total Resource Areas', totalAreas],
      ['Total Active Abstraction Permits', reportData.summary?.totalAbstractionPermits || reportData.summary?.totalPermits || 0],
      ['Average Use per Area', `${this.formatNumber(totalAreas > 0 ? totalAbstraction / totalAreas : 0)} m³/day`],
      ['Highest Area Usage', `${this.formatNumber(reportData.summary?.maxAbstraction || 0)} m³/day`]
    ];
    
    autoTable(doc, {
      startY: yPos,
      head: [['Metric', 'Value']],
      body: summaryData,
      margin: { left: this.margin, right: this.margin },
      styles: { fontSize: 10 }
    });
    
    return (doc.lastAutoTable?.finalY || yPos + 35) + 15;
  }

  private addHighUsageAreas(doc: jsPDF, highAreas: any[], yPos: number): number {
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('High Usage Areas (>15% of Total)', this.margin, yPos);
    yPos += 10;
    
    const tableData = highAreas.map(area => [
      area.areaName || 'Unknown',
      `${this.formatNumber(area.totalAbstraction)} m³/day`,
      `${this.formatNumber(area.percentageOfNational)}%`,
      area.activeAbstractionPermits || 0
    ]);
    
    autoTable(doc, {
      startY: yPos,
      head: [['Area Name', 'Total Abstraction', '% of National', 'Active Permits']],
      body: tableData,
      margin: { left: this.margin, right: this.margin },
      styles: { fontSize: 9 }
    });
    
    return (doc.lastAutoTable?.finalY || yPos + 35) + 15;
  }

  private addUsageAreasTable(doc: jsPDF, areas: any[], yPos: number): void {
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('All Water Resource Areas - Usage Details', this.margin, yPos);
    yPos += 10;
    
    const tableData = areas.map(area => [
      area.areaName || 'Unknown',
      `${this.formatNumber(area.totalAbstraction)} m³/day`,
      `${this.formatNumber(area.percentageOfNational)}%`,
      area.activeAbstractionPermits || 0,
      area.abstractionStatus || 'Unknown'
    ]);
    
    autoTable(doc, {
      startY: yPos,
      head: [['Area Name', 'Total Abstraction', '% of National', 'Active Permits', 'Status']],
      body: tableData,
      margin: { left: this.margin, right: this.margin },
      styles: { fontSize: 8 },
      columnStyles: {
        0: { cellWidth: 40 },
        1: { cellWidth: 35, halign: 'right' },
        2: { cellWidth: 25, halign: 'right' },
        3: { cellWidth: 25, halign: 'center' },
        4: { cellWidth: 25, halign: 'center' }
      }
    });
  }

  // Helper methods for Permits Distribution Report
  private addPermitsNationalSummary(doc: jsPDF, reportData: any, yPos: number): number {
    const summaryData = [
      ['Total National Licenses', reportData.totalNationalLicenses || reportData.summary?.totalLicenses || 0],
      ['Total Resource Areas', reportData.summary?.totalAreas || reportData.waterResourceAreas?.length || 0],
      ['Total Units Count', reportData.summary?.totalUnits || 0],
      ['Average Licenses per Area', this.formatNumber(reportData.summary?.averageLicenses || 0)]
    ];
    
    this.addGenericSummary(doc, 'National Summary', summaryData, yPos);
    return (doc.lastAutoTable?.finalY || yPos + 35) + 15;
  }

  private addPermitsDistributionStats(doc: jsPDF, reportData: any, yPos: number): number {
    const statsData = [
      ['Very High Distribution Areas (>25%)', reportData.summary.veryHighDistributionAreas || 0],
      ['High Distribution Areas (15-25%)', reportData.summary.highDistributionAreas || 0],
      ['Medium Distribution Areas (5-15%)', reportData.summary.mediumDistributionAreas || 0],
      ['Low Distribution Areas (<5%)', reportData.summary.lowDistributionAreas || 0]
    ];
    
    this.addGenericSummary(doc, 'Permits Distribution Statistics', statsData, yPos);
    return (doc.lastAutoTable?.finalY || yPos + 35) + 15;
  }

  // Helper methods for Debt Distribution Report
  private addDebtNationalSummary(doc: jsPDF, reportData: any, yPos: number): number {
    const summaryData = [
      ['Total National Debt', this.formatCurrency(reportData.totalNationalDebt || reportData.summary?.totalDebt || 0)],
      ['Total Resource Areas', reportData.summary?.totalAreas || reportData.waterResourceAreas?.length || 0],
      ['Total Unpaid Payments', reportData.summary?.totalUnpaidPayments || 0],
      ['Average Debt per Area', this.formatCurrency(reportData.summary?.averageDebt || 0)]
    ];
    
    this.addGenericSummary(doc, 'National Summary', summaryData, yPos);
    return (doc.lastAutoTable?.finalY || yPos + 35) + 15;
  }

  // Helper methods for Revenue Distribution Report
  private addRevenueNationalSummary(doc: jsPDF, reportData: any, yPos: number): number {
    const summaryData = [
      ['Total National Revenue', this.formatCurrency(reportData.totalLicenseRevenue || reportData.summary?.totalRevenue || 0)],
      ['Total Resource Areas', reportData.summary?.totalAreas || reportData.waterResourceAreas?.length || 0],
      ['Total Paid Licenses', reportData.summary?.totalPaidLicenses || 0],
      ['Average Revenue per Area', this.formatCurrency(reportData.summary?.averageRevenue || 0)]
    ];
    
    this.addGenericSummary(doc, 'National Summary', summaryData, yPos);
    return (doc.lastAutoTable?.finalY || yPos + 35) + 15;
  }

  // Helper methods for Largest Users Report
  private addLargestUsersNationalSummary(doc: jsPDF, reportData: any, yPos: number): number {
    const summaryData = [
      ['Total Daily Usage', `${this.formatNumber(reportData.summary?.totalUsage || 0)} m³/day`],
      ['Water Users Listed', reportData.actualCount || reportData.largestUsers?.length || 0],
      ['Highest Daily Usage', `${this.formatNumber(reportData.summary?.maxUsage || 0)} m³/day`],
      ['Average Daily Usage', `${this.formatNumber(reportData.summary?.averageUsage || 0)} m³/day`]
    ];
    
    this.addGenericSummary(doc, 'National Summary', summaryData, yPos);
    return (doc.lastAutoTable?.finalY || yPos + 35) + 15;
  }

  private addLargestUsersTable(doc: jsPDF, users: any[], yPos: number): void {
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Complete Ranking - All Largest Water Users', this.margin, yPos);
    yPos += 10;
    
    const tableData = users.map(user => [
      user.rank?.toString() || 'N/A',
      user.applicantName || 'Unknown',
      user.organization || 'Unknown',
      `${this.formatNumber(user.dailyUsage || 0)} m³/day`,
      `${this.formatNumber(user.percentageOfTotal || 0)}%`,
      user.usageCategory || 'Unknown'
    ]);
    
    autoTable(doc, {
      startY: yPos,
      head: [['Rank', 'Applicant Name', 'Organization', 'Daily Usage', '% of Total', 'Category']],
      body: tableData,
      margin: { left: this.margin, right: this.margin },
      styles: { fontSize: 8 },
      columnStyles: {
        0: { cellWidth: 15, halign: 'center' },
        1: { cellWidth: 35 },
        2: { cellWidth: 30 },
        3: { cellWidth: 30, halign: 'right' },
        4: { cellWidth: 20, halign: 'right' },
        5: { cellWidth: 20, halign: 'center' }
      }
    });
  }

  private addLargestDischargersTable(doc: jsPDF, dischargers: any[], yPos: number): void {
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Complete Ranking - All Largest Water Dischargers', this.margin, yPos);
    yPos += 10;
    
    const tableData = dischargers.map(discharger => [
      discharger.rank?.toString() || 'N/A',
      discharger.applicantName || 'Unknown',
      discharger.organization || 'Unknown',
      `${this.formatNumber(discharger.dailyDischarge || 0)} m³/day`,
      `${this.formatNumber(discharger.percentageOfTotal || 0)}%`,
      discharger.dischargeCategory || 'Unknown'
    ]);
    
    autoTable(doc, {
      startY: yPos,
      head: [['Rank', 'Applicant Name', 'Organization', 'Daily Discharge', '% of Total', 'Category']],
      body: tableData,
      margin: { left: this.margin, right: this.margin },
      styles: { fontSize: 8 },
      columnStyles: {
        0: { cellWidth: 15, halign: 'center' },
        1: { cellWidth: 35 },
        2: { cellWidth: 30 },
        3: { cellWidth: 30, halign: 'right' },
        4: { cellWidth: 20, halign: 'right' },
        5: { cellWidth: 20, halign: 'center' }
      }
    });
  }

  private addRevenueLicencesTable(doc: jsPDF, licences: any[], yPos: number): void {
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Complete Ranking - All Largest Revenue Licences', this.margin, yPos);
    yPos += 10;
    
    const tableData = licences.map(licence => [
      licence.rank?.toString() || 'N/A',
      licence.applicantName || 'Unknown',
      licence.organization || 'Unknown',
      this.formatCurrency(licence.revenueAmount || 0),
      `${this.formatNumber(licence.percentageOfTotal || 0)}%`,
      licence.revenueCategory || 'Unknown'
    ]);
    
    autoTable(doc, {
      startY: yPos,
      head: [['Rank', 'Applicant Name', 'Organization', 'Revenue Amount', '% of Total', 'Category']],
      body: tableData,
      margin: { left: this.margin, right: this.margin },
      styles: { fontSize: 8 },
      columnStyles: {
        0: { cellWidth: 15, halign: 'center' },
        1: { cellWidth: 35 },
        2: { cellWidth: 30 },
        3: { cellWidth: 30, halign: 'right' },
        4: { cellWidth: 20, halign: 'right' },
        5: { cellWidth: 20, halign: 'center' }
      }
    });
  }

  // Generic helper method for consistent formatting
  private addGenericSummary(doc: jsPDF, title: string, summaryData: any[], yPos: number): void {
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text(title, this.margin, yPos);
    yPos += 10;
    
    autoTable(doc, {
      startY: yPos,
      head: [['Metric', 'Value']],
      body: summaryData,
      margin: { left: this.margin, right: this.margin },
      styles: { fontSize: 10 }
    });
  }

  // Additional helper methods for all reports
  private addLargestUsersStats(doc: jsPDF, reportData: any, yPos: number): number { 
    const statsData = [
      ['Very High Users (>10%)', reportData.summary?.veryHighUsers || 0],
      ['High Users (5-10%)', reportData.summary?.highUsers || 0],
      ['Medium Users (1-5%)', reportData.summary?.mediumUsers || 0],
      ['Low Users (<1%)', reportData.summary?.lowUsers || 0]
    ];
    this.addGenericSummary(doc, 'Usage Distribution Statistics', statsData, yPos);
    return (doc.lastAutoTable?.finalY || yPos + 35) + 15;
  }

  private addTopUsersHighlight(doc: jsPDF, users: any[], yPos: number): number { 
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Top 3 Largest Water Users', this.margin, yPos);
    yPos += 10;
    
    const tableData = users.map(user => [
      user.rank?.toString() || 'N/A',
      user.applicantName || 'Unknown',
      `${this.formatNumber(user.dailyUsage || 0)} m³/day`,
      `${this.formatNumber(user.percentageOfTotal || 0)}%`
    ]);
    
    autoTable(doc, {
      startY: yPos,
      head: [['Rank', 'Applicant Name', 'Daily Usage', '% of Total']],
      body: tableData,
      margin: { left: this.margin, right: this.margin },
      styles: { fontSize: 10 }
    });
    
    return (doc.lastAutoTable?.finalY || yPos + 35) + 15;
  }

  private addLargestDischargeNationalSummary(doc: jsPDF, reportData: any, yPos: number): number {
    const summaryData = [
      ['Total Daily Discharge', `${this.formatNumber(reportData.summary?.totalDischarge || 0)} m³/day`],
      ['Dischargers Listed', reportData.actualCount || reportData.largestDischargers?.length || 0],
      ['Highest Daily Discharge', `${this.formatNumber(reportData.summary?.maxDischarge || 0)} m³/day`],
      ['Average Daily Discharge', `${this.formatNumber(reportData.summary?.averageDischarge || 0)} m³/day`]
    ];
    
    this.addGenericSummary(doc, 'National Summary', summaryData, yPos);
    return (doc.lastAutoTable?.finalY || yPos + 35) + 15;
  }

  private addLargestDischargeStats(doc: jsPDF, reportData: any, yPos: number): number { 
    const statsData = [
      ['Very High Dischargers (>10%)', reportData.summary?.veryHighDischargers || 0],
      ['High Dischargers (5-10%)', reportData.summary?.highDischargers || 0],
      ['Medium Dischargers (1-5%)', reportData.summary?.mediumDischargers || 0],
      ['Low Dischargers (<1%)', reportData.summary?.lowDischargers || 0]
    ];
    this.addGenericSummary(doc, 'Discharge Distribution Statistics', statsData, yPos);
    return (doc.lastAutoTable?.finalY || yPos + 35) + 15;
  }

  private addTopDischargersHighlight(doc: jsPDF, dischargers: any[], yPos: number): number { 
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Top 3 Largest Water Dischargers', this.margin, yPos);
    yPos += 10;
    
    const tableData = dischargers.map(discharger => [
      discharger.rank?.toString() || 'N/A',
      discharger.applicantName || 'Unknown',
      `${this.formatNumber(discharger.dailyDischarge || 0)} m³/day`,
      `${this.formatNumber(discharger.percentageOfTotal || 0)}%`
    ]);
    
    autoTable(doc, {
      startY: yPos,
      head: [['Rank', 'Applicant Name', 'Daily Discharge', '% of Total']],
      body: tableData,
      margin: { left: this.margin, right: this.margin },
      styles: { fontSize: 10 }
    });
    
    return (doc.lastAutoTable?.finalY || yPos + 35) + 15;
  }

  private addRevenueLicencesNationalSummary(doc: jsPDF, reportData: any, yPos: number): number {
    const summaryData = [
      ['Total Revenue Amount', this.formatCurrency(reportData.summary?.totalRevenue || 0)],
      ['Revenue Licences Listed', reportData.actualCount || reportData.largestRevenueLicences?.length || 0],
      ['Highest Revenue Amount', this.formatCurrency(reportData.summary?.maxRevenue || 0)],
      ['Average Revenue Amount', this.formatCurrency(reportData.summary?.averageRevenue || 0)]
    ];
    
    this.addGenericSummary(doc, 'National Summary', summaryData, yPos);
    return (doc.lastAutoTable?.finalY || yPos + 35) + 15;
  }

  private addRevenueLicencesStats(doc: jsPDF, reportData: any, yPos: number): number { 
    const statsData = [
      ['Very High Revenue (>10%)', reportData.summary?.veryHighRevenue || 0],
      ['High Revenue (5-10%)', reportData.summary?.highRevenue || 0],
      ['Medium Revenue (1-5%)', reportData.summary?.mediumRevenue || 0],
      ['Low Revenue (<1%)', reportData.summary?.lowRevenue || 0]
    ];
    this.addGenericSummary(doc, 'Revenue Distribution Statistics', statsData, yPos);
    return (doc.lastAutoTable?.finalY || yPos + 35) + 15;
  }

  private addTopRevenueLicencesHighlight(doc: jsPDF, licences: any[], yPos: number): number { 
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Top 3 Largest Revenue Licences', this.margin, yPos);
    yPos += 10;
    
    const tableData = licences.map(licence => [
      licence.rank?.toString() || 'N/A',
      licence.applicantName || 'Unknown',
      this.formatCurrency(licence.revenueAmount || 0),
      `${this.formatNumber(licence.percentageOfTotal || 0)}%`
    ]);
    
    autoTable(doc, {
      startY: yPos,
      head: [['Rank', 'Applicant Name', 'Revenue Amount', '% of Total']],
      body: tableData,
      margin: { left: this.margin, right: this.margin },
      styles: { fontSize: 10 }
    });
    
    return (doc.lastAutoTable?.finalY || yPos + 35) + 15;
  }

  private addLargestDebtHoldersNationalSummary(doc: jsPDF, reportData: any, yPos: number): number {
    const summaryData = [
      ['Total Outstanding Debt', this.formatCurrency(reportData.summary?.totalDebt || 0)],
      ['Debt Holders Listed', reportData.actualCount || reportData.largestDebtHolders?.length || 0],
      ['Highest Individual Debt', this.formatCurrency(reportData.summary?.maxDebt || 0)],
      ['Average Debt per Holder', this.formatCurrency(reportData.summary?.averageDebt || 0)]
    ];
    
    this.addGenericSummary(doc, 'National Summary', summaryData, yPos);
    return (doc.lastAutoTable?.finalY || yPos + 35) + 15;
  }

  private addLargestDebtHoldersStats(doc: jsPDF, reportData: any, yPos: number): number { 
    const statsData = [
      ['Very High Debt (>10%)', reportData.summary?.veryHighDebt || 0],
      ['High Debt (5-10%)', reportData.summary?.highDebt || 0],
      ['Medium Debt (1-5%)', reportData.summary?.mediumDebt || 0],
      ['Low Debt (<1%)', reportData.summary?.lowDebt || 0]
    ];
    this.addGenericSummary(doc, 'Debt Distribution Statistics', statsData, yPos);
    return (doc.lastAutoTable?.finalY || yPos + 35) + 15;
  }

  private addTopDebtHoldersHighlight(doc: jsPDF, holders: any[], yPos: number): number { 
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Top 3 Largest Debt Holders', this.margin, yPos);
    yPos += 10;
    
    const tableData = holders.map(holder => [
      holder.rank?.toString() || 'N/A',
      holder.applicantName || 'Unknown',
      this.formatCurrency(holder.debtAmount || 0),
      `${this.formatNumber(holder.percentageOfTotal || 0)}%`
    ]);
    
    autoTable(doc, {
      startY: yPos,
      head: [['Rank', 'Applicant Name', 'Debt Amount', '% of Total']],
      body: tableData,
      margin: { left: this.margin, right: this.margin },
      styles: { fontSize: 10 }
    });
    
    return (doc.lastAutoTable?.finalY || yPos + 35) + 15;
  }

  private addLargestDebtHoldersTable(doc: jsPDF, holders: any[], yPos: number): void {
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Complete Ranking - All Largest Debt Holders', this.margin, yPos);
    yPos += 10;
    
    const tableData = holders.map(holder => [
      holder.rank?.toString() || 'N/A',
      holder.applicantName || 'Unknown',
      holder.organization || 'Unknown',
      this.formatCurrency(holder.debtAmount || 0),
      `${this.formatNumber(holder.percentageOfTotal || 0)}%`,
      holder.debtCategory || 'Unknown'
    ]);
    
    autoTable(doc, {
      startY: yPos,
      head: [['Rank', 'Applicant Name', 'Organization', 'Debt Amount', '% of Total', 'Category']],
      body: tableData,
      margin: { left: this.margin, right: this.margin },
      styles: { fontSize: 8 },
      columnStyles: {
        0: { cellWidth: 15, halign: 'center' },
        1: { cellWidth: 35 },
        2: { cellWidth: 30 },
        3: { cellWidth: 30, halign: 'right' },
        4: { cellWidth: 20, halign: 'right' },
        5: { cellWidth: 20, halign: 'center' }
      }
    });
  }

  // Placeholder methods to avoid compilation errors - implement as needed
  private addHighPermitAreas(doc: jsPDF, areas: any[], yPos: number): number {
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('High Distribution Areas (>10% of Total Licenses)', this.margin, yPos);
    yPos += 10;
    
    const tableData = areas.map(area => [
      area.areaName || 'Unknown',
      area.approvedLicenses || 0,
      `${this.formatNumber(area.percentageOfTotal)}%`,
      area.unitsCount || 0
    ]);
    
    autoTable(doc, {
      startY: yPos,
      head: [['Area Name', 'Approved Licenses', '% of Total', 'Units Count']],
      body: tableData,
      margin: { left: this.margin, right: this.margin },
      styles: { fontSize: 9 }
    });
    
    return (doc.lastAutoTable?.finalY || yPos + 35) + 15;
  }
  
  private addPermitsAreasTable(doc: jsPDF, areas: any[], yPos: number): void {
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Water Resource Areas - Detailed View', this.margin, yPos);
    yPos += 10;
    
    const tableData = areas.map(area => [
      area.areaName || 'Unknown',
      area.approvedLicenses || 0,
      `${this.formatNumber(area.percentageOfTotal)}%`,
      area.unitsCount || 0,
      area.distributionStatus || 'Unknown'
    ]);
    
    autoTable(doc, {
      startY: yPos,
      head: [['Area Name', 'Approved Licenses', '% of Total', 'Units Count', 'Status']],
      body: tableData,
      margin: { left: this.margin, right: this.margin },
      styles: { fontSize: 8 },
      columnStyles: {
        0: { cellWidth: 50 },
        1: { cellWidth: 30, halign: 'center' },
        2: { cellWidth: 25, halign: 'right' },
        3: { cellWidth: 25, halign: 'center' },
        4: { cellWidth: 30, halign: 'center' }
      }
    });
  }
  private addDebtDistributionStats(doc: jsPDF, reportData: any, yPos: number): number {
    const statsData = [
      ['Very High Debt Areas (>25%)', reportData.summary?.veryHighDebtAreas || 0],
      ['High Debt Areas (15-25%)', reportData.summary?.highDebtAreas || 0],
      ['Medium Debt Areas (5-15%)', reportData.summary?.mediumDebtAreas || 0],
      ['Low Debt Areas (<5%)', reportData.summary?.lowDebtAreas || 0]
    ];
    this.addGenericSummary(doc, 'Debt Distribution Statistics', statsData, yPos);
    return (doc.lastAutoTable?.finalY || yPos + 35) + 15;
  }
  
  private addHighDebtAreas(doc: jsPDF, areas: any[], yPos: number): number {
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('High Debt Areas (>15% of Total Debt)', this.margin, yPos);
    yPos += 10;
    
    const tableData = areas.map(area => [
      area.areaName || 'Unknown',
      this.formatCurrency(area.unpaidDebt || 0),
      `${this.formatNumber(area.percentageOfTotalDebt || 0)}%`,
      area.unpaidPaymentsCount || 0
    ]);
    
    autoTable(doc, {
      startY: yPos,
      head: [['Area Name', 'Unpaid Debt', '% of Total', 'Unpaid Payments']],
      body: tableData,
      margin: { left: this.margin, right: this.margin },
      styles: { fontSize: 9 }
    });
    
    return (doc.lastAutoTable?.finalY || yPos + 35) + 15;
  }
  
  private addDebtAreasTable(doc: jsPDF, areas: any[], yPos: number): void {
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Water Resource Areas - Debt Details', this.margin, yPos);
    yPos += 10;
    
    const tableData = areas.map(area => [
      area.areaName || 'Unknown',
      this.formatCurrency(area.unpaidDebt || 0),
      `${this.formatNumber(area.percentageOfTotalDebt || 0)}%`,
      area.unpaidPaymentsCount || 0,
      area.debtStatus || 'Unknown'
    ]);
    
    autoTable(doc, {
      startY: yPos,
      head: [['Area Name', 'Unpaid Debt', '% of Total', 'Unpaid Payments', 'Status']],
      body: tableData,
      margin: { left: this.margin, right: this.margin },
      styles: { fontSize: 8 },
      columnStyles: {
        0: { cellWidth: 40 },
        1: { cellWidth: 35, halign: 'right' },
        2: { cellWidth: 25, halign: 'right' },
        3: { cellWidth: 25, halign: 'center' },
        4: { cellWidth: 25, halign: 'center' }
      }
    });
  }
  private addRevenueDistributionStats(doc: jsPDF, reportData: any, yPos: number): number {
    const statsData = [
      ['Very High Revenue Areas (>25%)', reportData.summary?.veryHighRevenueAreas || 0],
      ['High Revenue Areas (15-25%)', reportData.summary?.highRevenueAreas || 0],
      ['Medium Revenue Areas (5-15%)', reportData.summary?.mediumRevenueAreas || 0],
      ['Low Revenue Areas (<5%)', reportData.summary?.lowRevenueAreas || 0]
    ];
    this.addGenericSummary(doc, 'Revenue Distribution Statistics', statsData, yPos);
    return (doc.lastAutoTable?.finalY || yPos + 35) + 15;
  }
  
  private addHighRevenueAreas(doc: jsPDF, areas: any[], yPos: number): number {
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('High Revenue Areas (>15% of Total Revenue)', this.margin, yPos);
    yPos += 10;
    
    const tableData = areas.map(area => [
      area.areaName || 'Unknown',
      this.formatCurrency(area.licenseRevenue || 0),
      `${this.formatNumber(area.percentageOfTotalRevenue || 0)}%`,
      area.paidLicensesCount || 0
    ]);
    
    autoTable(doc, {
      startY: yPos,
      head: [['Area Name', 'License Revenue', '% of Total', 'Paid Licenses']],
      body: tableData,
      margin: { left: this.margin, right: this.margin },
      styles: { fontSize: 9 }
    });
    
    return (doc.lastAutoTable?.finalY || yPos + 35) + 15;
  }
  
  private addRevenueAreasTable(doc: jsPDF, areas: any[], yPos: number): void {
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Water Resource Areas - Revenue Details', this.margin, yPos);
    yPos += 10;
    
    const tableData = areas.map(area => [
      area.areaName || 'Unknown',
      this.formatCurrency(area.licenseRevenue || 0),
      `${this.formatNumber(area.percentageOfTotalRevenue || 0)}%`,
      area.paidLicensesCount || 0,
      area.revenueStatus || 'Unknown'
    ]);
    
    autoTable(doc, {
      startY: yPos,
      head: [['Area Name', 'License Revenue', '% of Total', 'Paid Licenses', 'Status']],
      body: tableData,
      margin: { left: this.margin, right: this.margin },
      styles: { fontSize: 8 },
      columnStyles: {
        0: { cellWidth: 40 },
        1: { cellWidth: 35, halign: 'right' },
        2: { cellWidth: 25, halign: 'right' },
        3: { cellWidth: 25, halign: 'center' },
        4: { cellWidth: 25, halign: 'center' }
      }
    });
  }
}