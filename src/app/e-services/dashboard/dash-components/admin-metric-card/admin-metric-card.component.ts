import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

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
  @Input() value: number = 0;

  loading: boolean = false;

  constructor() {}

  ngOnInit() {
    console.log(`Metric card loaded - ${this.type}: ${this.value}`);
  }

  formatNumber(num: number): string {
    if (!num) return '0';
    return new Intl.NumberFormat('en-US').format(num);
  }
}
