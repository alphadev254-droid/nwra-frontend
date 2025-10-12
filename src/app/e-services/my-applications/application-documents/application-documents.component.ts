import {Component, OnInit} from '@angular/core';
import {CoreApplicationDocument} from "../../../shared/schema/core-application-document";
import {NotificationService} from "../../../shared/services/notification.service";
import {CoreApplicationDocumentService} from "../../../shared/services/core-application-document.service";
import {ActivatedRoute, Router} from "@angular/router";
import {AuthService} from "../../../shared/services/auth.service";
import {NgFor, NgIf} from "@angular/common";
import {MatIcon} from "@angular/material/icon";
import {MatCard, MatCardActions, MatCardContent, MatCardHeader, MatCardSubtitle, MatCardTitle} from "@angular/material/card";
import {MatButton, MatIconButton} from "@angular/material/button";
import {MatChip, MatChipSet} from "@angular/material/chips";
import {MatMenu, MatMenuItem, MatMenuTrigger} from "@angular/material/menu";
import {DatePipe} from "@angular/common";
import {COMMON_MODULES} from "../../../custom-material/custom-material.module";
import {MatDialog} from "@angular/material/dialog";
import {DocumentPreviewDialogComponent} from "./document-preview-dialog/document-preview-dialog.component";
import {MatButtonToggle, MatButtonToggleGroup} from "@angular/material/button-toggle";
import {MatFormField, MatLabel} from "@angular/material/form-field";
import {MatInput} from "@angular/material/input";
import {MatSelect} from "@angular/material/select";
import {MatOption} from "@angular/material/core";
import {FormsModule} from "@angular/forms";
import {MatCheckbox} from "@angular/material/checkbox";
import {MatTab, MatTabGroup} from "@angular/material/tabs";
import {MatDatepicker, MatDatepickerInput, MatDatepickerToggle} from "@angular/material/datepicker";
import {MatNativeDateModule} from "@angular/material/core";
import {CustomTableComponent} from '../../../components/ui/custom-table/custom-table.component';
import {CustomTableVars} from '../../../components/ui/custom-table/custom-table-vars';
import {TableColumn} from '../../../components/ui/custom-table/TableColumn';
import {environment} from "../../../../environments/environment";
import {MatProgressSpinner} from "@angular/material/progress-spinner";
import {MatPaginator} from "@angular/material/paginator";

@Component({
  selector: 'app-application-documents',
  standalone: true,
  imports: [
    CustomTableComponent,
    NgFor,
    NgIf,
    MatIcon,
    MatCard,
    MatCardActions,
    MatCardContent,
    MatCardHeader,
    MatCardSubtitle,
    MatCardTitle,
    MatButton,
    MatIconButton,
    MatChip,
    DatePipe,
    MatMenu,
    MatMenuItem,
    MatMenuTrigger,
    MatButtonToggle,
    MatButtonToggleGroup,
    MatFormField,
    MatLabel,
    MatInput,
    MatCheckbox,
    MatTab,
    MatTabGroup,
    MatDatepicker,
    MatDatepickerInput,
    MatDatepickerToggle,
    MatNativeDateModule,
    FormsModule,
    MatProgressSpinner,
    MatPaginator,
    COMMON_MODULES
  ],
  templateUrl: './application-documents.component.html',
  styleUrl: './application-documents.component.scss'
})
export class ApplicationDocumentsComponent  extends CustomTableVars implements OnInit{
  data: any[] = []; // Changed from CoreApplicationDocument[] to any[] for new DTO structure
  filteredData: any[] = [];
  viewMode: string = 'grid';
  isLoading: boolean = false;

  // Filter properties
  searchTerm: string = '';
  selectedLicenseTypes: string[] = [];
  selectedStatuses: string[] = [];
  selectedDateRanges: string[] = [];
  customStartDate: Date | null = null;
  customEndDate: Date | null = null;
  showFiltersDropdown: boolean = false;

