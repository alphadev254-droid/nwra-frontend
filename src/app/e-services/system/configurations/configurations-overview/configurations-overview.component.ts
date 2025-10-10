import {Component, OnInit} from '@angular/core';
import {SysConfig} from "../../../../shared/schema/sys-config";
import {CustomTableVars} from "../../../../components/ui/custom-table/custom-table-vars";
import {TableColumn} from "../../../../components/ui/custom-table/TableColumn";
import {ConfigService} from "../../../../shared/services/config.service";
import {CustomTableComponent} from "../../../../components/ui/custom-table/custom-table.component";
import {ActivatedRoute, Router} from "@angular/router";

@Component({
  selector: 'app-configurations-overview',
  templateUrl: '../../../../components/ui/custom-table/custom-table-page-template.html',
  styleUrls: ['./configurations-overview.component.scss'],
  standalone: true,
  imports: [
    CustomTableComponent
  ]
})
export class ConfigurationsOverviewComponent extends CustomTableVars implements OnInit{
  data: SysConfig[] = [];
  cols: TableColumn[] = [
    {name: 'Name', dataKey:'systemName', position:'right', isSortable: true},
    {name: 'URL', dataKey:'systemUrl', position:'right', isSortable: true},
    {name: 'Frontend URL', dataKey:'frontendUrl', position:'right', isSortable: true},
    {name: 'Backend URL', dataKey:'backendUrl', position:'right', isSortable: true},
    {name: 'System E-mail', dataKey:'systemEmailAddress', position:'right', isSortable: true},
    {name: 'Contact E-mail', dataKey:'contactEmailAddress', position:'right', isSortable: true},
  ];
  override canAdd = false;
  override canEdit = true;
  override canDelete = false;
  override isFilterable = false;

  constructor(
    private configService: ConfigService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    super();
  }

  ngOnInit(): void {
    this.loadData();
  }

  override loadData() {
    this.configService.getAllConfigurations().then((res) => {
      this.data = [res];
      this.totalRows = this.data.length;
    });
  }

  action(obj:{action: string, row: any}) {
    if (obj.action === 'edit') {
      this.editConfig(obj.row);
    }
  }

  editConfig(config: SysConfig) {
    this.router.navigate(['edit', config.id], { relativeTo: this.route });
  }
  override filterData(value: any) {
    this.searchText = value;
    this.loadData();
  }
}
