import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MapPin, Lock, CheckCircle, RotateCcw, X, AlertCircle, Loader2, Gift } from 'lucide-react';
import { purchaseFeature, restorePurchases, claimFounderPass, PRICE_DISPLAY, getPlatform } from '../../services/BeltlineMapBilling';
import { base44 } from '@/api/base44Client';

const BULLETS = [
  'Full interactive Beltline map',
  'Clickable stops and richer discovery',
  'One-time unlock, lifetime access',
  'Includes future updates to the Beltline Interactive Map',
];

export default function BeltlinePaywall({ onClose, onSuccess, sourceSurface = 'paywall', showFounderClaim = false, founderClaimDeadline = null }) {
  const [state, setState] = useState('idle'); // idle | purchasing | claiming | success | failed | restoring | restore_done | restore_failed | claim_done
  const [errorMsg, setErrorMsg] = useState('');

  const handleTrack = (eventName, extra = {}) => {
    base44.analytics.track({
      eventName,
      properties: { feature_key: 'beltline_interactive_map', price: PRICE_DISPLAY, platform: getPlatform(), source_surface: sourceSurface, ...extra },
    });
  };

  const handleUnlock = async () => {
    handleTrack('beltline_map_unlock_cta_clicked');
    setState('purchasing');
    try {
      const result = await purchaseFeature({ sourceSurface });
      if (result?.redirecting) {
        setState('idle');
        return;
      }
      setState('success');
      handleTrack('beltline_map_purchase_completed');
      setTimeout(() => onSuccess?.(), 1200);
    } catch (err) {
      console.error('[BeltlinePaywall] purchaseFeature error:', err.message, err);
      setErrorMsg(err.message || 'unknown');
      setState('failed');
      handleTrack('beltline_map_purchase_failed', { reason: err.message });
    }
  };

  const handleClaimFounderPass = async () => {
    handleTrack('beltline_map_founder_pass_claimed');
    setState('claiming');
    try {
      const result = await claimFounderPass();
      if (result?.ok || result?.has_access) {
        setState('claim_done');
        setTimeout(() => onSuccess?.(), 1200);
      } else {
        setErrorMsg(result?.error || 'Could not claim Founder Pass');
        setState('failed');
      }
    } catch (err) {
      console.error('[BeltlinePaywall] claimFounderPass error:', err.message);
      setErrorMsg(err.message || 'unknown');
      setState('failed');
    }
  };

  const handleRestore = async () => {
    handleTrack('beltline_map_restore_started');
    setState('restoring');
    const result = await restorePurchases();
    if (result.active) {
      setState('restore_done');
      setTimeout(() => onSuccess?.(), 1200);
    } else {
      setState('restore_failed');
    }
  };

  const isWorking = state === 'purchasing' || state === 'restoring' || state === 'claiming';

  const founderDeadlineDisplay = founderClaimDeadline
    ? new Date(founderClaimDeadline).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
    : null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="neumorphic-card-dialog w-full max-w-sm rounded-3xl bg-[#e0e0e0] p-6 relative">

        {/* Close */}
        {!isWorking && (
          <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        )}

        {/* Success states */}
        {(state === 'success' || state === 'restore_done' || state === 'claim_done') && (
          <div className="text-center py-6">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-800 mb-2">
              {state === 'restore_done' ? 'Access Restored!' : state === 'claim_done' ? 'Founder Pass Claimed!' : 'Unlocked!'}
            </h2>
            <p className="text-gray-600">
              {state === 'claim_done' ? 'Welcome, Founder! Loading your full map experience…' : 'Loading your full map experience…'}
            </p>
          </div>
        )}

        {/* Normal / failed / restore failed state */}
        {state !== 'success' && state !== 'restore_done' && state !== 'claim_done' && (
          <>
            {/* Icon + badge */}
            <div className="flex items-center gap-3 mb-4">
              <div className="neumorphic-icon-container w-12 h-12 rounded-2xl flex items-center justify-center">
                <MapPin className="w-6 h-6 text-green-600" />
              </div>
              <Badge className="bg-green-100 text-green-700 font-semibold px-3 py-1">One-time · Lifetime</Badge>
            </div>

            <h2 className="text-2xl font-bold text-gray-800 mb-2 leading-tight">
              Unlock the Beltline Interactive Map
            </h2>
            <p className="text-gray-600 text-sm mb-4">
              Get the full premium map experience with clickable stops, deeper discovery, and an easier way to explore the Atlanta Beltline at your own pace.
            </p>

            {/* Founder Pass Banner */}
            {showFounderClaim && (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3 mb-4">
                <div className="flex items-center gap-2 mb-1">
                  <Gift className="w-4 h-4 text-amber-600 shrink-0" />
                  <span className="text-sm font-bold text-amber-800">Founder Map Pass Available</span>
                </div>
                <p className="text-xs text-amber-700 mb-3">
                  As an early supporter, you can claim free lifetime access.
                  {founderDeadlineDisplay && ` Offer ends ${founderDeadlineDisplay}.`}
                </p>
                <Button
                  onClick={handleClaimFounderPass}
                  disabled={isWorking}
                  className="w-full bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl py-2 text-sm"
                >
                  {state === 'claiming' ? (
                    <><Loader2 className="w-4 h-4 animate-spin mr-2" /> Claiming…</>
                  ) : (
                    <><Gift className="w-4 h-4 mr-2" /> Claim Free Founder Pass</>
                  )}
                </Button>
                <p className="text-center text-xs text-amber-600 mt-2">Or purchase below to support ongoing development</p>
              </div>
            )}

            {/* Price — always above fold */}
            <div className="neumorphic-card-inset rounded-2xl px-4 py-3 mb-5 text-center">
              <span className="text-3xl font-bold text-gray-900">{PRICE_DISPLAY}</span>
              <span className="text-gray-500 text-sm ml-2">one-time purchase · lifetime access</span>
            </div>

            {/* Bullets */}
            <ul className="space-y-2 mb-5">
              {BULLETS.map(b => (
                <li key={b} className="flex items-start gap-2 text-sm text-gray-700">
                  <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                  {b}
                </li>
              ))}
            </ul>

            {/* Error states */}
            {(state === 'failed' || state === 'restore_failed') && (
              <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-3 py-2 mb-4 text-sm text-red-700">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {state === 'failed'
                  ? `Could not complete: ${errorMsg || 'unknown error'}. Please try again.`
                  : 'No eligible purchase found. Complete a purchase to unlock.'}
              </div>
            )}

            {/* Primary CTA */}
            <Button
              onClick={handleUnlock}
              disabled={isWorking}
              className="neumorphic-button-green w-full py-3 rounded-2xl text-base font-bold mb-3"
            >
              {state === 'purchasing' ? (
                <><Loader2 className="w-4 h-4 animate-spin mr-2" /> Processing…</>
              ) : (
                `Unlock Lifetime Access · ${PRICE_DISPLAY}`
              )}
            </Button>

            {/* Restore */}
            <Button
              variant="ghost"
              onClick={handleRestore}
              disabled={isWorking}
              className="w-full text-sm text-gray-500 hover:text-gray-700 flex items-center justify-center gap-1"
            >
              {state === 'restoring' ? (
                <><Loader2 className="w-3 h-3 animate-spin" /> Restoring…</>
              ) : (
                <><RotateCcw className="w-3 h-3" /> Restore Purchases</>
              )}
            </Button>

            {/* Support copy */}
            <p className="text-center text-xs text-gray-400 mt-3 leading-relaxed">
              One-time purchase · No subscription · Restore anytime
            </p>
          </>
        )}
      </div>
    </div>
  );
}