  // Filter options
  licenseTypes: string[] = [];
  applicationStatuses: string[] = [];
  dateRanges: string[] = ['Today', 'This Week', 'This Month', 'This Year'];
  cols: TableColumn[] = [
    {name: 'Application ID', dataKey:'application.id', position:'left', isSortable: true},
    {name: 'License Type', dataKey:'licenseType.name', position:'left', isSortable: true},
    {name: 'Applicant', dataKey:'applicant.firstName', position:'left', isSortable: true},
    {name: 'Status', dataKey:'applicationStatus.name', position:'left', isSortable: true},
    {name: 'Step', dataKey:'applicationStep.name', position:'left', isSortable: true},
    {name: 'Date Created', dataKey:'dateCreated', position:'left', isSortable: true},
    {name: 'Category', dataKey:'documentCategory', position:'left', isSortable: true},
  ];
  override canAdd = false;
  override canEdit = false;
  override canDelete = false;
  constructor(private applicationDocumentService: CoreApplicationDocumentService,
              private route: ActivatedRoute,
              private router: Router,
              private notificationService: NotificationService,
              private dialog: MatDialog,
              private authService: AuthService) {
    super();
  }

  isApplicant(): boolean {
    const currentUser = this.authService.getCurrentUser();
    return currentUser?.sysUserGroup?.name?.toLowerCase() === 'applicant';
  }
  ngOnInit(): void {
    this.loadData();
  }

  override loadData() {
    this.isLoading = true;
    this.applicationDocumentService.getSummary(this.pageIndex?? 0, this.pageSize?? this.initPageSize, this.searchText).then((res) => {
      this.data = res.data || [];
      this.filteredData = [...this.data];
      this.totalRows = res.count;
      this.extractFilterOptions();
      this.applyFilters();
    }).catch(error => {
      console.error('Error loading documents:', error);
      this.notificationService.error('Error', 'Failed to load documents');
    }).finally(() => {
      this.isLoading = false;
    });
  }

  extractFilterOptions() {
    // Extract unique license types
    this.licenseTypes = [...new Set(this.data.map(doc => doc.licenseType?.name).filter(Boolean))];
    // Extract unique application statuses
    this.applicationStatuses = [...new Set(this.data.map(doc => doc.applicationStatus?.name).filter(Boolean))];
  }
  action(obj:{action: string, row: any}) {
    const element: CoreApplicationDocument = obj.row as CoreApplicationDocument;
    if (obj.action === 'delete') {
      this.notificationService.coreConfirm().then( (res) => {
        if(res) {
          this.applicationDocumentService.delete(element).then( () => {
            this.data = this.data.filter(it => it.id !== element.id);
            this.notificationService.coreSuccess('Success', 'DB deleted successfully');
          });
        }
      })
    } else if (obj.action === 'edit') {
      this.router.navigate(['edit', element.id], { relativeTo: this.route }).then(() => {});
    } else if (obj.action === 'create') {
      this.router.navigate(['create'], { relativeTo: this.route }).then(() => {});
    }
  }

  override filterData(val: string) {
    this.searchText = val;
    this.loadData();
  }

  getFileIcon(fileName: string): string {
    if (!fileName || fileName === 'payment') {
      return 'receipt';
    }
    const extension = fileName.split('.').pop()?.toLowerCase();
    switch (extension) {
      case 'pdf':
        return 'picture_as_pdf';
      case 'doc':
      case 'docx':
        return 'description';
      case 'xls':
      case 'xlsx':
        return 'table_chart';
      case 'ppt':
      case 'pptx':
        return 'slideshow';
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif':
        return 'image';
      case 'zip':
      case 'rar':
        return 'archive';
      case 'txt':
        return 'text_snippet';
      default:
        return 'insert_drive_file';
    }
  }

