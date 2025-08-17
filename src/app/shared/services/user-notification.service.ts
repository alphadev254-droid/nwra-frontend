import { Injectable, OnDestroy } from '@angular/core';
import { Observable, BehaviorSubject, from, Subscription } from 'rxjs';
import { catchError, map, filter } from 'rxjs/operators';
import { ApiService } from './api.service';
import { NotificationPollingService } from './notification-polling.service';

export interface UserNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'SUCCESS' | 'WARNING' | 'INFO' | 'ERROR';
  category: 'LICENSE' | 'PAYMENT' | 'SYSTEM' | 'REMINDER' | 'APPROVAL';
  referenceId?: string; // Application ID, License ID, etc.
  referenceType?: string; // 'application', 'license', 'payment', etc.
  isRead: boolean;
  isDeleted: boolean;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  actionUrl?: string; // URL to navigate when notification is clicked
  actionLabel?: string; // Button text like "View Application", "Make Payment"
  expiresAt?: string; // ISO date string for time-sensitive notifications
  createdAt: string;
  updatedAt: string;
}

export interface NotificationCount {
  total: number;
  unread: number;
  byType: {
    success: number;
    warning: number;
    info: number;
    error: number;
  };
  byCategory: {
    license: number;
    payment: number;
    system: number;
    reminder: number;
    approval: number;
  };
}

export interface NotificationFilters {
  isRead?: boolean;
  type?: string[];
  category?: string[];
  priority?: string[];
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  size?: number;
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
}

@Injectable({
  providedIn: 'root'
})
export class UserNotificationService implements OnDestroy {
  private notificationsSubject = new BehaviorSubject<UserNotification[]>([]);
  private unreadCountSubject = new BehaviorSubject<number>(0);
  private allNotificationsSubject = new BehaviorSubject<UserNotification[]>([]);

  public notifications$ = this.notificationsSubject.asObservable();
  public unreadCount$ = this.unreadCountSubject.asObservable();
  public allNotifications$ = this.allNotificationsSubject.asObservable();

  private pollingSubscriptions: Subscription[] = [];
  private isPollingEnabled = false;

  constructor(
    private apiService: ApiService,
    private pollingService: NotificationPollingService
  ) {
    this.initializePollingIntegration();
  }

  ngOnDestroy(): void {
    this.pollingSubscriptions.forEach(sub => sub.unsubscribe());
    this.stopRealTimeUpdates();
  }

  /**
   * Get user notifications with optional filters
   */
  getUserNotifications(filters?: NotificationFilters): Observable<UserNotification[]> {
    const params = new URLSearchParams();
    
    if (filters) {
      if (filters.isRead !== undefined) params.append('isRead', filters.isRead.toString());
      if (filters.type?.length) params.append('type', filters.type.join(','));
      if (filters.category?.length) params.append('category', filters.category.join(','));
      if (filters.priority?.length) params.append('priority', filters.priority.join(','));
      if (filters.dateFrom) params.append('dateFrom', filters.dateFrom);
      if (filters.dateTo) params.append('dateTo', filters.dateTo);
      if (filters.page) params.append('page', filters.page.toString());
      if (filters.size) params.append('size', filters.size.toString());
      if (filters.sortBy) params.append('sortBy', filters.sortBy);
      if (filters.sortDirection) params.append('sortDirection', filters.sortDirection);
    }

    const endpoint = `/notifications/user${params.toString() ? '?' + params.toString() : ''}`;

    return from(this.apiService.api<any>('GET', endpoint)
      .then(response => {
        console.log('🔔 Raw API response:', response);
        
        // Handle paginated response format
        let notifications: UserNotification[] = [];
        if (response) {
          if (Array.isArray(response)) {
            // Direct array response
            notifications = response;
          } else if (response.content && Array.isArray(response.content)) {
            // Paginated response with content array
            notifications = response.content;
          } else {
            console.warn('🔔 Unexpected response format:', response);
          }
        }
        
        console.log('🔔 Processed notifications:', notifications);
        this.notificationsSubject.next(notifications);
        this.updateUnreadCount(notifications);
        return notifications;
      })
      .catch(error => {
        console.error('🔔 Error fetching notifications:', error);
        return [];
      }));
  }

