// src/common/utils/CacheService.ts

export interface CacheOptions {
    ttl?: number;                 // Time to live in milliseconds
    slidingExpiration?: boolean;  // Reset TTL on each access
    refreshThreshold?: number;    // % of TTL when auto-refresh should trigger
}

export class CacheService<T> {
    private cache: Map<string, {
        data: T,
        timestamp: number,
        options: CacheOptions
    }> = new Map();

    private readonly defaultOptions: CacheOptions;

    constructor(options: CacheOptions = {}) {
        this.defaultOptions = {
            ttl: (options.ttl !== undefined) ? options.ttl : 5 * 60 * 1000, // Default 5 minutes
            slidingExpiration: options.slidingExpiration || false,
            refreshThreshold: options.refreshThreshold || 0, // Default no auto refresh
        };
    }

    /**
     * Get item from cache
     * @param key Cache key
     * @param refreshCallback Optional callback to refresh data if expired 
     * @returns Cached data or null if not found or expired
     */
    get(key: string, refreshCallback?: () => Promise<T>): T | null {
        const cachedItem = this.cache.get(key);

        if (!cachedItem) {
            console.log(`Cache miss for key: ${key}`);

            // Trigger async refresh if callback provided
            if (refreshCallback) {
                this.refreshAsync(key, refreshCallback);
            }

            return null;
        }

        const now = Date.now();
        const age = now - cachedItem.timestamp;
        const options = cachedItem.options;

        // Check if expired
        if (age >= options.ttl!) {
            console.log(`Cache expired for key: ${key}`);

            // Trigger async refresh if callback provided
            if (refreshCallback) {
                this.refreshAsync(key, refreshCallback);
            }

            return null;
        }

        // Check if we should trigger refresh (still return current data)
        if (refreshCallback && options.refreshThreshold! > 0) {
            const refreshAge = options.ttl! * (options.refreshThreshold! / 100);
            if (age >= refreshAge) {
                console.log(`Background refresh for key: ${key}`);
                this.refreshAsync(key, refreshCallback);
            }
        }

        // Update timestamp if using sliding expiration
        if (options.slidingExpiration) {
            cachedItem.timestamp = now;
        }

        console.log(`Cache hit for key: ${key}`);
        return cachedItem.data;
    }

    /**
     * Store item in cache
     * @param key Cache key
     * @param data Data to cache
     * @param options Cache options for this specific item
     */
    set(key: string, data: T, options: CacheOptions = {}): void {
        const itemOptions = {
            ...this.defaultOptions,
            ...options
        };

        this.cache.set(key, {
            data,
            timestamp: Date.now(),
            options: itemOptions
        });
    }

    /**
     * Refresh cache item asynchronously
     */
    private async refreshAsync(key: string, callback: () => Promise<T>): Promise<void> {
        try {
            const data = await callback();
            const existingItem = this.cache.get(key);

            this.set(key, data, existingItem?.options || {});
            console.log(`Async refresh completed for key: ${key}`);
        } catch (error) {
            console.error(`Error refreshing cache for key: ${key}:`, error);
        }
    }

    /**
     * Remove item from cache
     * @param key Cache key
     */
    invalidate(key: string): void {
        this.cache.delete(key);
    }

    /**
     * Remove multiple items from cache
     * @param keys Array of cache keys
     */
    invalidateMany(keys: string[]): void {
        keys.forEach(key => this.cache.delete(key));
    }

    /**
     * Remove all items from cache that match a prefix
     * @param prefix Key prefix to match
     */
    invalidateByPrefix(prefix: string): void {
        for (const key of this.cache.keys()) {
            if (key.startsWith(prefix)) {
                this.cache.delete(key);
            }
        }
    }

    /**
     * Clear all cache
     */
    clear(): void {
        this.cache.clear();
    }
}