  getFileIconColor(fileName: string): string {
    if (!fileName || fileName === 'payment') {
      return '#10b981'; // green for payments
    }
    const extension = fileName.split('.').pop()?.toLowerCase();
    switch (extension) {
      case 'pdf':
        return '#dc2626'; // red
      case 'doc':
      case 'docx':
        return '#2563eb'; // blue
      case 'xls':
      case 'xlsx':
        return '#059669'; // green
      case 'ppt':
      case 'pptx':
        return '#ea580c'; // orange
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif':
        return '#7c3aed'; // purple
      case 'zip':
      case 'rar':
        return '#6b7280'; // gray
      case 'txt':
        return '#374151'; // dark gray
      default:
        return '#6b7280'; // gray
    }
  }

  getStatusColor(category: string): string {
    switch (category?.toLowerCase()) {
      case 'identity':
        return '#3b82f6'; // blue
      case 'financial':
        return '#059669'; // green
      case 'technical':
        return '#ea580c'; // orange
      case 'legal':
        return '#dc2626'; // red
      case 'environmental':
        return '#7c3aed'; // purple
      default:
        return '#6b7280'; // gray
    }
  }

  downloadDocument(document: CoreApplicationDocument) {
    // Implement download logic
    console.log('Download document:', document);
  }

  viewDocument(document: CoreApplicationDocument) {
    const fileType = this.getFileTypeFromUrl(document.documentUrl);

    // Check if file can be previewed in dialog
    if (this.canPreviewInDialog(fileType)) {
      const dialogRef = this.dialog.open(DocumentPreviewDialogComponent, {
        width: '90vw',
        maxWidth: '1200px',
        height: '90vh',
        data: {
          document: document,
          documentUrl: document.documentUrl
        }
      });

      dialogRef.afterClosed().subscribe(result => {
        console.log('Dialog was closed');
      });
    } else {
      // Open in new tab for better browser support
      window.open(document.documentUrl, '_blank');
    }
  }

  private getFileTypeFromUrl(url: string): string {
    return url.split('.').pop()?.toLowerCase() || 'unknown';
  }

