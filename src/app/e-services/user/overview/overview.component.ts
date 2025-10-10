import {AfterViewInit, Component, OnInit, ViewChild, OnDestroy} from '@angular/core';
import {
  MatTableDataSource
} from "@angular/material/table";
import {MatPaginator} from "@angular/material/paginator";
import {MatSort} from "@angular/material/sort";
import {SelectionModel} from '@angular/cdk/collections';
import {MatDialog} from '@angular/material/dialog';
import {SysUserAccountService} from "../../../shared/services/sys-user-account.service";
import {ActivatedRoute, Router} from "@angular/router";
import {NotificationService} from "../../../shared/services/notification.service";
import {SysUserAccount} from "../../../shared/schema/sys-user-account";
import {COMMON_MODULES} from "../../../custom-material/custom-material.module";
import {MatMenuModule} from '@angular/material/menu';
import {CacheStorageService, CacheEvent} from "../../../shared/services/cache-storage.service";
import {Subscription} from "rxjs";
import {UserDetailsDialogComponent} from './user-details-dialog.component';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-overview',
  standalone: true,
  imports: [
    ...COMMON_MODULES,
    MatMenuModule,
  ],
  templateUrl: './overview.component.html',
  styleUrl: './overview.component.scss'
})
export class OverviewComponent implements OnInit, AfterViewInit, OnDestroy {
  userAccounts: SysUserAccount[];
  dataSource: MatTableDataSource<SysUserAccount>;
  displayedColumns: string[] = ['select', 'name', 'username', 'userGroup', 'status', 'action'];
  selection = new SelectionModel<SysUserAccount>(true, []);
  isLoading = false;
  userGroups: any[] = [];
  accountStatuses: any[] = [];
  selectedUserGroup = '';
  selectedStatus = '';

  totalRows = 0;
  initPageSize = 10;
  pageSizeOptions: number[] = [5, 10, 25, 100];

  @ViewChild(MatPaginator, {static: true}) paginator: MatPaginator;
  @ViewChild(MatSort, {static: true}) sort: MatSort;
  searchText = '';
  private componentId = 'user-overview-component';
  private cacheBaseKey = 'user-accounts';
  private cacheSubscriptions: Subscription[] = [];

  constructor(
    private userAccountService: SysUserAccountService,
    private route: ActivatedRoute,
    private router: Router,
    private notificationService: NotificationService,
    private cacheService: CacheStorageService,
    private dialog: MatDialog
  ) { }

  ngOnInit(): void {
    this.setupCacheSubscriptions();
    this.loadFilterOptions();
    this.loadData();
  }
  ngAfterViewInit(): void {
    this.paginator.page.subscribe(()=> {
      this.loadData();
    });
  }
  loadData() {
    const pageIndex = this.paginator?.pageIndex ?? 0;
    const pageSize = this.paginator?.pageSize ?? this.initPageSize;

    console.log('=== LOAD DATA CALLED ===');
    console.log('Page:', pageIndex, 'Size:', pageSize, 'Search:', this.searchText);

    const cachedData = this.cacheService.getWithPagination<SysUserAccount>(
      this.cacheBaseKey,
      pageIndex,
      pageSize
    );

    if (cachedData.data && cachedData.meta) {
      console.log('Using cached data, skipping API call');
      this.loadFromCache(cachedData.data, cachedData.meta);
      return;
    }

    console.log('No cached data, making API call...');
    this.isLoading = true;
    this.totalRows = 0;
    this.userAccounts = [];
    this.initialiseDataSource();

    console.log('Calling userAccountService.getAll with:', { pageIndex, pageSize, searchText: this.searchText });
    this.userAccountService.getAll(pageIndex, pageSize, this.searchText).then((res) => {
      console.log('API Response received:', res);
      let filteredData = res.data as SysUserAccount[];

      this.cacheService.setWithPagination(
        this.cacheBaseKey,
        filteredData,
        pageIndex,
        pageSize,
        filteredData.length,
        30
      );

      this.loadFromCache(filteredData, {
        totalCount: filteredData.length,
        lastUpdated: Date.now(),
        pageSize,
        currentPage: pageIndex
      });

    }).catch(() => {
      this.isLoading = false;
    });
  }

