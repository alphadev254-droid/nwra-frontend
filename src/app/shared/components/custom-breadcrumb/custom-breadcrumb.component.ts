import { Component, OnInit } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { Router, NavigationEnd, ActivatedRoute } from '@angular/router';
import { filter, map } from 'rxjs/operators';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

interface BreadcrumbItem {
  label: string;
  url: string;
  icon?: string;
}

@Component({
  selector: 'app-custom-breadcrumb',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule],
  template: `
    <div class="breadcrumb-container  !px-3 py-1">
      <button mat-icon-button
              class="back-button !hidden md:!block"
              [disabled]="!canGoBack"
              (click)="goBack()"
              title="Go back">
        <mat-icon>arrow_back</mat-icon>
      </button>

      <ol class="breadcrumb-list">
      <li class="breadcrumb-item" *ngFor="let item of breadcrumbs; let isLast = last">
        <a *ngIf="!isLast; else lastItem" class="breadcrumb-link" [href]="item.url">
         <span class="flex gap-2 items-center">
            <svg *ngIf="item.icon === 'home'" class="breadcrumb-icon -mt-[1px]" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
            <polyline points="9 22 9 12 15 12 15 22"></polyline>
          </svg>
          <svg *ngIf="item.icon === 'app'" class="breadcrumb-icon -mt-[1px]" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect width="7" height="7" x="14" y="3" rx="1"></rect>
            <path d="M10 21V8a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-5a1 1 0 0 0-1-1H3"></path>
          </svg>
           <span>{{ item.label }}</span>
         </span>
        </a>

        <ng-template #lastItem>
          <span class="breadcrumb-current">{{ item.label }}</span>
        </ng-template>

        <svg *ngIf="!isLast" class="breadcrumb-separator" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="m9 18 6-6-6-6"></path>
        </svg>
      </li>
      </ol>
    </div>
  `,
  styleUrls: ['./custom-breadcrumb.component.css']
})
export class CustomBreadcrumbComponent implements OnInit {
  breadcrumbs: BreadcrumbItem[] = [];
  canGoBack: boolean = false;
  private navigationHistory: string[] = [];

  constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private location: Location
  ) {}

  ngOnInit() {
    this.router.events
      .pipe(
        filter(event => event instanceof NavigationEnd),
        map(() => this.createBreadcrumbs(this.activatedRoute.root))
      )
      .subscribe(breadcrumbs => {
        this.breadcrumbs = breadcrumbs;
        this.updateCanGoBack();
      });

    // Track navigation history
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        this.navigationHistory.push(event.url);
        this.updateCanGoBack();
      });

    // Initial load
    this.breadcrumbs = this.createBreadcrumbs(this.activatedRoute.root);
    this.updateCanGoBack();
  }

  goBack(): void {
    if (this.canGoBack) {
      this.location.back();
    }
  }

  private updateCanGoBack(): void {
    // Check if we can go back based on browser history
    // In Angular, we can't directly check browser history length
    // But we can track navigation and assume we can go back if:
    // 1. We have more than one item in our navigation history, OR
    // 2. We're not on the home page
    const currentUrl = this.router.url;
    this.canGoBack = this.navigationHistory.length > 1 || (currentUrl !== '/' && currentUrl !== '/home');
  }

  private createBreadcrumbs(route: ActivatedRoute): BreadcrumbItem[] {
    const breadcrumbs: BreadcrumbItem[] = [];



    // Get the URL segments from the current route
    let url = '';
    let currentRoute = route;

    while (currentRoute.children.length > 0) {
      currentRoute = currentRoute.children[0];

      const routeURL = currentRoute.snapshot.url.map(segment => segment.path).join('/');
      if (routeURL) {
        url += `/${routeURL}`;

        // Check if route has breadcrumb data
        const routeData = currentRoute.snapshot.data;

        if (routeData['breadcrumb'] && Array.isArray(routeData['breadcrumb'])) {
          // Handle array of breadcrumb objects from route data
          const breadcrumbArray = routeData['breadcrumb'] as any[];
          for (const breadcrumbItem of breadcrumbArray) {
            if (breadcrumbItem.label && breadcrumbItem.label !== 'Home') {
              // Check if this breadcrumb already exists to avoid duplicates
              const exists = breadcrumbs.some(b => b.label === breadcrumbItem.label);
              if (!exists) {
                breadcrumbs.push({
                  label: breadcrumbItem.label,
                  url: breadcrumbItem.url || url,
                  icon: this.getIconForRoute(breadcrumbItem.label.toLowerCase().replace(/\s+/g, '-'))
                });
              }
            }
          }
        } else {
          // Use formatted route URL as label
          const label = routeData['breadcrumb'] || this.formatLabel(routeURL);
          const icon = routeData['breadcrumbIcon'] || this.getIconForRoute(routeURL);

          // Check if this breadcrumb already exists to avoid duplicates
          const exists = breadcrumbs.some(b => b.label === label);
          if (!exists) {
            breadcrumbs.push({
              label,
              url,
              icon
            });
          }
        }
      }
    }

    return breadcrumbs;
  }

  private buildBreadcrumbs(route: ActivatedRoute, url: string = '', breadcrumbs: BreadcrumbItem[] = []): BreadcrumbItem[] {
    // Add home as first item if not already added
    if (breadcrumbs.length === 0) {
      breadcrumbs.push({
        label: 'Home',
        url: '/',
        icon: 'home'
      });
    }

    // Get current route info
    const children: ActivatedRoute[] = route.children;

    if (children.length === 0) {
      return breadcrumbs;
    }

    for (const child of children) {
      const routeURL: string = child.snapshot.url.map(segment => segment.path).join('/');
      if (routeURL !== '') {
        url += `/${routeURL}`;

        // Get breadcrumb label from route data
        const label = child.snapshot.data['breadcrumb'] || this.formatLabel(routeURL);
        const icon = child.snapshot.data['breadcrumbIcon'] || this.getIconForRoute(routeURL);

        breadcrumbs.push({
          label,
          url,
          icon
        });
      }

      // Continue building breadcrumbs recursively
      this.buildBreadcrumbs(child, url, breadcrumbs);
    }

    return breadcrumbs;
  }

  private formatLabel(routeURL: string): string {
    // Convert route segments to readable labels
    const labelMap: { [key: string]: string } = {
      'my-applications': 'My Applications',
      'all-applications': 'All Applications',
      'admin': 'Admin',
      'dashboard': 'Dashboard',
      'surface-water-permit': 'Surface Water Permit',
      'application': 'Application',
      'workflow': 'Workflow',
      'licensing-officer': 'Licensing Officer',
      'accountant': 'Accountant',
      'approvals': 'Approvals',
      'new-approvals': 'New Approvals',
      'users': 'Users',
      'system': 'System',
      'account': 'Account',
      'home': 'Home'
    };

    return labelMap[routeURL] || routeURL.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  }

  private getIconForRoute(routeURL: string): string {
    const iconMap: { [key: string]: string } = {
      'admin': 'app',
      'my-applications': 'app',
      'all-applications': 'app'
    };

    return iconMap[routeURL] || '';
  }
}
