"use client";

import { useCallback, useEffect } from 'react';
import { getImageCache } from '@/utils/image-cache';

/**
 * Hook for managing image cache
 */
export function useImageCache() {
  // Clean expired cache on mount
  useEffect(() => {
    const cleanExpired = async () => {
      try {
        const cache = await getImageCache();
        await cache.cleanExpired();
      } catch (error) {
        console.error('Failed to clean expired cache:', error);
      }
    };

    cleanExpired();
  }, []);

  /**
   * Clear all cached images
   */
  const clearAll = useCallback(async () => {
    try {
      const cache = await getImageCache();
      await cache.clearAll();
      console.log('✅ All image cache cleared');
    } catch (error) {
      console.error('Failed to clear cache:', error);
    }
  }, []);

  /**
   * Delete specific image from cache
   */
  const deleteImage = useCallback(async (studentId: string) => {
    try {
      const cache = await getImageCache();
      await cache.delete(studentId);
      console.log(`✅ Image cache cleared for student: ${studentId}`);
    } catch (error) {
      console.error(`Failed to delete cache for student ${studentId}:`, error);
    }
  }, []);

  return {
    clearAll,
    deleteImage
  };
}
