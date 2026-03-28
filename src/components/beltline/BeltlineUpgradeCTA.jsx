/**
 * BeltlineUpgradeCTA — bottom-of-page upgrade card shown to preview users.
 * Entry point: below the map, replaces the old MapLockedStateCard.
 */
import { Button } from '@/components/ui/button';
import { MapPin, Lock, CheckCircle } from 'lucide-react';
import { PRICE_DISPLAY } from '../../services/BeltlineMapBilling';
import { base44 } from '@/api/base44Client';

const PERKS = [
  'Full interactive Beltline map',
  'Clickable stops and richer discovery',
  'Premium route overlays',
];

export default function BeltlineUpgradeCTA({ onUnlock, user, sourceSurface = 'upgrade_cta' }) {
  const handleClick = () => {
    base44.analytics.track({
      eventName: 'beltline_map_preview_paywall_opened',
      properties: { feature_key: 'beltline_interactive_map', source_surface: sourceSurface },
    });
    if (!user) {
      base44.auth.redirectToLogin(window.location.href);
      return;
    }
    onUnlock(sourceSurface);
  };

  return (
    <div className="neumorphic-card p-6 rounded-2xl text-center mt-4">
      <div className="neumorphic-icon-container w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4">
        <MapPin className="w-7 h-7 text-green-600" />
      </div>

      <p className="text-xs font-bold uppercase tracking-widest text-green-700 mb-1">Preview Mode</p>
      <h3 className="text-xl font-bold text-gray-800 mb-2">Unlock the Full Beltline Interactive Map</h3>
      <p className="text-gray-600 text-sm mb-4 leading-relaxed">
        You're viewing the preview. Unlock the full interactive map for all stops, richer discovery, and the complete Beltline experience.
      </p>

      <ul className="space-y-1.5 mb-5 text-left max-w-xs mx-auto">
        {PERKS.map(p => (
          <li key={p} className="flex items-center gap-2 text-sm text-gray-700">
            <CheckCircle className="w-4 h-4 text-green-500 shrink-0" /> {p}
          </li>
        ))}
      </ul>

      <Button onClick={handleClick} className="neumorphic-button-green w-full py-3 rounded-2xl text-base font-bold mb-2">
        <Lock className="w-4 h-4 mr-2" />
        Unlock Lifetime Access · {PRICE_DISPLAY}
      </Button>
      <Button variant="ghost" onClick={() => {}} className="w-full text-sm text-gray-400">
        Keep Previewing
      </Button>
      <p className="text-xs text-gray-400 mt-3">One-time purchase · No subscription · Restore anytime</p>
    </div>
  );
}