  /**
   * Get notification counts
   */
  getNotificationCounts(): Observable<NotificationCount> {
    return from(this.apiService.api<NotificationCount>('GET', '/notifications/user/counts')
      .then(response => response || this.getDefaultCounts())
      .catch(error => {
        console.error('Error fetching notification counts:', error);
        return this.getDefaultCounts();
      }));
  }

  /**
   * Mark notification as read
   */
  markAsRead(notificationId: string): Observable<boolean> {
    return from(this.apiService.api<boolean>('PUT', `/notifications/${notificationId}/mark-read`)
      .then(response => {
        if (response) {
          this.updateNotificationStatus(notificationId, { isRead: true });
        }
        return response || false;
      })
      .catch(error => {
        console.error('Error marking notification as read:', error);
        return false;
      }));
  }

  /**
   * Mark multiple notifications as read
   */
  markMultipleAsRead(notificationIds: string[]): Observable<boolean> {
    return from(this.apiService.api<boolean>('PUT', '/notifications/mark-read-multiple', { 
      notificationIds 
    })
      .then(response => {
        if (response) {
          notificationIds.forEach(id => {
            this.updateNotificationStatus(id, { isRead: true });
          });
        }
        return response || false;
      })
      .catch(error => {
        console.error('Error marking notifications as read:', error);
        return false;
      }));
  }

  /**
   * Mark all notifications as read
   */
  markAllAsRead(): Observable<boolean> {
    return from(this.apiService.api<boolean>('PUT', '/notifications/user/mark-all-read')
      .then(response => {
        if (response) {
          const currentNotifications = this.notificationsSubject.value;
          const updatedNotifications = currentNotifications.map(n => ({ ...n, isRead: true }));
          this.notificationsSubject.next(updatedNotifications);
          this.unreadCountSubject.next(0);
        }
        return response || false;
      })
      .catch(error => {
        console.error('Error marking all notifications as read:', error);
        return false;
      }));
  }

  /**
   * Delete notification
   */
  deleteNotification(notificationId: string): Observable<boolean> {
    return from(this.apiService.api<boolean>('DELETE', `/notifications/${notificationId}`)
      .then(response => {
        if (response) {
          this.removeNotificationFromList(notificationId);
        }
        return response || false;
      })
      .catch(error => {
        console.error('Error deleting notification:', error);
        return false;
      }));
  }

  /**
   * Delete multiple notifications
   */
  deleteMultipleNotifications(notificationIds: string[]): Observable<boolean> {
    return from(this.apiService.api<boolean>('DELETE', '/notifications/delete-multiple', { 
      notificationIds 
    })
      .then(response => {
        if (response) {
          notificationIds.forEach(id => {
            this.removeNotificationFromList(id);
          });
        }
        return response || false;
      })
      .catch(error => {
        console.error('Error deleting notifications:', error);
        return false;
      }));
  }

  /**
   * Get recent notifications (last 10 unread)
   */
  getRecentNotifications(): Observable<UserNotification[]> {
    return this.getUserNotifications({
      isRead: false,
      size: 10,
      sortBy: 'createdAt',
      sortDirection: 'desc'
    });
  }

  /**
   * Initialize real-time updates via polling
   */
  startRealTimeUpdates(config?: any): void {
    if (this.isPollingEnabled) {
      console.warn('Real-time updates already enabled');
      return;
    }

    console.log('Starting real-time notification updates');
    this.isPollingEnabled = true;
    
    // Start the polling service
    this.pollingService.startPolling(config);
  }

  /**
   * Stop real-time updates
   */
  stopRealTimeUpdates(): void {
    if (!this.isPollingEnabled) return;

    console.log('Stopping real-time notification updates');
    this.isPollingEnabled = false;
    this.pollingService.stopPolling();
  }

  /**
   * Check if real-time updates are active
   */
  isRealTimeActive(): boolean {
    return this.isPollingEnabled;
  }

  /**
   * Get polling status
   */
  getPollingStatus(): Observable<any> {
    return this.pollingService.pollingStatus$;
  }

  /**
   * Get rate limit information
   */
  getRateLimitInfo(): Observable<any> {
    return this.pollingService.rateLimit$;
  }

