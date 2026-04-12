import { useState, useCallback, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import OfflineStorageManager from '@/components/offline/OfflineStorageManager';

const TOUR_PREFIX = 'tour_offline_';

export function useTourCache(tourId) {
  const storageKey = `${TOUR_PREFIX}${tourId}`;
  const [status, setStatus] = useState('idle'); // idle | downloading | cached

  // Check if already cached on mount
  useEffect(() => {
    if (!tourId) return;
    OfflineStorageManager.getPackage(storageKey).then(data => {
      if (data) setStatus('cached');
    });
  }, [tourId, storageKey]);

  const download = useCallback(async (tour) => {
    setStatus('downloading');
    try {
      const stops = await base44.entities.TourStop.filter({ tour_id: tourId });
      // Also try slug-based match if no stops found
      let finalStops = stops;
      if (stops.length === 0 && tour?.title) {
        const slug = tour.title.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
        finalStops = await base44.entities.TourStop.filter({ tour_id: slug });
      }

      await OfflineStorageManager.savePackage(storageKey, {
        id: storageKey,
        type: 'tour',
        tour,
        stops: finalStops,
        cachedAt: Date.now()
      });
      setStatus('cached');
    } catch (e) {
      setStatus('idle');
      throw e;
    }
  }, [tourId, storageKey]);

  const remove = useCallback(async () => {
    await OfflineStorageManager.deletePackage(storageKey);
    setStatus('idle');
  }, [storageKey]);

  const getOfflineData = useCallback(async () => {
    return OfflineStorageManager.getPackage(storageKey);
  }, [storageKey]);

  return { status, download, remove, getOfflineData };
}

// Read all cached tours (for offline fallback on discovery page)
export async function getAllCachedTours() {
  const keys = await OfflineStorageManager.getPackageList();
  const tourKeys = keys.filter(k => String(k).startsWith(TOUR_PREFIX));
  const results = [];
  for (const key of tourKeys) {
    const data = await OfflineStorageManager.getPackage(key);
    if (data?.tour) results.push(data.tour);
  }
  return results;
}