  private loadFromCache(data: SysUserAccount[], meta: any) {
    let filteredData = [...data];

    if (this.selectedUserGroup) {
      filteredData = filteredData.filter(u => u.sysUserGroup?.id?.toString() === this.selectedUserGroup);
    }
    if (this.selectedStatus) {
      filteredData = filteredData.filter(u => u.sysAccountStatus?.id?.toString() === this.selectedStatus);
    }

    this.userAccounts = filteredData;
    this.totalRows = filteredData.length;
    this.isLoading = false;

    if (!this.userGroups.length || !this.accountStatuses.length) {
      this.userGroups = [...new Map(data
        .filter(u => u.sysUserGroup)
        .map(u => [u.sysUserGroup.id, u.sysUserGroup])).values()];

      this.accountStatuses = [...new Map(data
        .filter(u => u.sysAccountStatus)
        .map(u => [u.sysAccountStatus.id, u.sysAccountStatus])).values()];
    }

    setTimeout(() => {
      this.initialiseDataSource();
      this.selection.clear();
    });
  }
  private initialiseDataSource(): void {
    this.dataSource = new MatTableDataSource<SysUserAccount>(this.userAccounts);

    this.dataSource.sortingDataAccessor = (item, property) => {
      switch (property) {
        case 'name': return item.firstName || item.lastName;
        case 'username': return item.username;
        case 'emailAddress': return item.emailAddress;
        case 'userGroup': return item.sysUserGroup?.name;
        case 'status': return item.sysAccountStatus?.name;
        default: return item[property];
      }
    };
    this.dataSource.sort = this.sort;
  }

  deleteUser(delete1: string, element: SysUserAccount) {
    const userName = `${element.firstName || ''} ${element.lastName || ''}`.trim() || element.username;
    this.notificationService.coreConfirm('Delete User', `Are you sure you want to delete user "${userName}"?`).then(async (res) => {
      if(res) {
        // Show loading state in the confirmation modal
        Swal.fire({
          title: 'Deleting...',
          html: 'Please wait while we delete the user account',
          allowOutsideClick: false,
          allowEscapeKey: false,
          didOpen: () => {
            Swal.showLoading();
          }
        });

        try {
          await this.userAccountService.delete(element);
          this.userAccounts = this.userAccounts.filter(it => it.id !== element.id);
          this.cacheService.removeItemFromList(
            this.cacheBaseKey,
            element.id,
            this.paginator?.pageIndex ?? 0,
            this.paginator?.pageSize ?? this.initPageSize
          );
          this.initialiseDataSource();

          // Close loading and show success
          Swal.close();
          this.notificationService.coreSuccess('Success', 'User account deleted successfully');
        } catch (error: any) {
          // Close loading and show error
          Swal.close();

          // Get error message from backend response
          const backendMessage = error?.error?.message || error?.message || '';

          console.log('Delete error:', error);
          console.log('Backend message:', backendMessage);

          // If backend provides a message, use it; otherwise use a generic message
          if (backendMessage) {
            this.notificationService.coreError('Delete Failed', backendMessage);
          } else {
            this.notificationService.coreError('Error', 'Failed to delete user account. Please try again.');
          }
        }
      }
    });
  }

