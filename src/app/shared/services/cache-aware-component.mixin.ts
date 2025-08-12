import { OnDestroy, Injectable } from '@angular/core';
import { Subscription } from 'rxjs';
import { CacheStorageService, CacheEvent } from './cache-storage.service';

export interface CacheAwareComponent {
  cacheService: CacheStorageService;
  componentId: string;
  cacheSubscriptions: Subscription[];
}

@Injectable()
export abstract class CacheAwareComponentBase implements OnDestroy {
  protected cacheSubscriptions: Subscription[] = [];
  protected abstract componentId: string;

  constructor(protected cacheService: CacheStorageService) {}

  protected subscribeToCache<T>(
    keys: string | string[],
    callback: (event: CacheEvent<T>) => void
  ): void {
    const subscription = Array.isArray(keys)
      ? this.cacheService.subscribeToKeys<T>(keys, this.componentId)
      : this.cacheService.subscribeToKey<T>(keys, this.componentId);

    this.cacheSubscriptions.push(
      subscription.subscribe(callback)
    );
  }

  protected getCachedData<T>(key: string): T | null {
    return this.cacheService.get<T>(key);
  }

  protected setCachedData<T>(key: string, data: T, expiryInMinutes?: number): void {
    this.cacheService.set(key, data, expiryInMinutes);
  }

  protected removeCachedData(key: string): void {
    this.cacheService.delete(key);
  }

  protected getCachedPaginatedData<T>(
    baseKey: string,
    pageIndex: number,
    pageSize: number
  ): { data: T[] | null; meta: any | null } {
    return this.cacheService.getWithPagination<T>(baseKey, pageIndex, pageSize);
  }

  protected setCachedPaginatedData<T>(
    baseKey: string,
    data: T[],
    pageIndex: number,
    pageSize: number,
    totalCount: number,
    expiryInMinutes?: number
  ): void {
    this.cacheService.setWithPagination(
      baseKey,
      data,
      pageIndex,
      pageSize,
      totalCount,
      expiryInMinutes
    );
  }

  protected updateItemInCache<T extends { id: any }>(
    baseKey: string,
    updatedItem: T,
    pageIndex?: number,
    pageSize?: number
  ): void {
    this.cacheService.updateItemInList(baseKey, updatedItem, pageIndex, pageSize);
  }

  protected removeItemFromCache<T extends { id: any }>(
    baseKey: string,
    itemId: any,
    pageIndex?: number,
    pageSize?: number
  ): void {
    this.cacheService.removeItemFromList(baseKey, itemId, pageIndex, pageSize);
  }

  protected invalidateCachePattern(pattern: string): void {
    this.cacheService.invalidatePattern(pattern);
  }

  ngOnDestroy(): void {
    this.cacheSubscriptions.forEach(sub => sub.unsubscribe());
    this.cacheService.unsubscribeComponent(this.componentId);
  }
}

type Constructor<T = {}> = new (...args: any[]) => T;
type CacheAwareType = Constructor<{
  ngOnDestroy?(): void;
}>;

