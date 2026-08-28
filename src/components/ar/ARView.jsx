import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Camera, X, History, Layers, MapPin, Info } from 'lucide-react';
import AROverlay from './AROverlay';
import ARControls from './ARControls';

export default function ARView({ onClose, location, tourStop }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [stream, setStream] = useState(null);
  const streamRef = useRef(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState(tourStop?.then_image_url ? 'historical' : null);
  const [overlayOpacity, setOverlayOpacity] = useState(0.7);
  const [showOverlay, setShowOverlay] = useState(true);
  const [arAnchored, setArAnchored] = useState(false);
  const [deviceOrientation, setDeviceOrientation] = useState({ alpha: 0, beta: 0, gamma: 0 });

  useEffect(() => {
    startCamera();
    startOrientationTracking();
    
    return () => {
      stopCamera();
      stopOrientationTracking();
    };
  }, []);

  const startCamera = async () => {
    try {
      // Request camera with high resolution for better AR experience
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'environment',
          width: { ideal: 1920 },
          height: { ideal: 1080 }
        }
      });
      
      streamRef.current = mediaStream;
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        setStream(mediaStream);
        setIsStreaming(true);
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
      alert('Unable to access camera. Please ensure camera permissions are granted.');
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  };

  const startOrientationTracking = () => {
    if (window.DeviceOrientationEvent) {
      window.addEventListener('deviceorientation', handleOrientation);
    }
  };

  const stopOrientationTracking = () => {
    window.removeEventListener('deviceorientation', handleOrientation);
  };

  const handleOrientation = (event) => {
    setDeviceOrientation({
      alpha: event.alpha || 0,  // Z-axis rotation (compass)
      beta: event.beta || 0,    // X-axis rotation (front-to-back tilt)
      gamma: event.gamma || 0   // Y-axis rotation (left-to-right tilt)
    });
  };

  const handleAnchorAR = () => {
    // Simulate AR anchoring - in production, this would use ARKit/ARCore
    setArAnchored(true);
    setTimeout(() => {
      alert('AR anchor placed! Historical content is now locked to this location.');
    }, 500);
  };

  const toggleOverlay = () => {
    setShowOverlay(!showOverlay);
  };

  const captureSnapshot = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const video = videoRef.current;
    
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0);
    
    // Add overlay if visible
    if (showOverlay && selectedPeriod && tourStop?.then_image_url) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        ctx.globalAlpha = overlayOpacity;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        ctx.globalAlpha = 1;
        downloadSnapshot(canvas);
      };
      img.src = tourStop.then_image_url;
    } else {
      downloadSnapshot(canvas);
    }
  };

  const downloadSnapshot = (canvas) => {
    const link = document.createElement('a');
    link.download = `ar-capture-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black">
      {/* Camera View */}
      <div className="relative w-full h-full">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-full h-full object-cover"
        />
        
        {/* Hidden canvas for snapshots */}
        <canvas ref={canvasRef} className="hidden" />

        {/* AR Overlay Layer */}
        {isStreaming && showOverlay && selectedPeriod && (
          <AROverlay
            tourStop={tourStop}
            period={selectedPeriod}
            opacity={overlayOpacity}
            isAnchored={arAnchored}
            orientation={deviceOrientation}
          />
        )}

        {/* Top Controls */}
        <div className="absolute top-0 left-0 right-0 p-4 bg-gradient-to-b from-black/70 to-transparent">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 bg-black/50 backdrop-blur-sm rounded-full px-4 py-2">
                <Layers className="w-4 h-4 text-white" />
                <span className="text-white text-sm font-medium">AR View</span>
              </div>
              
              {arAnchored && (
                <div className="flex items-center gap-2 bg-green-500/80 backdrop-blur-sm rounded-full px-3 py-2">
                  <MapPin className="w-4 h-4 text-white" />
                  <span className="text-white text-xs font-medium">Anchored</span>
                </div>
              )}
            </div>
            
            <Button
              onClick={onClose}
              className="bg-black/50 hover:bg-black/70 backdrop-blur-sm text-white rounded-full w-10 h-10 p-0"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>

          {/* Location Info */}
          {tourStop && (
            <div className="mt-3 bg-black/50 backdrop-blur-sm rounded-2xl p-4">
              <h3 className="text-white font-semibold text-lg">{tourStop.stop_name}</h3>
              <p className="text-gray-300 text-sm mt-1">{tourStop.story_beat}</p>
            </div>
          )}
        </div>

        {/* AR Controls */}
        <ARControls
          selectedPeriod={selectedPeriod}
          onPeriodChange={setSelectedPeriod}
          overlayOpacity={overlayOpacity}
          onOpacityChange={setOverlayOpacity}
          showOverlay={showOverlay}
          onToggleOverlay={toggleOverlay}
          isAnchored={arAnchored}
          onAnchor={handleAnchorAR}
          tourStop={tourStop}
        />

        {/* Bottom Actions */}
        <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/70 to-transparent">
          <div className="flex items-center justify-center gap-6">
            <Button
              onClick={toggleOverlay}
              className="bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white rounded-full px-6 py-3"
            >
              <History className="w-5 h-5 mr-2" />
              {showOverlay ? 'Hide Overlay' : 'Show Overlay'}
            </Button>

            <Button
              onClick={captureSnapshot}
              className="bg-white hover:bg-gray-100 text-black rounded-full w-16 h-16 p-0 flex items-center justify-center shadow-lg"
            >
              <Camera className="w-7 h-7" />
            </Button>

            {!arAnchored && tourStop && (
              <Button
                onClick={handleAnchorAR}
                className="bg-blue-500/80 hover:bg-blue-600/80 backdrop-blur-sm text-white rounded-full px-6 py-3"
              >
                <MapPin className="w-5 h-5 mr-2" />
                Anchor AR
              </Button>
            )}
          </div>
        </div>

        {/* Orientation Debug (dev mode) */}
        {import.meta.env.DEV && (
          <div className="absolute top-20 right-4 bg-black/70 text-white text-xs p-2 rounded">
            <div>α: {deviceOrientation.alpha.toFixed(1)}°</div>
            <div>β: {deviceOrientation.beta.toFixed(1)}°</div>
            <div>γ: {deviceOrientation.gamma.toFixed(1)}°</div>
          </div>
        )}
      </div>
    </div>
  );
}