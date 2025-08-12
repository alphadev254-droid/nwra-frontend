import {AfterViewInit, Component, OnDestroy, OnInit, ViewChild} from '@angular/core';
import {MatTableDataSource} from "@angular/material/table";
import {MatPaginator} from "@angular/material/paginator";
import {MatSort} from "@angular/material/sort";
import {SelectionModel} from '@angular/cdk/collections';
import {SysObject} from "../../../../shared/schema/sys-object";
import {SysObjectService} from "../../../../shared/services/sys-object.service";
import {COMMON_MODULES} from "../../../../custom-material/custom-material.module";
import {CacheStorageService, CacheEvent} from "../../../../shared/services/cache-storage.service";
import {Subscription} from "rxjs";

@Component({
  selector: 'app-sys-objects-overview',
  standalone: true,
  imports: [...COMMON_MODULES],
  templateUrl: './sys-objects-overview.component.html',
  styleUrls: ['./sys-objects-overview.component.scss']
})
export class SysObjectsOverviewComponent implements OnInit, AfterViewInit, OnDestroy {
  sysObjects: SysObject[];
  dataSource: MatTableDataSource<SysObject>;
  displayedColumns: string[] = ['select', 'name', 'description'];
  selection = new SelectionModel<SysObject>(true, []);
  isLoading = false;
  
  totalRows = 0;
  initPageSize = 10;
  pageSizeOptions: number[] = [5, 10, 25, 100];
  private searchText = '';
  private componentId = 'sys-objects-overview-component';
  private cacheBaseKey = 'sys-objects';
  private cacheSubscriptions: Subscription[] = [];

  @ViewChild(MatPaginator, {static: true}) paginator: MatPaginator;
  @ViewChild(MatSort, {static: true}) sort: MatSort;
  
  constructor(
    private objsService: SysObjectService,
    private cacheService: CacheStorageService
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

    const cachedData = this.cacheService.getWithPagination<SysObject>(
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
    this.sysObjects = [];
    this.initialiseDataSource();

    this.objsService.getAll(pageIndex, pageSize, this.searchText).then((res) => {
      const filteredData = res.data as SysObject[];

      this.cacheService.setWithPagination(
        this.cacheBaseKey,
        filteredData,
        pageIndex,
        pageSize,
        res.count,
        30
      );

      this.loadFromCache(filteredData, {
        totalCount: res.count,
        lastUpdated: Date.now(),
        pageSize,
        currentPage: pageIndex
      });

    }).catch(() => {
      this.isLoading = false;
    });
  }

  private loadFromCache(data: SysObject[], meta: any) {
    this.sysObjects = data;
    this.totalRows = meta.totalCount;
    this.isLoading = false;

    setTimeout(() => {
      this.initialiseDataSource();
      this.selection.clear();
    });
  }

  private initialiseDataSource(): void {
    this.dataSource = new MatTableDataSource<SysObject>(this.sysObjects);
    this.dataSource.sortingDataAccessor = (item, property) => {
      switch (property) {
        case 'name': return item.name;
        case 'description': return item.description;
        default: return item[property];
      }
    };
    this.dataSource.sort = this.sort;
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
      : this.sysObjects;
    
    const csvData = this.convertToCSV(dataToExport);
    const blob = new Blob([csvData], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `system_objects_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    window.URL.revokeObjectURL(url);
  }

  private convertToCSV(data: SysObject[]): string {
    const headers = ['Name', 'Description'];
    const csvRows = [headers.join(',')];
    
    data.forEach(obj => {
      const row = [
        `"${obj.name}"`,
        `"${obj.description || ''}"`
      ];
      csvRows.push(row.join(','));
    });
    
    return csvRows.join('\n');
  }

  private setupCacheSubscriptions(): void {
    const subscription = this.cacheService.subscribeToAll<SysObject>(this.componentId)
      .subscribe((event: CacheEvent<SysObject>) => {
        if (event.key.startsWith(this.cacheBaseKey)) {
          this.handleCacheEvent(event);
        }
      });

    this.cacheSubscriptions.push(subscription);
  }

  private handleCacheEvent(event: CacheEvent<SysObject>): void {
    switch (event.action) {
      case 'UPDATE':
        if (event.data && event.key.includes('pagination')) {
          const pageIndex = this.paginator?.pageIndex ?? 0;
          const pageSize = this.paginator?.pageSize ?? this.initPageSize;
          const expectedKey = `${this.cacheBaseKey}_pagination_${pageIndex}_${pageSize}`;

          if (event.key === expectedKey) {
            const cachedData = this.cacheService.getWithPagination<SysObject>(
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
    const cachedData = this.cacheService.getWithPagination<SysObject>(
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