export function CacheAware<T extends CacheAwareType>(Base: T) {
  return class extends Base implements OnDestroy {
    protected cacheSubscriptions: Subscription[] = [];
    protected componentId!: string;
    protected cacheService!: CacheStorageService;

    protected subscribeToCache<D>(
      keys: string | string[],
      callback: (event: CacheEvent<D>) => void
    ): void {
      const subscription = Array.isArray(keys)
        ? this.cacheService.subscribeToKeys<D>(keys, this.componentId)
        : this.cacheService.subscribeToKey<D>(keys, this.componentId);

      this.cacheSubscriptions.push(
        subscription.subscribe(callback)
      );
    }

    protected getCachedData<D>(key: string): D | null {
      return this.cacheService.get<D>(key);
    }

    protected setCachedData<D>(key: string, data: D, expiryInMinutes?: number): void {
      this.cacheService.set(key, data, expiryInMinutes);
    }

    protected removeCachedData(key: string): void {
      this.cacheService.delete(key);
    }

    protected getCachedPaginatedData<D>(
      baseKey: string,
      pageIndex: number,
      pageSize: number
    ): { data: D[] | null; meta: any | null } {
      return this.cacheService.getWithPagination<D>(baseKey, pageIndex, pageSize);
    }

    protected setCachedPaginatedData<D>(
      baseKey: string,
      data: D[],
      pageIndex: number,
      pageSize: number,
      totalCount: number,
      expiryInMinutes?: number
    ): void {
      this.cacheService.setWithPagination(
        baseKey,
        data,
        pageIndex,
        pageSize,
        totalCount,
        expiryInMinutes
      );
    }

    protected updateItemInCache<D extends { id: any }>(
      baseKey: string,
      updatedItem: D,
      pageIndex?: number,
      pageSize?: number
    ): void {
      this.cacheService.updateItemInList(baseKey, updatedItem, pageIndex, pageSize);
    }

    protected removeItemFromCache<D extends { id: any }>(
      baseKey: string,
      itemId: any,
      pageIndex?: number,
      pageSize?: number
    ): void {
      this.cacheService.removeItemFromList(baseKey, itemId, pageIndex, pageSize);
    }

    protected invalidateCachePattern(pattern: string): void {
      this.cacheService.invalidatePattern(pattern);
    }

    override ngOnDestroy(): void {
      if (super.ngOnDestroy) {
        super.ngOnDestroy();
      }
      this.cacheSubscriptions.forEach(sub => sub.unsubscribe());
      this.cacheService.unsubscribeComponent(this.componentId);
    }
  };
}

// Helper utility class for easier integration
export class CacheUtility {
  constructor(private cacheService: CacheStorageService) {}

  createCacheManager(componentId: string) {
    const manager = {
      subscriptions: [] as Subscription[],

      subscribeToCache: <T>(
        keys: string | string[],
        callback: (event: CacheEvent<T>) => void
      ): void => {
        const subscription = Array.isArray(keys)
          ? this.cacheService.subscribeToKeys<T>(keys, componentId)
          : this.cacheService.subscribeToKey<T>(keys, componentId);

        manager.subscriptions.push(subscription.subscribe(callback));
      },

      getCachedData: <T>(key: string): T | null => {
        return this.cacheService.get<T>(key);
      },

      setCachedData: <T>(key: string, data: T, expiryInMinutes?: number): void => {
        this.cacheService.set(key, data, expiryInMinutes);
      },

      removeCachedData: (key: string): void => {
        this.cacheService.delete(key);
      },

      getCachedPaginatedData: <T>(
        baseKey: string,
        pageIndex: number,
        pageSize: number
      ): { data: T[] | null; meta: any | null } => {
        return this.cacheService.getWithPagination<T>(baseKey, pageIndex, pageSize);
      },

      setCachedPaginatedData: <T>(
        baseKey: string,
        data: T[],
        pageIndex: number,
        pageSize: number,
        totalCount: number,
        expiryInMinutes?: number
      ): void => {
        this.cacheService.setWithPagination(
          baseKey,
          data,
          pageIndex,
          pageSize,
          totalCount,
          expiryInMinutes
        );
      },

      updateItemInCache: <T extends { id: any }>(
        baseKey: string,
        updatedItem: T,
        pageIndex?: number,
        pageSize?: number
      ): void => {
        this.cacheService.updateItemInList(baseKey, updatedItem, pageIndex, pageSize);
      },

      removeItemFromCache: <T extends { id: any }>(
        baseKey: string,
        itemId: any,
        pageIndex?: number,
        pageSize?: number
      ): void => {
        this.cacheService.removeItemFromList(baseKey, itemId, pageIndex, pageSize);
      },

      invalidateCachePattern: (pattern: string): void => {
        this.cacheService.invalidatePattern(pattern);
      },

      destroy: (): void => {
        manager.subscriptions.forEach(sub => sub.unsubscribe());
        this.cacheService.unsubscribeComponent(componentId);
      }
    };
    
    return manager;
  }
}
