import {ChangeDetectorRef, Component, EventEmitter, inject, Input, OnInit, Output, ViewChild, OnDestroy} from '@angular/core';
import {SysUserAccount} from '../../../shared/schema/sys-user-account';
import {CustomBreadcrumbComponent} from '../../../shared/components/custom-breadcrumb/custom-breadcrumb.component';
import {SearchDialog} from '../search-dialog/search-dialog';
import {MatDialog} from '@angular/material/dialog';
import {MediaMatcher} from '@angular/cdk/layout';
import {SpinnerService} from '../../../shared/services/spinner.service';
import {AuthService} from '../../../shared/services/auth.service';
import {AuthGuard} from '../../../shared/guards/auth.guard';
import {Router} from '@angular/router';
import {COMMON_MODULES} from '../../../custom-material/custom-material.module';
import {MatMenu, MatMenuItem, MatMenuTrigger} from '@angular/material/menu';
import {MatTab, MatTabGroup} from '@angular/material/tabs';
import {HeaderNotifications} from './header-notifications/header-notifications';
import {NotificationService} from '../../../shared/services/notification.service';
import {DataService} from '../../../shared/services/data.service';
import {AboutDialogComponent} from '../../../shared/components/about-dialog/about-dialog.component';
import {UserNotificationService} from '../../../shared/services/user-notification.service';
import {Subscription} from 'rxjs';

const avatarColors = [
  'bg-red-500 text-white dark:bg-red-600 dark:text-white',        // A
  'bg-blue-500 text-white dark:bg-blue-600 dark:text-white',      // B
  'bg-green-500 text-white dark:bg-green-600 dark:text-white',    // C
  'bg-yellow-500 text-white dark:bg-yellow-600 dark:text-white',  // D
  'bg-purple-500 text-white dark:bg-purple-600 dark:text-white',  // E
  'bg-pink-500 text-white dark:bg-pink-600 dark:text-white',      // F
  'bg-indigo-500 text-white dark:bg-indigo-600 dark:text-white',  // G
  'bg-orange-500 text-white dark:bg-orange-600 dark:text-white',  // H
  'bg-teal-500 text-white dark:bg-teal-600 dark:text-white',      // I
  'bg-cyan-500 text-white dark:bg-cyan-600 dark:text-white',      // J
  'bg-lime-500 text-white dark:bg-lime-600 dark:text-white',      // K
  'bg-emerald-500 text-white dark:bg-emerald-600 dark:text-white', // L
  'bg-rose-500 text-white dark:bg-rose-600 dark:text-white',      // M
  'bg-violet-500 text-white dark:bg-violet-600 dark:text-white',  // N
  'bg-amber-500 text-white dark:bg-amber-600 dark:text-white',    // O
  'bg-fuchsia-500 text-white dark:bg-fuchsia-600 dark:text-white', // P
  'bg-sky-500 text-white dark:bg-sky-600 dark:text-white',        // Q
  'bg-red-600 text-white dark:bg-red-700 dark:text-white',        // R
  'bg-blue-600 text-white dark:bg-blue-700 dark:text-white',      // S
  'bg-green-600 text-white dark:bg-green-700 dark:text-white',    // T
  'bg-purple-600 text-white dark:bg-purple-700 dark:text-white',  // U
  'bg-pink-600 text-white dark:bg-pink-700 dark:text-white',      // V
  'bg-indigo-600 text-white dark:bg-indigo-700 dark:text-white',  // W
  'bg-orange-600 text-white dark:bg-orange-700 dark:text-white',  // X
  'bg-teal-600 text-white dark:bg-teal-700 dark:text-white',      // Y
  'bg-cyan-600 text-white dark:bg-cyan-700 dark:text-white',      // Z
];


