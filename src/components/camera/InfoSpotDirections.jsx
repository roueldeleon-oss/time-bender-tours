import { useState } from 'react';
import { Navigation } from 'lucide-react';

const MODES = [
  { key: 'walk', label: 'Walk', icon: '🚶', gmaps: 'walking' },
  { key: 'bike', label: 'Bike', icon: '🚴', gmaps: 'bicycling' },
  { key: 'transit', label: 'Transit', icon: '🚇', gmaps: 'transit' },
  { key: 'drive', label: 'Drive', icon: '🚗', gmaps: 'driving' },
];

export default function InfoSpotDirections({ latitude, longitude, locationName }) {
  const [selectedModes, setSelectedModes] = useState(['walk']);

  if (!latitude || !longitude) return null;

  const toggleMode = (e, key) => {
    e.stopPropagation();
    setSelectedModes(function(prev) {
      if (prev.includes(key)) {
        return prev.length === 1 ? prev : prev.filter(function(k) { return k !== key; });
      }
      return [...prev, key];
    });
  };

  const handleGetDirections = (e) => {
    e.stopPropagation();
    var primaryMode = selectedModes.length === 1
      ? MODES.find(function(m) { return m.key === selectedModes[0]; }).gmaps
      : 'transit';
    var dest = encodeURIComponent(latitude + ',' + longitude);
    var url = 'https://www.google.com/maps/dir/?api=1&destination=' + dest + '&travelmode=' + primaryMode;
    window.open(url, '_blank');
  };

  return (
    <div className="mt-4 p-3 bg-white/60 border border-blue-100 rounded-xl">
      <p className="text-xs font-semibold text-gray-700 mb-2 flex items-center gap-1">
        <Navigation className="w-3.5 h-3.5 text-blue-500" />
        Get Directions
      </p>
      <div className="flex gap-2 mb-3">
        {MODES.map(function(mode) {
          var isActive = selectedModes.includes(mode.key);
          return (
            <button
              key={mode.key}
              onClick={function(e) { toggleMode(e, mode.key); }}
              className={'flex-1 flex flex-col items-center py-2 rounded-xl text-xs font-semibold transition-all duration-200 ' + (isActive ? 'bg-blue-500 text-white shadow-inner' : 'bg-[#e0e0e0] text-gray-600 neumorphic-button-secondary')}
            >
              <span className="text-base">{mode.icon}</span>
              <span>{mode.label}</span>
            </button>
          );
        })}
      </div>
      {selectedModes.length > 1 && (
        <p className="text-xs text-gray-500 mb-2 text-center">Mixed route — Google Maps will open with best available mode</p>
      )}
      <button
        onClick={handleGetDirections}
        className="w-full py-2 rounded-xl bg-blue-500 text-white text-sm font-semibold flex items-center justify-center gap-2 hover:bg-blue-600 transition-colors"
      >
        <Navigation className="w-4 h-4" />
        Open in Google Maps
      </button>
    </div>
  );
}