  /**
   * Force a manual poll for new notifications
   */
  refreshNotifications(): Observable<any> {
    return this.pollingService.forcePoll();
  }

  /**
   * Initialize polling integration
   */
  private initializePollingIntegration(): void {
    // Subscribe to new notifications from polling
    const newNotificationsSubscription = this.pollingService.newNotifications$
      .pipe(
        filter(notifications => notifications.length > 0)
      )
      .subscribe(newNotifications => {
        this.handleNewPolledNotifications(newNotifications);
      });

    // Subscribe to count updates from polling
    const countsSubscription = this.pollingService.counts$
      .subscribe(counts => {
        if (counts.unread !== undefined) {
          this.unreadCountSubject.next(counts.unread);
        }
      });

    this.pollingSubscriptions.push(newNotificationsSubscription, countsSubscription);
  }

  /**
   * Handle new notifications received from polling
   */
  private handleNewPolledNotifications(newNotifications: UserNotification[]): void {
    console.log('Processing new polled notifications:', newNotifications);
    
    // Add new notifications to the current list
    const currentNotifications = this.notificationsSubject.value;
    const updatedNotifications = [...newNotifications, ...currentNotifications];
    
    // Remove duplicates based on ID
    const uniqueNotifications = updatedNotifications.filter((notification, index, self) =>
      index === self.findIndex(n => n.id === notification.id)
    );

    // Limit to a reasonable number for performance (e.g., last 50)
    const limitedNotifications = uniqueNotifications.slice(0, 50);

    console.log('Updated notifications list:', limitedNotifications);
    this.notificationsSubject.next(limitedNotifications);

    // Update all notifications list for comprehensive views
    const currentAllNotifications = this.allNotificationsSubject.value;
    const updatedAllNotifications = [...newNotifications, ...currentAllNotifications];
    const uniqueAllNotifications = updatedAllNotifications.filter((notification, index, self) =>
      index === self.findIndex(n => n.id === notification.id)
    );
    
    this.allNotificationsSubject.next(uniqueAllNotifications);

    // Log new notifications for debugging
    console.log(`Successfully processed ${newNotifications.length} new notifications via polling:`, 
      newNotifications.map(n => ({ id: n.id, title: n.title, type: n.type }))
    );
  }

  /**
   * Create a new notification (for admin/system use)
   */
  createNotification(notification: Partial<UserNotification>): Observable<UserNotification> {
    return from(this.apiService.api<UserNotification>('POST', '/notifications', notification)
      .then(response => {
        if (response) {
          this.addNotificationToList(response);
        }
        return response!;
      })
      .catch(error => {
        console.error('Error creating notification:', error);
        throw error;
      }));
  }

  /**
   * Private helper methods
   */
  private updateNotificationStatus(notificationId: string, updates: Partial<UserNotification>): void {
    const currentNotifications = this.notificationsSubject.value;
    const updatedNotifications = currentNotifications.map(notification =>
      notification.id === notificationId ? { ...notification, ...updates } : notification
    );
    this.notificationsSubject.next(updatedNotifications);
    this.updateUnreadCount(updatedNotifications);
  }

  private removeNotificationFromList(notificationId: string): void {
    const currentNotifications = this.notificationsSubject.value;
    const updatedNotifications = currentNotifications.filter(n => n.id !== notificationId);
    this.notificationsSubject.next(updatedNotifications);
    this.updateUnreadCount(updatedNotifications);
  }

  private addNotificationToList(notification: UserNotification): void {
    const currentNotifications = this.notificationsSubject.value;
    const updatedNotifications = [notification, ...currentNotifications];
    this.notificationsSubject.next(updatedNotifications);
    this.updateUnreadCount(updatedNotifications);
  }

  private updateUnreadCount(notifications: UserNotification[]): void {
    const unreadCount = notifications.filter(n => !n.isRead && !n.isDeleted).length;
    this.unreadCountSubject.next(unreadCount);
  }

  private getDefaultCounts(): NotificationCount {
    return {
      total: 0,
      unread: 0,
      byType: { success: 0, warning: 0, info: 0, error: 0 },
      byCategory: { license: 0, payment: 0, system: 0, reminder: 0, approval: 0 }
    };
  }
}