import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule, RouterOutlet } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { COMMON_MODULES } from '../../custom-material/custom-material.module';
import { AuthService } from '../../shared/services/auth.service';
import { ConfigService } from '../../shared/services/config.service';
import { SysConfig } from '../../shared/schema/sys-config';

@Component({
  selector: 'app-landing-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    RouterOutlet,
    MatIconModule,
    COMMON_MODULES
  ],
  templateUrl: './landing-layout.component.html',
  styleUrl: './landing-layout.component.scss'
})
export class LandingLayoutComponent implements OnInit {
  mobileMenuOpen = false;
  isLoggedIn = false;
  userName = '';
  config: SysConfig | null = null;
  isLoadingConfig = true;

  constructor(
    private router: Router,
    private authService: AuthService,
    private configService: ConfigService
  ) {}

  ngOnInit() {
    this.checkAuthStatus();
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

  private checkAuthStatus() {
    this.isLoggedIn = this.authService.isLogged();
    if (this.isLoggedIn) {
      const currentUser = this.authService.getCurrentUser();
      this.userName = currentUser?.firstName || currentUser?.username || 'User';
    }
  }

  navigateToLogin(): void {
    this.router.navigate(['/auth/login']);
    this.mobileMenuOpen = false;
  }

  navigateToPortal(): void {
    if (this.isLoggedIn) {
      this.router.navigate(['/e-services']);
    } else {
      this.router.navigate(['/auth/signup']);
    }
    this.mobileMenuOpen = false;
  }

  navigateToDashboard(): void {
    this.router.navigate(['/e-services']);
    this.mobileMenuOpen = false;
  }

  scrollToSection(sectionId: string): void {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
    this.mobileMenuOpen = false;
  }

  toggleMobileMenu(): void {
    this.mobileMenuOpen = !this.mobileMenuOpen;
  }
}