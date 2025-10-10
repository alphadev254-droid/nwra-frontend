import {AfterViewInit, Component, OnDestroy, OnInit, ViewChild} from '@angular/core';
import {ActivatedRoute, Router} from "@angular/router";
import {MatPaginator} from "@angular/material/paginator";
import {MatSort} from "@angular/material/sort";
import {MatTableDataSource} from "@angular/material/table";
import {SelectionModel} from '@angular/cdk/collections';
import {MatDialog} from '@angular/material/dialog';
import {SysUserGroupService} from "../../../../shared/services/sys-user-group.service";
import {SysUserGroup} from "../../../../shared/schema/sys-user-group";
import {NotificationService} from "../../../../shared/services/notification.service";
import {COMMON_MODULES} from "../../../../custom-material/custom-material.module";
import {CacheStorageService, CacheEvent} from "../../../../shared/services/cache-storage.service";
import {Subscription} from "rxjs";
import {SearchComponent} from '../../../../components/ui/search/search.component';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-overview',
  standalone: true,
  imports: [
    ...COMMON_MODULES,
  ],
  templateUrl: './overview.component.html',
  styleUrl: './overview.component.scss'
})
export class OverviewComponent implements OnInit, AfterViewInit, OnDestroy {
  userGroups: SysUserGroup[];
  dataSource: MatTableDataSource<SysUserGroup>;
  displayedColumns: string[] = ['select', 'name', 'description', 'dateCreated', 'dateUpdated', 'action'];
  selection = new SelectionModel<SysUserGroup>(true, []);
  isLoading = false;

  totalRows = 0;
  initPageSize = 10;
  pageSizeOptions: number[] = [5, 10, 25, 100];
  private searchText = '';
  private componentId = 'user-group-overview-component';
  private cacheBaseKey = 'user-groups';
  private cacheSubscriptions: Subscription[] = [];

  @ViewChild(MatPaginator, {static: true}) paginator: MatPaginator;
  @ViewChild(MatSort, {static: true}) sort: MatSort;

  constructor(
    private userGroupService: SysUserGroupService,
    private route: ActivatedRoute,
    private router: Router,
    private notificationService: NotificationService,
    private cacheService: CacheStorageService,
    private dialog: MatDialog
  ) { }

  ngOnInit(): void {
    this.setupCacheSubscriptions();
    this.loadData();
  }

