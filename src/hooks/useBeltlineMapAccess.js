/**
 * useBeltlineMapAccess — entitlement + preview state hook
 * Source of truth: server-side checkBeltlineMapAccess function.
 * access_level: 'loading' | 'free_preview' | 'premium_full'
 */
import { useState, useEffect, useCallback } from 'react';
import { verifyEntitlement, FEATURE_KEY, getPlatform } from '../services/BeltlineMapBilling';
import { base44 } from '@/api/base44Client';

// IDs of sample stops free users can interact with in preview mode
export const PREVIEW_STOP_IDS = []; // populated at runtime from beltlinePOIs — first 3

export function useBeltlineMapAccess() {
  const [accessLevel, setAccessLevel] = useState('loading'); // 'loading' | 'free_preview' | 'premium_full'
  const [user, setUser] = useState(null);
  const [entitlement, setEntitlement] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showFounderClaim, setShowFounderClaim] = useState(false);
  const [founderClaimDeadline, setFounderClaimDeadline] = useState(null);

  const refresh = useCallback(async () => {
    setAccessLevel('loading');
    const result = await verifyEntitlement();
    setUser(result.user);
    setEntitlement(result.entitlement || null);
    setIsAdmin(!!result.isAdmin);
    setShowFounderClaim(!!result.showFounderClaim);
    setFounderClaimDeadline(result.founderClaimDeadline || null);
    setAccessLevel(result.active ? 'premium_full' : 'free_preview');
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // Track preview viewed once
  useEffect(() => {
    if (accessLevel === 'free_preview') {
      base44.analytics.track({
        eventName: 'beltline_map_preview_viewed',
        properties: { feature_key: FEATURE_KEY, platform: getPlatform() },
      });
    }
  }, [accessLevel]);

  return {
    accessLevel,                                     // 'loading' | 'free_preview' | 'premium_full'
    hasFullAccess: accessLevel === 'premium_full',
    isPreview: accessLevel === 'free_preview',
    isLoading: accessLevel === 'loading',
    user,
    entitlement,
    isAdmin,
    showFounderClaim,
    founderClaimDeadline,
    refresh,
  };
}