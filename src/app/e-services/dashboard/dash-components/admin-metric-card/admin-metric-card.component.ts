import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { SysUserAccountService } from '../../../../shared/services/sys-user-account.service';
import { CoreLicenseApplicationService } from '../../../../shared/services/core-license-application.service';

@Component({
  selector: 'app-admin-metric-card',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './admin-metric-card.component.html',
  styleUrl: './admin-metric-card.component.scss'
})
export class AdminMetricCardComponent implements OnInit {
  @Input() title!: string;
  @Input() type!: string;
  @Input() icon!: string;

  value: number = 0;
  loading: boolean = true;

  constructor(
    private userService: SysUserAccountService,
    private applicationService: CoreLicenseApplicationService
  ) {}

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.loading = true;
    
    switch(this.type) {
      case 'users':
        this.userService.countAll().then(count => {
          this.value = count;
          this.loading = false;
        }).catch(error => {
          console.error('Error loading users count:', error);
          this.value = 0;
          this.loading = false;
        });
        break;
        
      case 'applications':
        this.applicationService.countAll().then(count => {
          this.value = count;
          this.loading = false;
        }).catch(error => {
          console.error('Error loading applications count:', error);
          this.value = 0;
          this.loading = false;
        });
        break;
        
      default:
        this.value = 0;
        this.loading = false;
    }
  }

  formatNumber(num: number): string {
    if (!num) return '0';
    return new Intl.NumberFormat('en-US').format(num);
  }
}
