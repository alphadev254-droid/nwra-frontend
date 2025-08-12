import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface CacheItem<T = any> {
  key: string;
  data: T;
  timestamp: number;
  expiry?: number;
}

export interface CacheEvent<T = any> {
  key: string;
  action: 'SET' | 'UPDATE' | 'DELETE' | 'CLEAR';
  data?: T;
  timestamp: number;
}

@Injectable({
  providedIn: 'root'
})
export class CacheStorageService {
  private cache = new Map<string, CacheItem>();
  private eventSubject = new BehaviorSubject<CacheEvent | null>(null);
  private componentSubscriptions = new Map<string, Set<string>>();

  constructor() {}

  set<T>(key: string, data: T, expiryInMinutes?: number): void {
    const timestamp = Date.now();
    const expiry = expiryInMinutes ? timestamp + (expiryInMinutes * 60 * 1000) : undefined;
    
    const cacheItem: CacheItem<T> = {
      key,
      data,
      timestamp,
      expiry
    };

    const action = this.cache.has(key) ? 'UPDATE' : 'SET';
    this.cache.set(key, cacheItem);
    
    this.emitEvent({
      key,
      action,
      data,
      timestamp
    });
  }

  get<T>(key: string): T | null {
    const item = this.cache.get(key);
    
    if (!item) {
      return null;
    }

    if (item.expiry && Date.now() > item.expiry) {
      this.delete(key);
      return null;
    }

    return item.data as T;
  }

  has(key: string): boolean {
    const item = this.cache.get(key);
    
    if (!item) {
      return false;
    }

    if (item.expiry && Date.now() > item.expiry) {
      this.delete(key);
      return false;
    }

    return true;
  }

  delete(key: string): boolean {
    const existed = this.cache.has(key);
    this.cache.delete(key);
    
    if (existed) {
      this.emitEvent({
        key,
        action: 'DELETE',
        timestamp: Date.now()
      });
    }
    
    return existed;
  }

  clear(): void {
    this.cache.clear();
    this.emitEvent({
      key: '*',
      action: 'CLEAR',
      timestamp: Date.now()
    });
  }

  keys(): string[] {
    return Array.from(this.cache.keys());
  }

  size(): number {
    return this.cache.size;
  }

  getCacheInfo(): { key: string; size: number; timestamp: number; expiry?: number }[] {
    return Array.from(this.cache.entries()).map(([key, item]) => ({
      key,
      size: JSON.stringify(item.data).length,
      timestamp: item.timestamp,
      expiry: item.expiry
    }));
  }

  subscribeToKey<T>(key: string, componentId?: string): Observable<CacheEvent<T>> {
    if (componentId) {
      if (!this.componentSubscriptions.has(componentId)) {
        this.componentSubscriptions.set(componentId, new Set());
      }
      this.componentSubscriptions.get(componentId)?.add(key);
    }

    return new Observable<CacheEvent<T>>(observer => {
      const subscription = this.eventSubject.subscribe(event => {
        if (event && (event.key === key || event.key === '*')) {
          observer.next(event as CacheEvent<T>);
        }
      });

      return () => {
        subscription.unsubscribe();
        if (componentId) {
          this.componentSubscriptions.get(componentId)?.delete(key);
          if (this.componentSubscriptions.get(componentId)?.size === 0) {
            this.componentSubscriptions.delete(componentId);
          }
        }
      };
    });
  }

  subscribeToKeys<T>(keys: string[], componentId?: string): Observable<CacheEvent<T>> {
    if (componentId) {
      if (!this.componentSubscriptions.has(componentId)) {
        this.componentSubscriptions.set(componentId, new Set());
      }
      keys.forEach(key => this.componentSubscriptions.get(componentId)?.add(key));
    }

    return new Observable<CacheEvent<T>>(observer => {
      const subscription = this.eventSubject.subscribe(event => {
        if (event && (keys.includes(event.key) || event.key === '*')) {
          observer.next(event as CacheEvent<T>);
        }
      });

      return () => {
        subscription.unsubscribe();
        if (componentId) {
          keys.forEach(key => this.componentSubscriptions.get(componentId)?.delete(key));
          if (this.componentSubscriptions.get(componentId)?.size === 0) {
            this.componentSubscriptions.delete(componentId);
          }
        }
      };
    });
  }

