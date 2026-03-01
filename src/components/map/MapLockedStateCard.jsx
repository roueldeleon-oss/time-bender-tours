import { Button } from '@/components/ui/button';
import { Lock, MapPin, Navigation, Layers } from 'lucide-react';
import { createPageUrl } from '@/utils';
import { Link } from 'react-router-dom';

export default function MapLockedStateCard({ onUnlockClick }) {
  return (
    <div className="absolute inset-0 z-[1000] flex items-center justify-center bg-black/40 backdrop-blur-sm rounded-xl">
      <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-sm mx-4 text-center">
        <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Lock className="w-8 h-8 text-indigo-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Atlanta Interactive Map</h2>
        <p className="text-gray-600 mb-4 text-sm leading-relaxed">
          Unlock BeltLine overlays, Atlanta neighborhoods, route cards, tour stops, and map filters in one interactive view.
        </p>

        <div className="grid grid-cols-3 gap-3 mb-6 text-xs text-gray-600">
          <div className="flex flex-col items-center gap-1">
            <MapPin className="w-5 h-5 text-indigo-500" />
            <span>Neighborhoods</span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <Layers className="w-5 h-5 text-indigo-500" />
            <span>BeltLine</span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <Navigation className="w-5 h-5 text-indigo-500" />
            <span>Route Cards</span>
          </div>
        </div>

        <div className="text-3xl font-bold text-indigo-600 mb-1">$2.99</div>
        <p className="text-xs text-gray-500 mb-5">One-time unlock · No subscription</p>

        <Button
          onClick={onUnlockClick}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl font-semibold"
        >
          <Lock className="w-4 h-4 mr-2" />
          Unlock Atlanta Map
        </Button>

        <p className="text-xs text-gray-400 mt-3">
          Sign in required to complete purchase
        </p>
      </div>
    </div>
  );
}