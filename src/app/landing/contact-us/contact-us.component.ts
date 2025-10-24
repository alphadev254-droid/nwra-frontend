import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { COMMON_MODULES } from '../../custom-material/custom-material.module';
import { ConfigService } from '../../shared/services/config.service';
import { SysConfig } from '../../shared/schema/sys-config';

@Component({
  selector: 'app-contact-us',
  standalone: true,
  imports: [COMMON_MODULES],
  templateUrl: './contact-us.component.html',
  styleUrl: './contact-us.component.scss'
})
export class ContactUsComponent implements OnInit {
  config: SysConfig | null = null;
  isLoadingConfig = true;

  constructor(private configService: ConfigService) {}

  ngOnInit(): void {
    this.loadConfiguration();
  }

  async loadConfiguration(): Promise<void> {
    try {
      this.config = await this.configService.getPublicConfiguration();
      this.isLoadingConfig = false;
    } catch (error) {
      console.error('Error loading configuration:', error);
      this.isLoadingConfig = false;
    }
  }
}