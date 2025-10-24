import { Component, OnInit, OnDestroy, AfterViewInit, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import {COMMON_MODULES} from '../custom-material/custom-material.module';
import { ConfigService } from '../shared/services/config.service';
import { SysConfig } from '../shared/schema/sys-config';

@Component({
  selector: 'app-home',
  standalone: true,
  // imports: [
  //   CommonModule,
  //   MatCardModule,
  //   MatIconModule,
  //   MatButtonModule,
  //   MatChipsModule
  // ],
  templateUrl: './home.html',
  imports: [
    COMMON_MODULES
  ],
  styleUrl: './home.scss'
})
export class Home implements OnInit, AfterViewInit, OnDestroy {
  private observer: IntersectionObserver | null = null;
  config: SysConfig | null = null;
  isLoadingConfig = true;

  constructor(
    private router: Router,
    private elementRef: ElementRef,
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

  ngAfterViewInit(): void {
    this.initScrollAnimations();
    this.startFloatingAnimations();
  }

  ngOnDestroy(): void {
    if (this.observer) {
      this.observer.disconnect();
    }
  }

  navigateToLogin(): void {
    this.router.navigate(['/auth/login']);
  }
  navigateToPortal(): void {
    this.router.navigate(['/e-services']);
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

  private initScrollAnimations(): void {
    // Create intersection observer for scroll-triggered animations
    this.observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-in');
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    });

    // Observe all elements with animation classes
    const animatedElements = this.elementRef.nativeElement.querySelectorAll(
      '.animate-on-scroll, .animate-slide-in-left, .animate-slide-in-right, .animate-scale-in'
    );

    animatedElements.forEach((element: Element) => {
      if (this.observer) {
        this.observer.observe(element);
      }
    });
  }

  private startFloatingAnimations(): void {
    // Add floating animation to logos and icons with staggered delays
    setTimeout(() => {
      const logos = this.elementRef.nativeElement.querySelectorAll('.logo-float');
      logos.forEach((logo: HTMLElement, index: number) => {
        logo.style.animationDelay = `${index * 0.5}s`;
      });
    }, 100);

    // Add bounce animation to icons with staggered delays
    setTimeout(() => {
      const icons = this.elementRef.nativeElement.querySelectorAll('.icon-bounce');
      icons.forEach((icon: HTMLElement, index: number) => {
        icon.style.animationDelay = `${index * 0.3}s`;
      });
    }, 200);
  }

  // Method to trigger ripple effect on button click
  createRipple(event: MouseEvent): void {
    const button = event.currentTarget as HTMLElement;
    const ripple = document.createElement('span');
    const diameter = Math.max(button.clientWidth, button.clientHeight);
    const radius = diameter / 2;

    ripple.style.width = ripple.style.height = `${diameter}px`;
    ripple.style.left = `${event.clientX - button.offsetLeft - radius}px`;
    ripple.style.top = `${event.clientY - button.offsetTop - radius}px`;
    ripple.classList.add('ripple-effect');

    const existingRipple = button.querySelector('.ripple-effect');
    if (existingRipple) {
      existingRipple.remove();
    }

    button.appendChild(ripple);

    setTimeout(() => {
      ripple.remove();
    }, 600);
  }
}