@Component({
  selector: 'app-header-component',
  imports: [
    CustomBreadcrumbComponent,
    COMMON_MODULES,
    MatMenu,
    MatMenuTrigger,
    MatTab,
    MatTabGroup,
    HeaderNotifications,
  ],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
  host: {
    class: "top-0 sticky z-10",
  }
})
export class HeaderComponent implements OnInit, OnDestroy {
  @Input() loggedInUser!: SysUserAccount;
  @Output() toggleSidebar = new EventEmitter<void>();
  private dialog = inject(MatDialog);
  isMobileMenuOpen = false;
  @Input() currentPageTitle!: string;
  @Input() isMobile!: boolean;
  @ViewChild(MatMenuTrigger) menuTrigger!: MatMenuTrigger;
  protected userName: string | undefined;
  private email: string | undefined;
  protected userGroup: string | undefined;
  
  // Notification properties
  unreadNotificationCount = 0;
  private notificationSubscription: Subscription | undefined;

  constructor(private changeDetectorRef: ChangeDetectorRef,
              private media: MediaMatcher,
              private dataService: DataService,
              private authService: AuthService,
              private notificationService: NotificationService,
              private userNotificationService: UserNotificationService,
              private router: Router
  ) {
  }

  ngOnInit(): void {
    this.userName = this.loggedInUser?.username;
    this.email = this.loggedInUser?.username;
    this.userGroup = this.loggedInUser?.sysUserGroup?.name;
    
    // Subscribe to notification count updates
    this.subscribeToNotificationCount();
  }

  ngOnDestroy(): void {
    if (this.notificationSubscription) {
      this.notificationSubscription.unsubscribe();
    }
  }

  private subscribeToNotificationCount(): void {
    this.notificationSubscription = this.userNotificationService.unreadCount$
      .subscribe(count => {
        this.unreadNotificationCount = count;
      });
  }

  openSearch(): void {
    const dialogRef = this.dialog.open(SearchDialog, {
      width: '500px',
      maxWidth: '90vw'
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        console.log('Search query:', result);
      }
    });
  }

  toggleMobileMenu(): void {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
  }


  logout(): void {
    // In a real app, you'd clear user session/tokens here
    // this.router.navigate(['/auth/login']);
    this.authService.logout();
  }

  viewProfile(): void {
    this.closeMenu();
    this.router.navigate(['/e-services/account/profile']);
  }

  openSupport(): void {
    this.closeMenu();
    this.router.navigate(['/help']);
  }

  openAccountSettings(): void {
    this.closeMenu();
    this.router.navigate(['/e-services/account/profile']);
  }

  openPrivacyCenter(): void {
    this.closeMenu();
    this.router.navigate(['/privacy']);
  }

  openFeedback(): void {
    this.closeMenu();
    this.router.navigate(['/contact-us']);
  }

  openHistory(): void {
    this.closeMenu();
    // Navigate to my applications page to show user's activity history
    this.router.navigate(['/e-services/my-applications']);
  }

  private closeMenu(): void {
    if (this.menuTrigger) {
      this.menuTrigger.closeMenu();
    }
  }

  getUserInitials(name: string = this.userName): string {
    if (!name) return '';
    const words = name.trim().split(/\s+/);
    if (words.length === 1) {
      return words[0].substring(0, 2).toUpperCase();
    }
    return (words[0][0] + words[words.length - 1][0]).toUpperCase();
  }

  getAvatarColor(initials: string = this.getUserInitials()): string {
    if (!initials) return 'bg-gray-500 text-white dark:bg-gray-600 dark:text-white';
    const firstLetter = initials.charAt(0).toUpperCase();
    const index = firstLetter.charCodeAt(0) - 65; // A=0, B=1, ..., Z=25
    if (index < 0 || index >= 26) return 'bg-gray-500 text-white dark:bg-gray-600 dark:text-white';
    return avatarColors[index];
  }

  showAbout() {
    const dialogRef = this.dialog.open(AboutDialogComponent, {
      width: '600px',
      maxWidth: '90vw',
      data: {
        systemName: this.dataService.config?.systemName || 'Water Resources Management System',
        systemDescription: this.dataService.config?.systemDescription || 'A comprehensive system for managing water resources and licensing in Malawi.'
      }
    });
  }

}
