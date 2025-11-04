/**
 * Image Cache Utility using IndexedDB + localStorage fallback
 * Stores images as blobs for efficient caching
 */

const DB_NAME = 'ImageCacheDB';
const DB_VERSION = 1;
const STORE_NAME = 'images';
const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours

interface CachedImage {
  url: string;
  blob: Blob;
  timestamp: number;
  studentId: string;
}

interface CacheMetadata {
  studentId: string;
  url: string;
  timestamp: number;
  blobUrl: string;
}

class ImageCacheManager {
  private db: IDBDatabase | null = null;
  private memoryCache: Map<string, string> = new Map(); // In-memory cache for blob URLs

  /**
   * Initialize IndexedDB
   */
  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const objectStore = db.createObjectStore(STORE_NAME, { keyPath: 'studentId' });
          objectStore.createIndex('timestamp', 'timestamp', { unique: false });
        }
      };
    });
  }

  /**
   * Get cached image blob URL
   */
  async get(studentId: string): Promise<string | null> {
    // Check memory cache first (fastest)
    if (this.memoryCache.has(studentId)) {
      console.log(`✅ Image cache HIT (memory): ${studentId}`);
      return this.memoryCache.get(studentId)!;
    }

    // Check localStorage metadata
    const metadata = this.getMetadataFromLocalStorage(studentId);
    if (metadata) {
      // Check if still valid
      const now = Date.now();
      if (now - metadata.timestamp < CACHE_DURATION) {
        // Try to get from IndexedDB
        const cachedImage = await this.getFromIndexedDB(studentId);
        if (cachedImage) {
          const blobUrl = URL.createObjectURL(cachedImage.blob);
          this.memoryCache.set(studentId, blobUrl);
          console.log(`✅ Image cache HIT (IndexedDB): ${studentId}`);
          return blobUrl;
        }
      } else {
        // Expired - clean up
        this.delete(studentId);
      }
    }

    console.log(`❌ Image cache MISS: ${studentId}`);
    return null;
  }

  /**
   * Save image to cache
   */
  async set(studentId: string, url: string, blob: Blob): Promise<string> {
    const blobUrl = URL.createObjectURL(blob);
    const timestamp = Date.now();

    // Save to memory cache
    this.memoryCache.set(studentId, blobUrl);

    // Save to IndexedDB
    const cachedImage: CachedImage = {
      url,
      blob,
      timestamp,
      studentId
    };

    try {
      await this.saveToIndexedDB(cachedImage);
      
      // Save metadata to localStorage (for quick validation)
      const metadata: CacheMetadata = {
        studentId,
        url,
        timestamp,
        blobUrl
      };
      this.saveMetadataToLocalStorage(studentId, metadata);
      
      console.log(`✅ Image cached: ${studentId}`);
    } catch (error) {
      console.error(`❌ Failed to cache image: ${studentId}`, error);
    }

    return blobUrl;
  }

  /**
   * Delete cached image
   */
  async delete(studentId: string): Promise<void> {
    // Remove from memory cache
    const blobUrl = this.memoryCache.get(studentId);
    if (blobUrl) {
      URL.revokeObjectURL(blobUrl);
      this.memoryCache.delete(studentId);
    }

    // Remove from IndexedDB
    try {
      await this.deleteFromIndexedDB(studentId);
    } catch (error) {
      console.error(`Failed to delete from IndexedDB: ${studentId}`, error);
    }

    // Remove from localStorage
    this.deleteMetadataFromLocalStorage(studentId);
  }

  /**
   * Clear all cached images
   */
  async clearAll(): Promise<void> {
    // Clear memory cache
    this.memoryCache.forEach((blobUrl) => URL.revokeObjectURL(blobUrl));
    this.memoryCache.clear();

    // Clear IndexedDB
    if (!this.db) return;

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_NAME], 'readwrite');
      const objectStore = transaction.objectStore(STORE_NAME);
      const request = objectStore.clear();

      request.onsuccess = () => {
        // Clear localStorage metadata
        const keys = Object.keys(localStorage);
        keys.forEach(key => {
          if (key.startsWith('img_cache_')) {
            localStorage.removeItem(key);
          }
        });
        console.log('✅ All image cache cleared');
        resolve();
      };
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Clean up expired cache entries
   */
  async cleanExpired(): Promise<void> {
    if (!this.db) return;

    const now = Date.now();
    const expiredKeys: string[] = [];

    // Check localStorage for expired entries
    const keys = Object.keys(localStorage);
    keys.forEach(key => {
      if (key.startsWith('img_cache_')) {
        const metadata = JSON.parse(localStorage.getItem(key) || '{}');
        if (now - metadata.timestamp > CACHE_DURATION) {
          const studentId = key.replace('img_cache_', '');
          expiredKeys.push(studentId);
        }
      }
    });

    // Delete expired entries
    for (const studentId of expiredKeys) {
      await this.delete(studentId);
    }

    if (expiredKeys.length > 0) {
      console.log(`🗑️ Cleaned ${expiredKeys.length} expired cache entries`);
    }
  }

  // Private helper methods
  private async getFromIndexedDB(studentId: string): Promise<CachedImage | null> {
    if (!this.db) return null;

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_NAME], 'readonly');
      const objectStore = transaction.objectStore(STORE_NAME);
      const request = objectStore.get(studentId);

      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  }

  private async saveToIndexedDB(cachedImage: CachedImage): Promise<void> {
    if (!this.db) throw new Error('IndexedDB not initialized');

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_NAME], 'readwrite');
      const objectStore = transaction.objectStore(STORE_NAME);
      const request = objectStore.put(cachedImage);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  private async deleteFromIndexedDB(studentId: string): Promise<void> {
    if (!this.db) return;

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_NAME], 'readwrite');
      const objectStore = transaction.objectStore(STORE_NAME);
      const request = objectStore.delete(studentId);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  private getMetadataFromLocalStorage(studentId: string): CacheMetadata | null {
    const key = `img_cache_${studentId}`;
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  }

  private saveMetadataToLocalStorage(studentId: string, metadata: CacheMetadata): void {
    const key = `img_cache_${studentId}`;
    localStorage.setItem(key, JSON.stringify(metadata));
  }

  private deleteMetadataFromLocalStorage(studentId: string): void {
    const key = `img_cache_${studentId}`;
    localStorage.removeItem(key);
  }
}

// Singleton instance
let imageCacheInstance: ImageCacheManager | null = null;

/**
 * Get or create ImageCache instance
 */
export async function getImageCache(): Promise<ImageCacheManager> {
  if (!imageCacheInstance) {
    imageCacheInstance = new ImageCacheManager();
    await imageCacheInstance.init();
    // Clean expired entries on initialization
    await imageCacheInstance.cleanExpired();
  }
  return imageCacheInstance;
}

/**
 * Fetch and cache image
 */
export async function fetchAndCacheImage(
  studentId: string,
  url: string,
  accessToken: string
): Promise<string | null> {
  const cache = await getImageCache();

  // Try to get from cache first
  const cachedUrl = await cache.get(studentId);
  if (cachedUrl) {
    return cachedUrl;
  }

  // Fetch from API
  try {
    const response = await fetch(url, {
      headers: {
        'access-token': accessToken,
      },
    });

    if (!response.ok) {
      console.error(`Failed to fetch image for student ${studentId}:`, response.status);
      return null;
    }

    const blob = await response.blob();
    
    // Cache it
    const blobUrl = await cache.set(studentId, url, blob);
    return blobUrl;
  } catch (error) {
    console.error(`Error fetching image for student ${studentId}:`, error);
    return null;
  }
}
