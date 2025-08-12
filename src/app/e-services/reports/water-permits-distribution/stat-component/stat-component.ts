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

    if (cachedData) {
      this.value = cachedData;
      this.isLoading = false;
    }

    // Always fetch fresh data in background
    try {
      const newValue = await this.getValue();
      this.cacheService.set(this.cacheKey, newValue, 5);

      if (!cachedData) {
        this.value = newValue;
        this.isLoading = false;
      }
    } catch (error) {
      console.error('Error loading stat data:', error);
      if (!cachedData) {
        this.isLoading = false;
      }
    }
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
