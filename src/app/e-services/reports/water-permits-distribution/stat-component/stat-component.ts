import {Component, Input, OnInit, OnDestroy} from '@angular/core';
import {COMMON_MODULES} from '../../../../custom-material/custom-material.module';
import {CacheStorageService} from '../../../../shared/services/cache-storage.service';
import {Subscription} from 'rxjs';
import {ApiService} from '../../../../shared/services/api.service';

@Component({
  selector: 'app-stat-component',
  imports: [
    COMMON_MODULES
  ],
  templateUrl: './stat-component.html',
  styleUrl: './stat-component.scss'
})
export class StatComponent implements OnInit, OnDestroy {
  @Input() type!: string;
  value: number = 0;
  @Input() icon!: string;
  @Input() label!: string;
  isLoading: boolean = true;
  private cacheKey: string;
  private cacheSubscription: Subscription;
  private refreshTimer: any;
  private lastFetchTime: number = 0;
  private readonly REFRESH_INTERVAL = 3 * 60 * 60 * 1000; // 3 hours

  constructor(private cacheService: CacheStorageService,
              private apiService: ApiService
  ) {
  }

  ngOnInit() {
    this.cacheKey = `stat-${this.type}-${this.label}`;
    this.setupCacheSubscription();
    this.loadData();
  }

  ngOnDestroy() {
    if (this.cacheSubscription) {
      this.cacheSubscription.unsubscribe();
    }
    if (this.refreshTimer) {
      clearInterval(this.refreshTimer);
    }
  }

  private setupCacheSubscription() {
    this.cacheSubscription = this.cacheService.subscribeToKey<number>(this.cacheKey, 'stat-component').subscribe(event => {
      if (event.action === 'SET' || event.action === 'UPDATE') {
        this.value = event.data!;
      }
    });
  }

  private async loadData() {
    const cachedData = this.cacheService.get<number>(this.cacheKey);
    const now = Date.now();

    if (cachedData) {
      this.value = cachedData;
      this.isLoading = false;
    }

    // Only fetch fresh data if cache is empty or we haven't fetched recently (prevent tab change refetch)
    const shouldFetch = !cachedData || (now - this.lastFetchTime) > this.REFRESH_INTERVAL;

    if (shouldFetch) {
      try {
        const newValue = await this.getValue();
        this.cacheService.set(this.cacheKey, newValue, 200); // Cache for 200 minutes (longer than refresh interval)
        this.lastFetchTime = now;

        if (!cachedData) {
          this.value = newValue;
          this.isLoading = false;
        }

        // Set up auto-refresh timer
        this.setupAutoRefresh();
      } catch (error) {
        console.error('Error loading stat data:', error);
        if (!cachedData) {
          this.isLoading = false;
        }
      }
    } else {
      // Set up auto-refresh timer even if we didn't fetch
      this.setupAutoRefresh();
    }
  }

  private setupAutoRefresh() {
    // Clear existing timer
    if (this.refreshTimer) {
      clearInterval(this.refreshTimer);
    }

    // Set up new timer for 3-hour refresh
    this.refreshTimer = setInterval(async () => {
      try {
        const newValue = await this.getValue();
        this.cacheService.set(this.cacheKey, newValue, 200);
        this.lastFetchTime = Date.now();
        console.log(`Auto-refreshed stat: ${this.type}`);
      } catch (error) {
        console.error('Error during auto-refresh:', error);
      }
    }, this.REFRESH_INTERVAL);
  }

  private async getValue() {
    const allowed_types = [
      "total_approved_licences",
      "total_areas",
      "high_distribution_areas",
      "average_licenses_per_area"
    ]
    if (allowed_types.includes(this.type))

      return await this.apiService.get<number>("/e-reports", {key: this.type});
    return NaN;

  }

}
