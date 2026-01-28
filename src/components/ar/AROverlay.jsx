import React from 'react';
import { Info } from 'lucide-react';

export default function AROverlay({ tourStop, period, opacity, isAnchored, orientation }) {
  if (!tourStop) return null;

  const getHistoricalImage = () => {
    if (period === 'historical' && tourStop.then_image_url) {
      return tourStop.then_image_url;
    }
    return null;
  };

  const historicalImage = getHistoricalImage();

  // Calculate transform based on device orientation for more realistic AR effect
  const getTransform = () => {
    if (!isAnchored) return 'translate(-50%, -50%)';
    
    // Apply subtle parallax based on orientation
    const offsetX = (orientation.gamma || 0) * 0.5;
    const offsetY = (orientation.beta || 0) * 0.3;
    
    return `translate(calc(-50% + ${offsetX}px), calc(-50% + ${offsetY}px))`;
  };

  return (
    <div className="absolute inset-0 pointer-events-none">
      {/* Historical Image Overlay */}
      {historicalImage && (
        <div
          className="absolute top-1/2 left-1/2 w-[90%] h-[70%] transition-all duration-300"
          style={{
            transform: getTransform(),
            opacity: opacity,
          }}
        >
          <img
            src={historicalImage}
            alt="Historical view"
            className="w-full h-full object-contain drop-shadow-2xl"
            style={{
              filter: 'brightness(1.1) contrast(1.05)',
              mixBlendMode: 'normal'
            }}
          />
          
          {/* Border frame for historical image */}
          <div className="absolute inset-0 border-4 border-white/30 rounded-lg pointer-events-none" />
          
          {/* Historical period label */}
          <div className="absolute top-2 left-2 bg-black/70 backdrop-blur-sm text-white text-xs px-3 py-1 rounded-full flex items-center gap-2">
            <Info className="w-3 h-3" />
            <span>Historical View</span>
          </div>
        </div>
      )}

      {/* AR Guidance Markers (when not anchored) */}
      {!isAnchored && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="relative">
            {/* Center crosshair */}
            <div className="w-12 h-12 border-2 border-blue-400 rounded-full animate-pulse">
              <div className="absolute top-1/2 left-1/2 w-6 h-0.5 bg-blue-400 transform -translate-x-1/2 -translate-y-1/2" />
              <div className="absolute top-1/2 left-1/2 w-0.5 h-6 bg-blue-400 transform -translate-x-1/2 -translate-y-1/2" />
            </div>
            
            {/* Instruction text */}
            <div className="absolute top-16 left-1/2 transform -translate-x-1/2 whitespace-nowrap bg-black/70 backdrop-blur-sm text-white text-sm px-4 py-2 rounded-full">
              Align camera with location
            </div>
          </div>
        </div>
      )}

      {/* Corner AR Markers (visual indicators) */}
      {isAnchored && (
        <>
          <div className="absolute top-4 left-4 w-8 h-8 border-l-2 border-t-2 border-green-400" />
          <div className="absolute top-4 right-4 w-8 h-8 border-r-2 border-t-2 border-green-400" />
          <div className="absolute bottom-4 left-4 w-8 h-8 border-l-2 border-b-2 border-green-400" />
          <div className="absolute bottom-4 right-4 w-8 h-8 border-r-2 border-b-2 border-green-400" />
        </>
      )}

      {/* Did You Know Fact (if available) */}
      {tourStop.did_you_know && isAnchored && (
        <div className="absolute bottom-24 left-4 right-4 bg-black/70 backdrop-blur-sm text-white p-4 rounded-2xl pointer-events-auto">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold text-sm mb-1">Did You Know?</h4>
              <p className="text-xs text-gray-300">{tourStop.did_you_know}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}