import { useState } from 'react';
import { Navigation } from 'lucide-react';

const MODES = [
  { key: 'walk',    label: 'Walk',    icon: '🚶', gmaps: 'walking' },
  { key: 'bike',    label: 'Bike',    icon: '🚴', gmaps: 'bicycling' },
  { key: 'transit', label: 'Transit', icon: '🚇', gmaps: 'transit' },
  { key: 'drive',   label: 'Drive',   icon: '🚗', gmaps: 'driving' },
];

export default function InfoSpotDirections({ latitude, longitude, locationName }) {
  const [selectedMode, setSelectedMode] = useState('walk');

  if (!latitude || !longitude) return null;

  const handleGetDirections = () => {
    const mode = MODES.find(m => m.key === selectedMode);
    const dest = encodeURIComponent(`${latitude},${longitude}`);
    const label = encodeURIComponent(locationName || 'Destination');
    const url = `https://www.google.com/maps/dir/?api=1&destination=${dest}&destination_place_id=${label}&travelmode=${mode.gmaps}`;
    window.open(url, '_blank');
  };

  return (
    <div className="mt-4 p-3 bg-white/60 border border-blue-100 rounded-xl">
      <p className="text-xs font-semibold text-gray-700 mb-2 flex items-center gap-1">
        <Navigation className="w-3.5 h-3.5 text-blue-500" />
        Get Directions
      </p>

      {/* Transport mode selector */}
      <div className="flex gap-2 mb-3">
        {MODES.map((mode) => (
          <button
            key={mode.key}
            onClick={(e) => { e.stopPropagation(); setSelectedMode(mode.key); }}
            className={`flex-1 flex flex-col items-center py-2 rounded-xl text-xs font-semibold transition-all duration-200 ${
              selectedMode === mode.key
                ? 'bg-blue-500 text-white shadow-inner'
                : 'bg-[#e0e0e0] text-gray-600 neumorphic-button-secondary'
            }`}
          >
            <span className="text-base">{mode.icon}</span>
            <span>{mode.label}</span>
          </button>
        ))}
      </div>

      <button
        onClick={(e) => { e.stopPropagation(); handleGetDirections(); }}
        className="w-full py-2 rounded-xl bg-blue-500 text-white text-sm font-semibold flex items-center justify-center gap-2 hover:bg-blue-600 transition-colors"
      >
        <Navigation className="w-4 h-4" />
        Open in Google Maps
      </button>
    </div>
  );
}