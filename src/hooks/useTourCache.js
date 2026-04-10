import { useState, useCallback } from 'react';
import { base44 } from '@/api/base44Client';

const CACHE_PREFIX = 'tour_cache_';

export function useTourCache(tourId) {
  const key = `${CACHE_PREFIX}${tourId}`;
  const [status, setStatus] = useState(() => {
    try { return localStorage.getItem(key) ? 'cached' : 'idle'; } catch { return 'idle'; }
  });

  const download = useCallback(async (tour) => {
    setStatus('downloading');
    try {
      const stops = await base44.entities.TourStop.filter({ tour_id: tourId });
      const payload = { tour, stops, cachedAt: Date.now() };
      localStorage.setItem(key, JSON.stringify(payload));
      setStatus('cached');
    } catch (e) {
      setStatus('idle');
      throw e;
    }
  }, [tourId, key]);

  const remove = useCallback(() => {
    localStorage.removeItem(key);
    setStatus('idle');
  }, [key]);

  return { status, download, remove };
}

// Read all cached tours (for offline fallback)
export function getAllCachedTours() {
  const results = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(CACHE_PREFIX)) {
        const data = JSON.parse(localStorage.getItem(k));
        if (data?.tour) results.push(data.tour);
      }
    }
  } catch {}
  return results;
}