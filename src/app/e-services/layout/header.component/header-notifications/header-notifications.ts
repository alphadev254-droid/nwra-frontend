import { Component, OnInit, OnDestroy } from '@angular/core';
import { COMMON_MODULES } from '../../../../custom-material/custom-material.module';
import { CacheStorageService } from '../../../../shared/services/cache-storage.service';
import { Subscription } from 'rxjs';

interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'success' | 'warning' | 'info';
  timestamp: string;
  read: boolean;
}

@Component({
  selector: 'app-header-notifications',
  imports: [COMMON_MODULES],
  templateUrl: './header-notifications.html',
  styleUrl: './header-notifications.scss'
})
export class HeaderNotifications implements OnInit, OnDestroy {
  notifications: Notification[] = [];
  isLoading = true;
  unreadCount = 0;

  private componentId = 'header-notifications';
  private cacheBaseKey = 'user-notifications';
  private cacheSubscriptions: Subscription[] = [];

  constructor(private cacheService: CacheStorageService) {}

  ngOnInit(): void {
    this.setupCacheSubscriptions();
    this.loadNotifications();
  }

  ngOnDestroy(): void {
    this.cacheSubscriptions.forEach(sub => sub.unsubscribe());
  }

  private setupCacheSubscriptions(): void {
    const cacheSubscription = this.cacheService.subscribeToKey<Notification[]>(this.cacheBaseKey, this.componentId)
      .subscribe(event => {
        if (event.action === 'SET' || event.action === 'UPDATE') {
          this.loadFromCache(event.data || []);
        }
      });
    this.cacheSubscriptions.push(cacheSubscription);
  }

  private loadNotifications(): void {
    const cachedData = this.cacheService.get<Notification[]>(this.cacheBaseKey);

    if (cachedData) {
      this.loadFromCache(cachedData);
      return;
    }

    this.isLoading = true;
    // Simulate API call with timeout
    setTimeout(() => {
      const mockNotifications: Notification[] = [
        {
          id: '1',
          title: 'Water License Approved',
          message: 'Your water license application has been approved and is ready for download.',
          type: 'success',
          timestamp: '2 hours ago',
          read: false
        },
        {
          id: '2',
          title: 'Payment Reminder',
          message: 'Your annual water license fee is due in 7 days. Please make payment to avoid service interruption.',
          type: 'warning',
          timestamp: '1 day ago',
          read: false
        },
        {
          id: '3',
          title: 'System Update',
          message: 'New features have been added to the water licensing portal. Check out the latest updates.',
          type: 'info',
          timestamp: '3 days ago',
          read: false
        }
      ];
      
      this.cacheService.set(this.cacheBaseKey, mockNotifications, 15); // Cache for 15 minutes
      this.loadFromCache(mockNotifications);
    }, 1500); // Simulate network delay
  }

  private loadFromCache(data: Notification[]): void {
    this.notifications = data;
    this.unreadCount = data.filter(n => !n.read).length;
    this.isLoading = false;
  }

  markAllAsRead(): void {
    this.notifications = this.notifications.map(n => ({ ...n, read: true }));
    this.unreadCount = 0;
    this.cacheService.set(this.cacheBaseKey, this.notifications, 15);
  }

  getIconClass(type: string): string {
    switch (type) {
      case 'success': return 'w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0';
      case 'warning': return 'w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center flex-shrink-0';
      case 'info': return 'w-8 h-8 bg-green-600 rounded-full flex items-center justify-center flex-shrink-0';
      default: return 'w-8 h-8 bg-gray-500 rounded-full flex items-center justify-center flex-shrink-0';
    }
  }
}
