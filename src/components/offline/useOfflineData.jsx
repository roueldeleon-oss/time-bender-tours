import { useState, useEffect } from 'react';
import OfflineStorageManager from './OfflineStorageManager';

/**
 * Custom hook for seamless online/offline data access
 * Automatically falls back to offline data when offline
 */
export function useOfflineData(packageId, onlineDataFetcher) {
  const [data, setData] = useState(null);
  const [isOfflineMode, setIsOfflineMode] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;

    const loadData = async () => {
      setIsLoading(true);
      setError(null);

      try {
        if (navigator.onLine) {
          // Try online first
          setIsOfflineMode(false);
          const onlineData = await onlineDataFetcher();
          if (mounted) {
            setData(onlineData);
          }
        } else {
          // Offline - use cached data
          setIsOfflineMode(true);
          const offlineData = await OfflineStorageManager.getPackage(packageId);
          if (mounted) {
            if (offlineData) {
              setData(offlineData);
            } else {
              setError('This content is not available offline. Please download it while online.');
            }
          }
        }
      } catch (err) {
        // If online fetch fails, try offline
        if (mounted) {
          setIsOfflineMode(true);
          const offlineData = await OfflineStorageManager.getPackage(packageId);
          if (offlineData) {
            setData(offlineData);
          } else {
            setError(err.message || 'Failed to load data');
          }
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    };

    loadData();

    // Listen for online/offline changes
    const handleOnline = () => loadData();
    const handleOffline = () => loadData();

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      mounted = false;
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [packageId]);

  return { data, isOfflineMode, isLoading, error };
}

export default useOfflineData;