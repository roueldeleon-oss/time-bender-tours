import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';

/**
 * useAtlantaMapAccess
 * Single source of truth for Atlanta Interactive Map access.
 * Reads from UserEntitlement (production gate).
 * Admin role gets bypass. Legacy unlocked_packs is NOT the gate.
 */
export function useAtlantaMapAccess() {
  const [hasAccess, setHasAccess] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [entitlement, setEntitlement] = useState(null);

  const checkAccess = async () => {
    setIsLoading(true);
    try {
      const currentUser = await base44.auth.me();
      setUser(currentUser);

      // Admin bypass
      if (currentUser.role === 'admin') {
        setHasAccess(true);
        setIsLoading(false);
        return;
      }

      // Check UserEntitlement (production source of truth)
      const entitlements = await base44.entities.UserEntitlement.filter({
        user_id: currentUser.id,
        status: 'active',
      });

      const mapEntitlement = entitlements.find(
        e => e.entitlement_id === 'feature:atlanta_interactive_map'
      );

      if (mapEntitlement) {
        setEntitlement(mapEntitlement);
        setHasAccess(true);
      } else {
        setHasAccess(false);
      }
    } catch {
      // Not logged in
      setUser(null);
      setHasAccess(false);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    checkAccess();
  }, []);

  return { hasAccess, isLoading, user, entitlement, refreshAccess: checkAccess };
}