  private canPreviewInDialog(fileType: string): boolean {
    const previewableTypes = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'svg', 'mp4', 'avi', 'mov', 'webm', 'txt', 'json', 'xml', 'csv'];
    return previewableTypes.includes(fileType);
  }

  // Filter methods
  applyFilters() {
    this.filteredData = this.data.filter(document => {
      // Search term filter
      const matchesSearch = !this.searchTerm ||
        document.licenseType?.name?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        document.application?.id?.toString().includes(this.searchTerm.toLowerCase()) ||
        document.applicant?.firstName?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        document.applicant?.lastName?.toLowerCase().includes(this.searchTerm.toLowerCase());

      // License type filter
      const matchesLicenseType = this.selectedLicenseTypes.length === 0 ||
        this.selectedLicenseTypes.includes(document.licenseType?.name);

      // Status filter
      const matchesStatus = this.selectedStatuses.length === 0 ||
        this.selectedStatuses.includes(document.applicationStatus?.name);

      // Date range filter
      const matchesDateRange = this.matchesDateFilter(document.dateCreated);

      return matchesSearch && matchesLicenseType && matchesStatus && matchesDateRange;
    });
  }

  private matchesFileTypeCategory(documentUrl: string, category: string): boolean {
    const extension = this.getFileTypeFromUrl(documentUrl).toLowerCase();

    switch (category) {
      case 'Documents':
        return ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt', 'csv'].includes(extension);
      case 'Images':
        return ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'svg', 'webp'].includes(extension);
      case 'Videos':
        return ['mp4', 'avi', 'mov', 'wmv', 'flv', 'webm', 'mkv'].includes(extension);
      case 'Archives':
        return ['zip', 'rar', '7z', 'tar', 'gz'].includes(extension);
      default:
        return true;
    }
  }

  private matchesDateFilter(dateCreated: Date | string): boolean {
    const documentDate = new Date(dateCreated);

    // Check preset date ranges
    const presetsMatch = this.selectedDateRanges.length === 0 ||
      this.selectedDateRanges.some(range => this.matchesSpecificDateRange(documentDate, range));

    // Check custom date range
    const customMatch = this.matchesCustomDateRange(documentDate);

    // If no filters are set, show all
    if (this.selectedDateRanges.length === 0 && !this.customStartDate && !this.customEndDate) {
      return true;
    }

    // If both preset and custom filters are set, document must match at least one
    return presetsMatch || customMatch;
  }

  private matchesSpecificDateRange(documentDate: Date, range: string): boolean {
    const now = new Date();

    switch (range) {
      case 'Today':
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const docDate = new Date(documentDate);
        docDate.setHours(0, 0, 0, 0);
        return docDate.getTime() === today.getTime();

      case 'This Week':
        const weekStart = new Date();
        weekStart.setDate(weekStart.getDate() - weekStart.getDay());
        weekStart.setHours(0, 0, 0, 0);
        return documentDate >= weekStart;

      case 'This Month':
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        return documentDate >= monthStart;

      case 'This Year':
        const yearStart = new Date(now.getFullYear(), 0, 1);
        return documentDate >= yearStart;

      default:
        return true;
    }
  }

  private matchesCustomDateRange(documentDate: Date): boolean {
    if (!this.customStartDate && !this.customEndDate) {
      return false;
    }

    const docTime = documentDate.getTime();

    if (this.customStartDate && this.customEndDate) {
      const startTime = new Date(this.customStartDate).setHours(0, 0, 0, 0);
      const endTime = new Date(this.customEndDate).setHours(23, 59, 59, 999);
      return docTime >= startTime && docTime <= endTime;
    } else if (this.customStartDate) {
      const startTime = new Date(this.customStartDate).setHours(0, 0, 0, 0);
      return docTime >= startTime;
    } else if (this.customEndDate) {
      const endTime = new Date(this.customEndDate).setHours(23, 59, 59, 999);
      return docTime <= endTime;
    }

    return false;
  }

  onSearchChange() {
    this.applyFilters();
  }


  toggleLicenseType(licenseType: string) {
    const index = this.selectedLicenseTypes.indexOf(licenseType);
    if (index > -1) {
      this.selectedLicenseTypes.splice(index, 1);
    } else {
      this.selectedLicenseTypes.push(licenseType);
    }
    this.applyFilters();
  }

  toggleStatus(status: string) {
    const index = this.selectedStatuses.indexOf(status);
    if (index > -1) {
      this.selectedStatuses.splice(index, 1);
    } else {
      this.selectedStatuses.push(status);
    }
    this.applyFilters();
  }

  toggleDateRange(dateRange: string) {
    const index = this.selectedDateRanges.indexOf(dateRange);
    if (index > -1) {
      this.selectedDateRanges.splice(index, 1);
    } else {
      this.selectedDateRanges.push(dateRange);
    }
    this.applyFilters();
  }

  isLicenseTypeSelected(licenseType: string): boolean {
    return this.selectedLicenseTypes.includes(licenseType);
  }

  isStatusSelected(status: string): boolean {
    return this.selectedStatuses.includes(status);
  }

  isDateRangeSelected(dateRange: string): boolean {
    return this.selectedDateRanges.includes(dateRange);
  }

  onCustomDateChange() {
    this.applyFilters();
  }

  // New methods for viewing payment receipts and full application
  viewSingleReceipt(payment: any) {
    console.log('Payment data:', payment);
    if (!payment.receiptDocumentId) {
      this.notificationService.coreWarning('No Receipt', 'No receipt document found for this payment');
      return;
    }

    // Open receipt using the correct workflow endpoint
    const receiptUrl = `${environment.apiURL}/workflow/view-receipt/${payment.receiptDocumentId}`;
    window.open(receiptUrl, '_blank');
  }

  async viewFullApplication(document: any) {
    console.log('Document data:', document);
    if (!document.documentId) {
      this.notificationService.error('Error', 'Document ID not found');
      return;
    }

    // Open the application document using the correct workflow endpoint
    const documentUrl = `${environment.apiURL}/workflow/view-receipt/${document.documentId}`;
    window.open(documentUrl, '_blank');
  }

  viewBoardMinutes(document: any) {
    console.log('Document data:', document);
    if (!document.application?.boardMinutesDocument) {
      this.notificationService.coreWarning('No Board Minutes', 'No board minutes document found for this application');
      return;
    }

    // Get token from localStorage
    const token = localStorage.getItem('token');
    if (!token) {
      this.notificationService.error('Error', 'Authentication token not found. Please login again.');
      return;
    }

    // Remove 'Bearer ' prefix if it exists
    const cleanToken = token.replace('Bearer ', '');

    // Use the correct endpoint to download board minutes with token
    const boardMinutesUrl = `${environment.apiURL}/workflow/download-board-minutes/${document.application.id}/${cleanToken}`;
    window.open(boardMinutesUrl, '_blank');
  }

  async viewApplicationDetails(document: any) {
    console.log('Full document data:', document);
    if (!document.application?.id) {
      this.notificationService.error('Error', 'Application ID not found');
      return;
    }

    // Open dialog immediately with loading state
    const dialogRef = this.dialog.open(DocumentPreviewDialogComponent, {
      width: '95vw',
      maxWidth: '1400px',
      height: '95vh',
      data: {
        title: 'Application Details',
        fullApplication: null, // Initially null to show loading
        document: document,
        isLoading: true
      }
    });

    try {
      // Fetch full application details
      const fullApplication = await this.applicationDocumentService.getFullApplication(document.application.id);
      console.log('Full application details:', fullApplication);

      // Update dialog data with loaded application
      dialogRef.componentInstance.data.fullApplication = fullApplication;
      dialogRef.componentInstance.data.isLoading = false;
      dialogRef.componentInstance.parseApplicationData();
    } catch (error) {
      console.error('Error loading full application:', error);
      this.notificationService.error('Error', 'Failed to load application details');
      dialogRef.close();
    }
  }

  getCategoryColor(category: string): string {
    switch (category?.toLowerCase()) {
      case 'payment receipt':
        return '#10b981'; // green
      case 'application document':
        return '#3b82f6'; // blue
      case 'board minutes':
        return '#8b5cf6'; // purple
      default:
        return '#6b7280'; // gray
    }
  }

  getPaymentStatusColor(status: string): string {
    switch (status?.toUpperCase()) {
      case 'PAID':
        return '#10b981'; // green
      case 'PENDING':
        return '#f59e0b'; // orange
      case 'REJECTED':
        return '#ef4444'; // red
      case 'AWAITING_APPROVAL':
        return '#3b82f6'; // blue
      default:
        return '#6b7280'; // gray
    }
  }

  clearFilters() {
    this.searchTerm = '';
    this.selectedLicenseTypes = [];
    this.selectedStatuses = [];
    this.selectedDateRanges = [];
    this.customStartDate = null;
    this.customEndDate = null;
    this.applyFilters();
  }

  getActiveFiltersCount(): number {
    let count = this.selectedLicenseTypes.length + this.selectedStatuses.length + this.selectedDateRanges.length;
    if (this.customStartDate || this.customEndDate) {
      count++;
    }
    return count;
  }

  getLicenseTypeFiltersCount(): number {
    return this.selectedLicenseTypes.length;
  }

  getStatusFiltersCount(): number {
    return this.selectedStatuses.length;
  }

  getDateFiltersCount(): number {
    let count = this.selectedDateRanges.length;
    if (this.customStartDate || this.customEndDate) {
      count++;
    }
    return count;
  }
}
