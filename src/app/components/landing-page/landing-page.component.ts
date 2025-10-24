import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { ConfigService } from '../../shared/services/config.service';
import { SysConfig } from '../../shared/schema/sys-config';

@Component({
  selector: 'app-landing-page',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatChipsModule
  ],
  templateUrl: './landing-page.component.html',
  styleUrl: './landing-page.component.scss'
})
export class LandingPageComponent implements OnInit {
  config: SysConfig | null = null;
  isLoadingConfig = true;

  constructor(
    private router: Router,
    private configService: ConfigService
  ) {}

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

  navigateToLogin(): void {
    this.router.navigate(['/dashboard']);
  }

  navigateToSignup(): void {
    this.router.navigate(['/auth/signup']);
  }

  scrollToSection(sectionId: string): void {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  }
}
