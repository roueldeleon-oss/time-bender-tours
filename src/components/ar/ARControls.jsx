import React from 'react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Calendar, Eye, EyeOff, MapPin } from 'lucide-react';

export default function ARControls({
  selectedPeriod,
  onPeriodChange,
  overlayOpacity,
  onOpacityChange,
  showOverlay,
  onToggleOverlay,
  isAnchored,
  onAnchor,
  tourStop
}) {
  const periods = [
    { id: 'historical', label: 'Historical', available: !!tourStop?.then_image_url },
    { id: '1920s', label: '1920s', available: false },
    { id: '1950s', label: '1950s', available: false },
    { id: '1980s', label: '1980s', available: false },
  ];

  return (
    <div className="absolute left-4 top-1/2 transform -translate-y-1/2 space-y-4">
      {/* Period Selector */}
      <div className="bg-black/50 backdrop-blur-sm rounded-2xl p-3 space-y-2">
        <div className="flex items-center gap-2 mb-2 px-1">
          <Calendar className="w-4 h-4 text-white" />
          <span className="text-white text-xs font-medium">Time Period</span>
        </div>
        
        {periods.map((period) => (
          <Button
            key={period.id}
            onClick={() => period.available && onPeriodChange(period.id)}
            disabled={!period.available}
            className={`w-full text-xs px-3 py-2 rounded-lg transition-all ${
              selectedPeriod === period.id
                ? 'bg-blue-500 text-white'
                : period.available
                ? 'bg-white/20 hover:bg-white/30 text-white'
                : 'bg-gray-700/50 text-gray-500 cursor-not-allowed'
            }`}
          >
            {period.label}
          </Button>
        ))}
      </div>

      {/* Opacity Control */}
      {showOverlay && selectedPeriod && (
        <div className="bg-black/50 backdrop-blur-sm rounded-2xl p-4 space-y-3">
          <div className="flex items-center gap-2">
            <Eye className="w-4 h-4 text-white" />
            <span className="text-white text-xs font-medium">Opacity</span>
          </div>
          
          <div className="flex items-center gap-3">
            <span className="text-white text-xs">0%</span>
            <Slider
              value={[overlayOpacity * 100]}
              onValueChange={(value) => onOpacityChange(value[0] / 100)}
              min={0}
              max={100}
              step={5}
              className="flex-1"
            />
            <span className="text-white text-xs">100%</span>
          </div>
          
          <div className="text-center text-white text-sm font-medium">
            {Math.round(overlayOpacity * 100)}%
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="bg-black/50 backdrop-blur-sm rounded-2xl p-2 space-y-2">
        <Button
          onClick={onToggleOverlay}
          className="w-full bg-white/20 hover:bg-white/30 text-white text-xs px-3 py-2 rounded-lg"
        >
          {showOverlay ? <EyeOff className="w-4 h-4 mr-2" /> : <Eye className="w-4 h-4 mr-2" />}
          {showOverlay ? 'Hide' : 'Show'}
        </Button>
      </div>
    </div>
  );
}