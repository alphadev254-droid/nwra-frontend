import {Component, OnInit} from '@angular/core';
import {CustomTableVars} from "../../../../components/ui/custom-table/custom-table-vars";
import {SysAuditEntry} from "../../../../shared/schema/sys-audit-entry";
import {TableColumn} from "../../../../components/ui/custom-table/TableColumn";
import {SysAuditEntryService} from "../../../../shared/services/sys-audit-entry.service";
import {CustomTableComponent} from "../../../../components/ui/custom-table/custom-table.component";

@Component({
  selector: 'app-sys-audit-entries-overview',
  templateUrl: '../../../../components/ui/custom-table/custom-table-page-template.html',
  standalone: true,
  styleUrls: ['./sys-audit-entries-overview.component.scss'],
  imports:[
    CustomTableComponent
  ]
})
export class SysAuditEntriesOverviewComponent extends CustomTableVars implements OnInit{
  data: SysAuditEntry[] = [];
  cols: TableColumn[] = [
    {name: 'Date', dataKey:'dateCreated', position:'left', isSortable: true},
    {name: 'User', dataKey:'sysUserAccount.username', position:'left', isSortable: true},
    {name: 'Action', dataKey:'action', position:'left', isSortable: true},
    {name: 'Table/Entity', dataKey:'tableName', position:'left', isSortable: true},
    {name: 'Field/Description', dataKey:'fieldName', position:'left', isSortable: true},
    {name: 'Old Value', dataKey:'oldValue', position:'left', isSortable: false},
    {name: 'New Value', dataKey:'newValue', position:'left', isSortable: false},
    {name: 'Key/ID', dataKey:'keyValue', position:'left', isSortable: false}
  ];
  override canAdd = false;
  override canEdit = false;
  override canDelete = false;
  constructor(private objsService: SysAuditEntryService) {
    super();
  }

  ngOnInit(): void {
    this.loadData();
  }

  override loadData() {
    this.objsService.getAll(this.pageIndex?? 0, this.pageSize?? this.initPageSize, this.searchText).then((res) => {
      this.data = this.transformData(res.data as SysAuditEntry[]);
      this.totalRows = res.count;
    });
  }

  /**
   * Transform audit data to support both old and new structures
   * - If fieldName contains description, use it
   * - For field-level changes, show field name
   * - Support old 'name' and 'description' fields if they exist
   */
  private transformData(entries: SysAuditEntry[]): SysAuditEntry[] {
    return entries.map(entry => {
      // Create a copy to avoid mutating original
      const transformed = {...entry};

      // Handle backwards compatibility: if old structure had 'name' field, map it to tableName
      if ((entry as any).name && !entry.tableName) {
        transformed.tableName = (entry as any).name;
      }

      // Handle backwards compatibility: if old structure had 'description', map it to fieldName
      if ((entry as any).description && !entry.fieldName) {
        transformed.fieldName = (entry as any).description;
      }

      return transformed;
    });
  }
  action(obj:{action: string, row: any}) {
  }
  override filterData(value: any) {
    this.searchText = value;
    this.loadData();
  }
}
