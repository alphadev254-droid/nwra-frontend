import {Component, OnInit, HostListener, inject, ChangeDetectorRef} from '@angular/core';
import {CommonModule} from '@angular/common';
import {Router, RouterModule, NavigationEnd} from '@angular/router';
import {MatDialog} from '@angular/material/dialog';
import {filter} from 'rxjs/operators';
import {Sidebar} from './sidebar/sidebar';
import {SearchDialog} from './search-dialog/search-dialog';
import {CustomBreadcrumbComponent} from '../../shared/components/custom-breadcrumb/custom-breadcrumb.component';
import {SysUserAccount} from '../../shared/schema/sys-user-account';
import {AuthGuard} from '../../shared/guards/auth.guard';
import {MediaMatcher} from '@angular/cdk/layout';
import {SpinnerService} from '../../shared/services/spinner.service';
import {AuthService} from '../../shared/services/auth.service';
import {HeaderComponent} from './header.component/header.component';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, Sidebar, HeaderComponent],
  templateUrl: './layout.html',
  styleUrl: './layout.css'
})
export class Layout implements OnInit {
  currentPageTitle = 'Dashboard';
  isSidebarOpen = false;
  isMobile = false;


  private readonly _mobileQueryListener: () => void;
  mobileQuery: MediaQueryList;
  showSpinner: boolean = false;

  private pageTitles: { [key: string]: string } = {
    'dashboard': 'Dashboard',
    'applications': 'Applications',
    'licenses': 'Licenses',
    'users': 'User Management'
  };


  loggedInUser: SysUserAccount;

  constructor(private changeDetectorRef: ChangeDetectorRef,
              private media: MediaMatcher,
              public spinnerService: SpinnerService,
              private authService: AuthService,
              private authGuard: AuthGuard,
              private router: Router
  ) {

    this.mobileQuery = this.media.matchMedia('(max-width: 1000px)');
    this._mobileQueryListener = () => changeDetectorRef.detectChanges();
    // tslint:disable-next-line: deprecation
    this.mobileQuery.addListener(this._mobileQueryListener);
  }


  ngOnInit(): void {

    // Update page title based on current route
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        this.updatePageTitle(event.url);
        // Close sidebar on mobile when navigating
        if (this.isMobile) {
          this.isSidebarOpen = false;
        }
      });
    this.loggedInUser = this.authService.getCurrentUser();

    // Set initial title and check screen size
    this.updatePageTitle(this.router.url);
    this.checkScreenSize();
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: any): void {
    this.checkScreenSize();
  }

  private checkScreenSize(): void {
    this.isMobile = window.innerWidth < 768; // md breakpoint
    if (this.isMobile) {
      this.isSidebarOpen = false; // Close sidebar on mobile by default
    }
  }

  private updatePageTitle(url: string): void {
    const segments = url.split('/');
    const lastSegment = segments[segments.length - 1];
    this.currentPageTitle = this.pageTitles[lastSegment] || 'Dashboard';
  }

  toggleSidebar(): void {
    console.log("")
    this.isSidebarOpen = !this.isSidebarOpen;
  }

  closeSidebar(): void {
    this.isSidebarOpen = false;
  }


}