  viewUser(user: SysUserAccount) {
    const dialogRef = this.dialog.open(UserDetailsDialogComponent, {
      data: { user },
      maxWidth: '800px',
      width: '90vw'
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result?.action === 'edit') {
        this.editUser('edit', result.user);
      }
    });
  }

  editUser(edit: string, element) {
    this.router.navigate(['edit', element.id], { relativeTo: this.route }).then(() => {});
  }

  addUser() {
    this.router.navigate(['create'], { relativeTo: this.route }).then(() => {});
  }
  filterData(value: string) {
    console.log('=== FILTER DATA CALLED ===');
    console.log('Filter value:', value);
    this.paginator.pageIndex = 0;
    this.searchText = value?.trim() || "";
    console.log('Set searchText to:', this.searchText);
    console.log('Calling loadData()...');
    this.loadData();
  }

  @ViewChild('searchInput') searchInput: any;

  performSearch() {
    const searchValue = this.searchInput?.nativeElement?.value || '';
    console.log('=== PERFORM SEARCH CLICKED ===');
    console.log('Search value:', searchValue);
    console.log('Current searchText:', this.searchText);
    
    // Clear cache to force API call for search
    this.cacheService.invalidatePattern(this.cacheBaseKey);
    console.log('Cache invalidated for search');
    
    this.filterData(searchValue);
  }

  loadFilterOptions() {
    // Extract unique user groups and statuses from loaded data
    if (this.userAccounts?.length) {
      this.userGroups = [...new Map(this.userAccounts
        .filter(u => u.sysUserGroup)
        .map(u => [u.sysUserGroup.id, u.sysUserGroup])).values()];

      this.accountStatuses = [...new Map(this.userAccounts
        .filter(u => u.sysAccountStatus)
        .map(u => [u.sysAccountStatus.id, u.sysAccountStatus])).values()];
    }
  }

  onUserGroupFilter(value: any) {
    this.selectedUserGroup = value || '';
    this.applyFilters();
  }

  onStatusFilter(value: any) {
    this.selectedStatus = value || '';
    this.applyFilters();
  }

  applyFilters() {
    this.paginator.pageIndex = 0;
    this.loadData();
  }

  hasActiveFilters(): boolean {
    return this.selectedUserGroup !== '' || this.selectedStatus !== '' || this.searchText !== '';
  }

  clearSearch() {
    this.searchText = '';
    if (this.searchInput?.nativeElement) {
      this.searchInput.nativeElement.value = '';
    }
    this.cacheService.invalidatePattern(this.cacheBaseKey);
    this.loadData();
  }

  clearFilters() {
    this.selectedUserGroup = '';
    this.selectedStatus = '';
    this.searchText = '';
    // Reset search input
    if (this.searchInput?.nativeElement) {
      this.searchInput.nativeElement.value = '';
    }
    this.applyFilters();
  }

  // Selection methods
  isAllSelected() {
    const numSelected = this.selection.selected.length;
    const numRows = this.dataSource?.data.length || 0;
    return numSelected === numRows;
  }

  toggleAllRows() {
    if (this.isAllSelected()) {
      this.selection.clear();
      return;
    }
    this.selection.select(...this.dataSource.data);
  }

  exportToCsv() {
    const dataToExport = this.selection.selected.length > 0 
      ? this.selection.selected 
      : this.userAccounts;
    
    const headers = ['Name', 'Username', 'Email Address', 'User Group', 'Status'];
    const csvData = dataToExport.map(user => [
      `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'N/A',
      user.username || 'N/A',
      user.emailAddress || 'N/A',
      user.sysUserGroup?.description || 'N/A',
      user.sysAccountStatus?.name || 'N/A'
    ]);

    const csvContent = [headers, ...csvData]
      .map(row => row.map(field => `"${String(field).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `users-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    this.notificationService.coreSuccess('Export', `${dataToExport.length} users exported to CSV successfully`);
  }

  exportToPdf() {
    const dataToExport = this.selection.selected.length > 0 
      ? this.selection.selected 
      : this.userAccounts;

    try {
      // Create a new window with the content
      const printWindow = window.open('', '_blank');
      if (!printWindow) {
        this.notificationService.coreError('Export', 'Please allow popups to export PDF');
        return;
      }

      const htmlContent = `
        <html>
        <head>
          <title>Users Report</title>
          <style>
            @media print {
              body { margin: 0; }
              .no-print { display: none; }
            }
            body { font-family: Arial, sans-serif; margin: 20px; font-size: 12px; }
            h1 { text-align: center; color: #2c3e50; margin-bottom: 20px; }
            .info { text-align: center; margin-bottom: 20px; color: #666; }
            table { width: 100%; border-collapse: collapse; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f2f2f2; font-weight: bold; }
            tr:nth-child(even) { background-color: #f9f9f9; }
            .print-btn { margin: 20px 0; text-align: center; }
          </style>
        </head>
        <body>
          <div class="no-print print-btn">
            <button onclick="window.print()" style="padding: 10px 20px; font-size: 14px; background: #2196F3; color: white; border: none; border-radius: 4px; cursor: pointer;">Print/Save as PDF</button>
            <button onclick="window.close()" style="padding: 10px 20px; font-size: 14px; background: #f44336; color: white; border: none; border-radius: 4px; cursor: pointer; margin-left: 10px;">Close</button>
          </div>
          <h1>Users Report</h1>
          <div class="info">
            <p>Export Date: ${new Date().toLocaleDateString()} | Records: ${dataToExport.length}</p>
          </div>
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Username</th>
                <th>Email Address</th>
                <th>User Group</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${dataToExport.map(user => `
                <tr>
                  <td>${`${user.firstName || ''} ${user.lastName || ''}`.trim() || 'N/A'}</td>
                  <td>${user.username || 'N/A'}</td>
                  <td>${user.emailAddress || 'N/A'}</td>
                  <td>${user.sysUserGroup?.description || 'N/A'}</td>
                  <td>${user.sysAccountStatus?.name || 'N/A'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </body>
        </html>
      `;

      printWindow.document.write(htmlContent);
      printWindow.document.close();
      printWindow.focus();

      this.notificationService.coreSuccess('Export', 'PDF preview opened. Use Print/Save as PDF button to download.');
    } catch (error) {
      console.error('PDF export error:', error);
      this.notificationService.coreError('Export', 'Failed to generate PDF export');
    }
  }


  getStatusClass(status: string): string {
    if (!status) return 'bg-gray-100 text-gray-800';
    
    const statusLower = status.toLowerCase();
    
    if (statusLower.includes('active') || statusLower.includes('enabled')) {
      return 'bg-green-100 text-green-800';
    }
    if (statusLower.includes('inactive') || statusLower.includes('disabled')) {
      return 'bg-red-100 text-red-800';
    }
    if (statusLower.includes('pending') || statusLower.includes('waiting')) {
      return 'bg-yellow-100 text-yellow-800';
    }
    if (statusLower.includes('suspended') || statusLower.includes('blocked')) {
      return 'bg-orange-100 text-orange-800';
    }
    if (statusLower.includes('expired')) {
      return 'bg-purple-100 text-purple-800';
    }
    
    return 'bg-gray-100 text-gray-800';
  }

  private setupCacheSubscriptions(): void {
    const cacheKeys = [
      `${this.cacheBaseKey}_pagination_*`,
      `${this.cacheBaseKey}_meta`
    ];

    const subscription = this.cacheService.subscribeToAll<SysUserAccount>(this.componentId)
      .subscribe((event: CacheEvent<SysUserAccount>) => {
        if (event.key.startsWith(this.cacheBaseKey)) {
          this.handleCacheEvent(event);
        }
      });

    this.cacheSubscriptions.push(subscription);
  }

  private handleCacheEvent(event: CacheEvent<SysUserAccount>): void {
    switch (event.action) {
      case 'UPDATE':
        if (event.data && event.key.includes('pagination')) {
          const pageIndex = this.paginator?.pageIndex ?? 0;
          const pageSize = this.paginator?.pageSize ?? this.initPageSize;
          const expectedKey = `${this.cacheBaseKey}_pagination_${pageIndex}_${pageSize}`;

          if (event.key === expectedKey) {
            const cachedData = this.cacheService.getWithPagination<SysUserAccount>(
              this.cacheBaseKey,
              pageIndex,
              pageSize
            );

            if (cachedData.data && cachedData.meta) {
              this.loadFromCache(cachedData.data, cachedData.meta);
            }
          }
        }
        break;
      case 'DELETE':
        this.refreshCurrentView();
        break;
      case 'CLEAR':
        this.loadData();
        break;
    }
  }

  private refreshCurrentView(): void {
    const pageIndex = this.paginator?.pageIndex ?? 0;
    const pageSize = this.paginator?.pageSize ?? this.initPageSize;
    const cachedData = this.cacheService.getWithPagination<SysUserAccount>(
      this.cacheBaseKey,
      pageIndex,
      pageSize
    );

    if (cachedData.data && cachedData.meta) {
      this.loadFromCache(cachedData.data, cachedData.meta);
    }
  }

  refreshCache(): void {
    this.cacheService.invalidatePattern(this.cacheBaseKey);
    this.loadData();
  }

  ngOnDestroy(): void {
    this.cacheSubscriptions.forEach(sub => sub.unsubscribe());
    this.cacheService.unsubscribeComponent(this.componentId);
  }
}
