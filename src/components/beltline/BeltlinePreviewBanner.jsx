/**
 * BeltlinePreviewBanner — sticky banner shown to free users in preview mode.
 * Informs the user they're in preview and gives them a clear upgrade CTA.
 */
import { Button } from '@/components/ui/button';
import { Eye, Lock } from 'lucide-react';

export default function BeltlinePreviewBanner({ onUnlock }) {
  return (
    <div className="flex items-center justify-between bg-gradient-to-r from-green-700 to-emerald-600 text-white px-4 py-2.5 rounded-xl mb-3 shadow-md gap-3">
      <div className="flex items-center gap-2 min-w-0">
        <Eye className="w-4 h-4 shrink-0" />
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-wide opacity-80">Preview Mode</p>
          <p className="text-sm font-semibold leading-tight truncate">2 sample stops unlocked — upgrade for all</p>
        </div>
      </div>
      <Button
        onClick={onUnlock}
        className="shrink-0 bg-white text-green-800 hover:bg-green-50 text-xs font-bold px-3 py-1.5 rounded-lg"
      >
        <Lock className="w-3 h-3 mr-1" />
        Unlock
      </Button>
    </div>
  );
}