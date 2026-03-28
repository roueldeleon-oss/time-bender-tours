/**
 * BeltlineLockedStopPopup — shown when a free user taps a locked premium stop.
 */
import { Button } from '@/components/ui/button';
import { Lock } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { PRICE_DISPLAY } from '../../services/BeltlineMapBilling';

export default function BeltlineLockedStopPopup({ poi, onUnlock }) {
  const handleTap = () => {
    base44.analytics.track({
      eventName: 'beltline_map_preview_locked_stop_tapped',
      properties: { feature_key: 'beltline_interactive_map', stop_id: poi?.poi_id, name: poi?.name },
    });
    onUnlock('locked_stop');
  };

  return (
    <div className="w-52 font-sans">
      <div className="flex items-center gap-2 mb-2">
        <Lock className="w-4 h-4 text-gray-400" />
        <span className="font-bold text-gray-700 text-sm">{poi?.name || 'Premium Stop'}</span>
      </div>
      <p className="text-xs text-gray-500 mb-3 leading-snug">
        You're viewing the preview.<br />
        Unlock the full interactive map for all stops, richer discovery, and the complete Beltline experience.
      </p>
      <Button onClick={handleTap} className="neumorphic-button-green w-full text-xs py-1.5 rounded-lg font-semibold">
        Unlock Lifetime Access · {PRICE_DISPLAY}
      </Button>
    </div>
  );
}