import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { COMMON_MODULES } from '../../../../custom-material/custom-material.module';
import { UserNotificationService, UserNotification } from '../../../../shared/services/user-notification.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-header-notifications',
  imports: [COMMON_MODULES],
  templateUrl: './header-notifications.html',
  styleUrl: './header-notifications.scss'
})
export class HeaderNotifications implements OnInit, OnDestroy {
  notifications: UserNotification[] = [];
  isLoading = true;
  unreadCount = 0;

  private subscriptions: Subscription[] = [];

  constructor(
    private notificationService: UserNotificationService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadNotifications();
    this.subscribeToNotifications();
    
    // Start real-time updates via polling
    this.startRealTimeUpdates();
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(sub => sub.unsubscribe());
    
    // Stop real-time updates when component is destroyed
    this.notificationService.stopRealTimeUpdates();
  }

  private subscribeToNotifications(): void {
    // Subscribe to notifications updates
    const notificationsSubscription = this.notificationService.notifications$
      .subscribe(notifications => {
        this.notifications = notifications;
        this.isLoading = false;
      });
    this.subscriptions.push(notificationsSubscription);

    // Subscribe to unread count updates
    const unreadCountSubscription = this.notificationService.unreadCount$
      .subscribe(count => {
        this.unreadCount = count;
      });
    this.subscriptions.push(unreadCountSubscription);
  }

  private loadNotifications(): void {
    this.isLoading = true;
    
    // Load recent notifications (last 10 unread)
    const subscription = this.notificationService.getRecentNotifications()
      .subscribe({
        next: (notifications) => {
          this.notifications = notifications;
          this.unreadCount = notifications.filter(n => !n.isRead).length;
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Error loading notifications:', error);
          this.isLoading = false;
          // Fallback to empty state
          this.notifications = [];
          this.unreadCount = 0;
        }
      });
    
    this.subscriptions.push(subscription);
  }

  markAllAsRead(): void {
    const subscription = this.notificationService.markAllAsRead()
      .subscribe({
        next: (success) => {
          if (success) {
            this.unreadCount = 0;
            this.notifications = this.notifications.map(n => ({ ...n, isRead: true }));
          }
        },
        error: (error) => {
          console.error('Error marking all notifications as read:', error);
        }
      });
    
    this.subscriptions.push(subscription);
  }

  markAsRead(notification: UserNotification): void {
    if (!notification.isRead) {
      const subscription = this.notificationService.markAsRead(notification.id)
        .subscribe({
          next: (success) => {
            if (success) {
              notification.isRead = true;
              this.unreadCount = Math.max(0, this.unreadCount - 1);
            }
          },
          error: (error) => {
            console.error('Error marking notification as read:', error);
          }
        });
      
      this.subscriptions.push(subscription);
    }
  }

  onNotificationClick(notification: UserNotification): void {
    // Mark as read when clicked
    this.markAsRead(notification);

    // Navigate to action URL if available
    if (notification.actionUrl) {
      this.router.navigate([notification.actionUrl]);
    } else if (notification.referenceType && notification.referenceId) {
      // Default navigation based on reference type
      switch (notification.referenceType) {
        case 'application':
          this.router.navigate(['/e-services/my-applications', notification.referenceId]);
          break;
        case 'license':
          this.router.navigate(['/e-services/my-licenses', notification.referenceId]);
          break;
        case 'payment':
          this.router.navigate(['/e-services/payments', notification.referenceId]);
          break;
        default:
          // Navigate to notifications page
          this.router.navigate(['/e-services/notifications']);
      }
    }
  }

  viewAllNotifications(): void {
    this.router.navigate(['/e-services/notifications']);
  }

  getRelativeTime(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMs = now.getTime() - date.getTime();
    const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
    const diffInHours = Math.floor(diffInMinutes / 60);
    const diffInDays = Math.floor(diffInHours / 24);

    if (diffInMinutes < 1) {
      return 'Just now';
    } else if (diffInMinutes < 60) {
      return `${diffInMinutes} minute${diffInMinutes === 1 ? '' : 's'} ago`;
    } else if (diffInHours < 24) {
      return `${diffInHours} hour${diffInHours === 1 ? '' : 's'} ago`;
    } else if (diffInDays < 7) {
      return `${diffInDays} day${diffInDays === 1 ? '' : 's'} ago`;
    } else {
      return date.toLocaleDateString();
    }
  }

  getIconClass(type: string): string {
    switch (type) {
      case 'success': return 'w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0';
      case 'warning': return 'w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center flex-shrink-0';
      case 'info': return 'w-8 h-8 bg-green-600 rounded-full flex items-center justify-center flex-shrink-0';
      case 'error': return 'w-8 h-8 bg-red-600 rounded-full flex items-center justify-center flex-shrink-0';
      default: return 'w-8 h-8 bg-gray-500 rounded-full flex items-center justify-center flex-shrink-0';
    }
  }

  getPriorityClass(priority: string): string {
    switch (priority) {
      case 'urgent': return 'border-l-4 border-red-500';
      case 'high': return 'border-l-4 border-orange-500';
      case 'medium': return 'border-l-4 border-yellow-500';
      case 'low': return 'border-l-4 border-blue-500';
      default: return '';
    }
  }

  getNotificationTextClass(notification: UserNotification): string {
    return notification.isRead ? 'text-gray-600 dark:text-gray-400' : 'text-gray-900 dark:text-gray-100 font-medium';
  }

  /**
   * Start real-time notification updates
   */
  private startRealTimeUpdates(): void {
    // Configure polling with optimized settings for header notifications
    const pollingConfig = {
      interval: 5000, // 5 seconds - respects rate limit of 12/min
      maxRetries: 3,
      backoffMultiplier: 2,
      maxBackoffInterval: 30000, // 30 seconds max backoff
      enabled: true
    };

    this.notificationService.startRealTimeUpdates(pollingConfig);

    // Optional: Subscribe to polling status for debugging
    const pollingStatusSubscription = this.notificationService.getPollingStatus()
      .subscribe(status => {
        if (status.error) {
          console.warn('Notification polling error:', status.error);
        }
      });

    this.subscriptions.push(pollingStatusSubscription);
  }

  /**
   * Manually refresh notifications
   */
  refreshNotifications(): void {
    const refreshSubscription = this.notificationService.refreshNotifications()
      .subscribe({
        next: (response) => {
          if (response?.hasNewNotifications) {
            console.log('Manual refresh found new notifications');
          }
        },
        error: (error) => {
          console.error('Manual refresh failed:', error);
        }
      });

    this.subscriptions.push(refreshSubscription);
  }
}