  ngAfterViewInit(): void {
    this.paginator.page.subscribe(() => {
      this.loadData();
    });
  }
  loadData() {
    const pageIndex = this.paginator?.pageIndex ?? 0;
    const pageSize = this.paginator?.pageSize ?? this.initPageSize;

    const cachedData = this.cacheService.getWithPagination<SysUserGroup>(
      this.cacheBaseKey,
      pageIndex,
      pageSize
    );

    if (cachedData.data && cachedData.meta) {
      this.loadFromCache(cachedData.data, cachedData.meta);
      return;
    }

    this.isLoading = true;
    this.totalRows = 0;
    this.userGroups = [];
    this.initialiseDataSource();

    this.userGroupService.getAll().then((grp: SysUserGroup[]) => {
      let filteredData = grp;

      // Apply search filter
      if (this.searchText) {
        filteredData = grp.filter(group =>
          group.name?.toLowerCase().includes(this.searchText.toLowerCase()) ||
          group.description?.toLowerCase().includes(this.searchText.toLowerCase())
        );
      }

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

  private loadFromCache(data: SysUserGroup[], meta: any) {
    this.userGroups = data;
    this.totalRows = meta.totalCount;
    this.isLoading = false;

    setTimeout(() => {
      this.initialiseDataSource();
      this.selection.clear();
    });
  }

  private initialiseDataSource(): void {
    this.dataSource = new MatTableDataSource<SysUserGroup>(this.userGroups);
    this.dataSource.sortingDataAccessor = (item, property) => {
      switch (property) {
        case 'name': return item.name;
        case 'description': return item.description;
        case 'dateCreated': return item.dateCreated;
        case 'dateUpdated': return item.dateUpdated;
        default: return item[property];
      }
    };
    this.dataSource.sort = this.sort;
  }
  addGroup() {
    this.router.navigate(['create'], { relativeTo: this.route }).then(() => {});
  }
  actionGroup(action: string, element: SysUserGroup) {
    if (action === 'delete') {
      this.notificationService.coreConfirm('Delete User Group', `Are you sure you want to delete "${element.name}"?`).then(async (res) => {
        if (res) {
          // Show loading state in the confirmation modal
          Swal.fire({
            title: 'Deleting...',
            html: 'Please wait while we delete the user group',
            allowOutsideClick: false,
            allowEscapeKey: false,
            didOpen: () => {
              Swal.showLoading();
            }
          });

          try {
            await this.userGroupService.delete(element.id);
            this.userGroups = this.userGroups.filter(it => it.id !== element.id);
            this.cacheService.removeItemFromList(
              this.cacheBaseKey,
              element.id,
              this.paginator?.pageIndex ?? 0,
              this.paginator?.pageSize ?? this.initPageSize
            );
            this.initialiseDataSource();

            // Close loading and show success
            Swal.close();
            this.notificationService.coreSuccess('Success', 'User group deleted successfully');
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
              this.notificationService.coreError('Error', 'Failed to delete user group. Please try again.');
            }
          }
        }
      });
    } else if (action === 'edit') {
      this.router.navigate(['edit', element.id], {relativeTo: this.route}).then(() => {});
    }
  }

  viewGroup(group: SysUserGroup) {
    // Create a simple view dialog or navigate to detail view
    // this.notificationService.coreInfo('Group Details', `Name: ${group.name}\nDescription: ${group.description}`);
  }

  private searchTimeout: any;
  onSearchInput(event: any) {
    clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => {
      this.filterData(event.target.value);
    }, 500);
  }

  filterData(value: string) {
    this.paginator.pageIndex = 0;
    this.searchText = value?.trim() || "";
    this.loadData();
  }

  hasActiveFilters(): boolean {
    return this.searchText !== '';
  }

  clearFilters() {
    this.searchText = '';
    const searchInput = document.querySelector('input[type="text"]') as HTMLInputElement;
    if (searchInput) searchInput.value = '';
    this.loadData();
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

  exportData() {
    const dataToExport = this.selection.selected.length > 0
      ? this.selection.selected
      : this.userGroups;

    const csvData = this.convertToCSV(dataToExport);
    const blob = new Blob([csvData], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `user_groups_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    window.URL.revokeObjectURL(url);
  }

  private convertToCSV(data: SysUserGroup[]): string {
    const headers = ['Name', 'Description', 'Created', 'Updated'];
    const csvRows = [headers.join(',')];

    data.forEach(group => {
      const row = [
        `"${group.name}"`,
        `"${group.description || ''}"`,
        `"${group.dateCreated || ''}"`,
        `"${group.dateUpdated || ''}"`
      ];
      csvRows.push(row.join(','));
    });

    return csvRows.join('\n');
  }

  private setupCacheSubscriptions(): void {
    const subscription = this.cacheService.subscribeToAll<SysUserGroup>(this.componentId)
      .subscribe((event: CacheEvent<SysUserGroup>) => {
        if (event.key.startsWith(this.cacheBaseKey)) {
          this.handleCacheEvent(event);
        }
      });

    this.cacheSubscriptions.push(subscription);
  }

  private handleCacheEvent(event: CacheEvent<SysUserGroup>): void {
    switch (event.action) {
      case 'UPDATE':
        if (event.data && event.key.includes('pagination')) {
          const pageIndex = this.paginator?.pageIndex ?? 0;
          const pageSize = this.paginator?.pageSize ?? this.initPageSize;
          const expectedKey = `${this.cacheBaseKey}_pagination_${pageIndex}_${pageSize}`;

          if (event.key === expectedKey) {
            const cachedData = this.cacheService.getWithPagination<SysUserGroup>(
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
    const cachedData = this.cacheService.getWithPagination<SysUserGroup>(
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