  subscribeToAll<T>(componentId?: string): Observable<CacheEvent<T>> {
    return new Observable<CacheEvent<T>>(observer => {
      const subscription = this.eventSubject.subscribe(event => {
        if (event) {
          observer.next(event as CacheEvent<T>);
        }
      });

      return () => {
        subscription.unsubscribe();
        if (componentId) {
          this.componentSubscriptions.delete(componentId);
        }
      };
    });
  }

  unsubscribeComponent(componentId: string): void {
    this.componentSubscriptions.delete(componentId);
  }

  setWithPagination<T>(
    baseKey: string, 
    data: T[], 
    pageIndex: number, 
    pageSize: number, 
    totalCount: number,
    expiryInMinutes?: number
  ): void {
    const paginationKey = `${baseKey}_pagination_${pageIndex}_${pageSize}`;
    const metaKey = `${baseKey}_meta`;
    
    this.set(paginationKey, data, expiryInMinutes);
    this.set(metaKey, {
      totalCount,
      lastUpdated: Date.now(),
      pageSize,
      currentPage: pageIndex
    }, expiryInMinutes);
  }

  getWithPagination<T>(
    baseKey: string, 
    pageIndex: number, 
    pageSize: number
  ): { data: T[] | null; meta: any | null } {
    const paginationKey = `${baseKey}_pagination_${pageIndex}_${pageSize}`;
    const metaKey = `${baseKey}_meta`;
    
    return {
      data: this.get<T[]>(paginationKey),
      meta: this.get(metaKey)
    };
  }

  updateItemInList<T extends { id: any }>(
    baseKey: string, 
    updatedItem: T, 
    pageIndex?: number, 
    pageSize?: number
  ): void {
    if (pageIndex !== undefined && pageSize !== undefined) {
      const paginationKey = `${baseKey}_pagination_${pageIndex}_${pageSize}`;
      const currentData = this.get<T[]>(paginationKey);
      
      if (currentData) {
        const updatedData = currentData.map(item => 
          item.id === updatedItem.id ? { ...item, ...updatedItem } : item
        );
        this.set(paginationKey, updatedData);
      }
    } else {
      this.keys()
        .filter(key => key.startsWith(`${baseKey}_pagination_`))
        .forEach(key => {
          const currentData = this.get<T[]>(key);
          if (currentData) {
            const updatedData = currentData.map(item => 
              item.id === updatedItem.id ? { ...item, ...updatedItem } : item
            );
            this.set(key, updatedData);
          }
        });
    }
  }

  removeItemFromList<T extends { id: any }>(
    baseKey: string, 
    itemId: any, 
    pageIndex?: number, 
    pageSize?: number
  ): void {
    if (pageIndex !== undefined && pageSize !== undefined) {
      const paginationKey = `${baseKey}_pagination_${pageIndex}_${pageSize}`;
      const currentData = this.get<T[]>(paginationKey);
      
      if (currentData) {
        const filteredData = currentData.filter(item => item.id !== itemId);
        this.set(paginationKey, filteredData);
      }
    } else {
      this.keys()
        .filter(key => key.startsWith(`${baseKey}_pagination_`))
        .forEach(key => {
          const currentData = this.get<T[]>(key);
          if (currentData) {
            const filteredData = currentData.filter(item => item.id !== itemId);
            this.set(key, filteredData);
          }
        });
    }
  }

  invalidatePattern(pattern: string): void {
    const keysToDelete = this.keys().filter(key => {
      if (pattern.includes('*')) {
        const regexPattern = pattern.replace(/\*/g, '.*');
        return new RegExp(`^${regexPattern}$`).test(key);
      }
      return key.includes(pattern);
    });
    
    keysToDelete.forEach(key => this.delete(key));
  }

  private emitEvent(event: CacheEvent): void {
    this.eventSubject.next(event);
  }

  cleanupExpired(): number {
    const now = Date.now();
    const expiredKeys: string[] = [];
    
    this.cache.forEach((item, key) => {
      if (item.expiry && now > item.expiry) {
        expiredKeys.push(key);
      }
    });
    
    expiredKeys.forEach(key => this.delete(key));
    return expiredKeys.length;
  }
}