import { Injectable, OnDestroy } from '@angular/core';
import { BehaviorSubject, Observable, timer, EMPTY, of, from } from 'rxjs';
import { switchMap, catchError, takeWhile, tap, filter } from 'rxjs/operators';
import { ApiService } from './api.service';
import { AuthService } from './auth.service';

export interface NotificationPollResponse {
  newNotifications: any[];
  counts: {
    total: number;
    unread: number;
    type_success?: number;
    type_warning?: number;
    type_info?: number;
    type_error?: number;
    category_license?: number;
    category_payment?: number;
    category_system?: number;
    category_reminder?: number;
    category_approval?: number;
  };
  latestTimestamp: string;
  hasNewNotifications: boolean;
  pollTime: string;
}

export interface PollingConfig {
  interval: number; // milliseconds
  maxRetries: number;
  backoffMultiplier: number;
  maxBackoffInterval: number;
  enabled: boolean;
}

export interface RateLimitInfo {
  remaining: number;
  resetTime: number;
  isLimited: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationPollingService implements OnDestroy {
  private readonly DEFAULT_CONFIG: PollingConfig = {
    interval: 5000, // 5 seconds (respects your 12/min rate limit)
    maxRetries: 3,
    backoffMultiplier: 2,
    maxBackoffInterval: 30000, // 30 seconds max
    enabled: true
  };

  private config: PollingConfig = { ...this.DEFAULT_CONFIG };
  private isPolling = false;
  private lastPolledTimestamp: string | null = null;
  private retryCount = 0;
  private currentInterval = this.config.interval;
  private pollingSubscription: any = null;

  // Subjects for reactive data
  private newNotificationsSubject = new BehaviorSubject<any[]>([]);
  private countsSubject = new BehaviorSubject<any>({
    total: 0,
    unread: 0
  });
  private rateLimitSubject = new BehaviorSubject<RateLimitInfo>({
    remaining: 12,
    resetTime: 0,
    isLimited: false
  });
  private pollingStatusSubject = new BehaviorSubject<{
    isActive: boolean;
    lastPoll: string | null;
    nextPoll: string | null;
    error: string | null;
  }>({
    isActive: false,
    lastPoll: null,
    nextPoll: null,
    error: null
  });

  // Public observables
  public newNotifications$ = this.newNotificationsSubject.asObservable();
  public counts$ = this.countsSubject.asObservable();
  public rateLimit$ = this.rateLimitSubject.asObservable();
  public pollingStatus$ = this.pollingStatusSubject.asObservable();

  constructor(
    private apiService: ApiService,
    private authService: AuthService
  ) {
    // Auto-start polling when user is authenticated
    this.authService.isLogged() && this.startPolling();
  }

  ngOnDestroy(): void {
    this.stopPolling();
  }

  /**
   * Start the polling process
   */
  startPolling(customConfig?: Partial<PollingConfig>): void {
    if (this.isPolling) {
      console.warn('Polling is already active');
      return;
    }

    if (!this.authService.isLogged()) {
      console.warn('Cannot start polling: User not authenticated');
      return;
    }

    // Merge custom config with defaults
    this.config = { ...this.DEFAULT_CONFIG, ...customConfig };
    this.currentInterval = this.config.interval;
    this.retryCount = 0;
    this.isPolling = true;

    console.log('Starting notification polling', { 
      interval: this.config.interval,
      enabled: this.config.enabled
    });

    this.updatePollingStatus({
      isActive: true,
      lastPoll: null,
      nextPoll: new Date(Date.now() + this.currentInterval).toISOString(),
      error: null
    });

    this.initializePolling();
  }

  /**
   * Stop the polling process
   */
  stopPolling(): void {
    if (!this.isPolling) return;

    console.log('Stopping notification polling');
    this.isPolling = false;
    
    if (this.pollingSubscription) {
      this.pollingSubscription.unsubscribe();
      this.pollingSubscription = null;
    }

    this.updatePollingStatus({
      isActive: false,
      lastPoll: this.pollingStatusSubject.value.lastPoll,
      nextPoll: null,
      error: null
    });
  }

  /**
   * Pause polling temporarily
   */
  pausePolling(): void {
    this.config.enabled = false;
    console.log('Polling paused');
  }

  /**
   * Resume polling
   */
  resumePolling(): void {
    this.config.enabled = true;
    console.log('Polling resumed');
  }

  /**
   * Update polling configuration
   */
  updateConfig(newConfig: Partial<PollingConfig>): void {
    const wasPolling = this.isPolling;
    
    if (wasPolling) {
      this.stopPolling();
    }

    this.config = { ...this.config, ...newConfig };

    if (wasPolling && newConfig.enabled !== false) {
      this.startPolling();
    }
  }

  /**
   * Get current polling configuration
   */
  getConfig(): PollingConfig {
    return { ...this.config };
  }

  /**
   * Force a single poll (respects rate limiting)
   */
  forcePoll(): Observable<NotificationPollResponse | null> {
    if (!this.authService.isLogged()) {
      return of(null);
    }

    return this.performPoll().pipe(
      catchError(error => {
        console.error('Force poll failed:', error);
        return of(null);
      })
    );
  }

  /**
   * Get the last poll timestamp
   */
  getLastPolledTimestamp(): string | null {
    return this.lastPolledTimestamp;
  }

  /**
   * Initialize the polling loop
   */
  private initializePolling(): void {
    this.pollingSubscription = timer(0, this.currentInterval)
      .pipe(
        takeWhile(() => this.isPolling),
        filter(() => this.config.enabled && this.authService.isLogged()),
        switchMap(() => this.performPoll()),
        catchError(error => this.handlePollingError(error))
      )
      .subscribe({
        next: (response) => this.handlePollingSuccess(response),
        error: (error) => this.handlePollingError(error),
        complete: () => console.log('Polling completed')
      });
  }

  /**
   * Perform a single poll request
   */
  private performPoll(): Observable<NotificationPollResponse> {
    const params = new URLSearchParams();
    if (this.lastPolledTimestamp) {
      params.append('lastPolled', this.lastPolledTimestamp);
    }

    const endpoint = `/notifications/poll${params.toString() ? '?' + params.toString() : ''}`;

    return from(this.apiService.api<NotificationPollResponse>('GET', endpoint))
      .pipe(
        tap(response => {
          this.updatePollingStatus({
            isActive: true,
            lastPoll: new Date().toISOString(),
            nextPoll: new Date(Date.now() + this.currentInterval).toISOString(),
            error: null
          });
        }),
        catchError(error => {
          // Handle rate limiting (429 status)
          if (error.status === 429) {
            this.handleRateLimit(error);
            return EMPTY;
          }
          throw error;
        })
      );
  }

  /**
   * Handle successful poll response
   */
  private handlePollingSuccess(response: NotificationPollResponse | null): void {
    if (!response) {
      console.log('Polling response was null or undefined');
      return;
    }

    console.log('Polling success - full response:', response);

    // Reset retry count on success
    this.retryCount = 0;
    this.currentInterval = this.config.interval;

    // Update timestamps
    if (response.latestTimestamp) {
      this.lastPolledTimestamp = response.latestTimestamp;
    }

    // Update rate limit info from headers (if available)
    this.updateRateLimitFromResponse(response);

    // Emit new notifications if any
    if (response.hasNewNotifications && response.newNotifications.length > 0) {
      console.log('Emitting new notifications to subscribers:', response.newNotifications);
      this.newNotificationsSubject.next(response.newNotifications);
    } else {
      console.log('No new notifications in polling response');
    }

    // Always update counts (even if no new notifications)
    console.log('Updating counts:', response.counts);
    this.countsSubject.next(response.counts);

    // Log polling activity
    console.log('Polling completed:', {
      hasNew: response.hasNewNotifications,
      newCount: response.newNotifications.length,
      unreadCount: response.counts.unread,
      totalCount: response.counts.total,
      timestamp: response.latestTimestamp
    });
  }

  /**
   * Handle polling errors with exponential backoff
   */
  private handlePollingError(error: any): Observable<NotificationPollResponse | null> {
    this.retryCount++;
    console.error(`Polling error (attempt ${this.retryCount}):`, error);

    // Update status with error
    this.updatePollingStatus({
      isActive: this.isPolling,
      lastPoll: this.pollingStatusSubject.value.lastPoll,
      nextPoll: null,
      error: error.message || 'Polling failed'
    });

    // If we've exceeded max retries, pause polling
    if (this.retryCount >= this.config.maxRetries) {
      console.warn('Max retries exceeded, pausing polling');
      this.pausePolling();
      
      // Auto-resume after a longer delay
      setTimeout(() => {
        if (this.isPolling) {
          this.retryCount = 0;
          this.resumePolling();
        }
      }, this.config.maxBackoffInterval);
      
      return EMPTY;
    }

    // Exponential backoff
    this.currentInterval = Math.min(
      this.config.interval * Math.pow(this.config.backoffMultiplier, this.retryCount),
      this.config.maxBackoffInterval
    );

    console.log(`Retrying in ${this.currentInterval}ms`);
    return EMPTY;
  }

  /**
   * Handle rate limiting
   */
  private handleRateLimit(error: any): void {
    console.warn('Rate limited, adjusting polling interval');
    
    // Extract rate limit info from headers if available
    const remaining = parseInt(error.headers?.get('X-RateLimit-Remaining') || '0');
    const resetTime = parseInt(error.headers?.get('X-RateLimit-Reset') || '60');

    this.rateLimitSubject.next({
      remaining,
      resetTime: Date.now() + (resetTime * 1000),
      isLimited: true
    });

    // Temporarily increase interval to respect rate limits
    this.currentInterval = Math.max(this.config.interval * 2, 10000); // At least 10 seconds
    
    this.updatePollingStatus({
      isActive: true,
      lastPoll: this.pollingStatusSubject.value.lastPoll,
      nextPoll: new Date(Date.now() + this.currentInterval).toISOString(),
      error: 'Rate limited - reduced polling frequency'
    });

    // Reset interval after rate limit period
    setTimeout(() => {
      this.currentInterval = this.config.interval;
      this.rateLimitSubject.next({
        remaining: 12,
        resetTime: 0,
        isLimited: false
      });
    }, resetTime * 1000);
  }

  /**
   * Update rate limit info from successful responses
   */
  private updateRateLimitFromResponse(response: any): void {
    // This would be populated from response headers in a real scenario
    // For now, we'll assume successful responses mean we're not rate limited
    const currentRateLimit = this.rateLimitSubject.value;
    if (currentRateLimit.isLimited) {
      this.rateLimitSubject.next({
        remaining: Math.max(currentRateLimit.remaining - 1, 0),
        resetTime: currentRateLimit.resetTime,
        isLimited: false
      });
    }
  }

  /**
   * Update polling status
   */
  private updatePollingStatus(status: Partial<typeof this.pollingStatusSubject.value>): void {
    const currentStatus = this.pollingStatusSubject.value;
    this.pollingStatusSubject.next({
      ...currentStatus,
      ...status
    });
  }
}

