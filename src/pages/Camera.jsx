import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Camera, Loader2, MapPin, Clock, Sparkles, ArrowLeft, AlertCircle, Ghost, Layers, Check, ChevronDown } from 'lucide-react';
import { UploadFile, InvokeLLM, GenerateImage } from '@/integrations/Core';
import { Camera as NativeCamera, Platform } from '@/components/utils/NativePlugins';
import PermissionRequest from '@/components/utils/PermissionRequest';
import { InfoSpot } from '@/entities/InfoSpot';
import { User } from '@/entities/User';
import { AuditEvent } from '@/entities/AuditEvent';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Alert, AlertDescription } from '@/components/ui/alert';
import ProPackOffer from '../components/camera/ProPackOffer';
import ProPhotoToolsPaywall from '../components/camera/ProPhotoToolsPaywall';
import HauntedLensPaywall from '../components/camera/HauntedLensPaywall';
import ARView from '../components/ar/ARView';
import InfoSpotDirections from '../components/camera/InfoSpotDirections';

// Define a list of known landmarks with their coordinates and a radius
// The AI will prioritize identifying these if the user is nearby
const knownLandmarks = [
  {
    name: "Georgia State Capitol",
    latitude: 33.748995,
    longitude: -84.387982,
    radius_meters: 500, // Within 500 meters
    keywords: ["government", "gold dome", "capitol", "historic building", "Atlanta"]
  },
  {
    name: "World of Coca-Cola",
    latitude: 33.762909,
    longitude: -84.391583,
    radius_meters: 300,
    keywords: ["museum", "coke", "soda", "attraction", "downtown Atlanta"]
  },
  {
    name: "Georgia Aquarium",
    latitude: 33.763162,
    longitude: -84.393439,
    radius_meters: 300,
    keywords: ["aquarium", "fish", "ocean", "attraction", "downtown Atlanta"]
  },
  {
    name: "Centennial Olympic Park",
    latitude: 33.760775,
    longitude: -84.391782,
    radius_meters: 500,
    keywords: ["park", "olympics", "fountain", "public space", "downtown Atlanta"]
  },
  {
    name: "High Museum of Art",
    latitude: 33.790367,
    longitude: -84.385732,
    radius_meters: 400,
    keywords: ["museum", "art", "architecture", "Midtown Atlanta"]
  },
  {
    name: "Ponce City Market",
    latitude: 33.774900,
    longitude: -84.365800,
    radius_meters: 400,
    keywords: ["market", "food hall", "shopping", "historic building", "BeltLine"]
  },
  {
    name: "Piedmont Park",
    latitude: 33.787600,
    longitude: -84.375000,
    radius_meters: 700,
    keywords: ["park", "green space", "Midtown", "events", "lake"]
  },
  {
    name: "Fox Theatre",
    latitude: 33.769400,
    longitude: -84.385700,
    radius_meters: 200,
    keywords: ["theatre", "historic", "performance", "Moorish", "Midtown"]
  },
  {
    name: "Mercedes-Benz Stadium",
    latitude: 33.755400,
    longitude: -84.400900,
    radius_meters: 600,
    keywords: ["stadium", "sports", "falcons", "united FC", "events"]
  },
  {
    name: "King Center",
    latitude: 33.754700,
    longitude: -84.373200,
    radius_meters: 300,
    keywords: ["MLK", "civil rights", "history", "Ebenezer Baptist Church", "birth home"]
  },
];


export default function CameraPage() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState(''); // 'uploading' | 'analyzing' | 'saving'
  const cancelledRef = useRef(false);
  const [selectedPresets, setSelectedPresets] = useState(['Historical']);
  const [infospots, setInfospots] = useState([]);
  const [selectedInfospot, setSelectedInfospot] = useState(null);
  const [error, setError] = useState('');
  const [currentUser, setCurrentUser] = useState(null);
  const [hasProPack, setHasProPack] = useState(false);
  const [hasHauntedLens, setHasHauntedLens] = useState(false);
  const [proMode, setProMode] = useState(null);
  const [hauntedMode, setHauntedMode] = useState(false);
  const [showProPaywall, setShowProPaywall] = useState(false);
  const [showHauntedPaywall, setShowHauntedPaywall] = useState(false);
  const [selectedOverlay, setSelectedOverlay] = useState(null);
  const [selectedFilter, setSelectedFilter] = useState(null);
  const [ambianceSound, setAmbianceSound] = useState(null);
  const [showARView, setShowARView] = useState(false);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [nearbyTourStop, setNearbyTourStop] = useState(null);
  const [showCameraPermPrompt, setShowCameraPermPrompt] = useState(false);
  const [showLocationPermPrompt, setShowLocationPermPrompt] = useState(false);
  const [pendingCapture, setPendingCapture] = useState(null);


  const presets = ['Historical', 'Sports', 'Unusual/Funny', 'Restaurants & Bars', 'Events/Conventions'];

  // Haversine formula to calculate distance between two lat/lon points in meters
  const getDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371e3; // metres
    const φ1 = lat1 * Math.PI / 180; // φ, λ in radians
    const φ2 = lat2 * Math.PI / 180;
    const Δφ = (lat2 - lat1) * Math.PI / 180;
    const Δλ = (lon2 - lon1) * Math.PI / 180;

    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    const d = R * c; // in metres
    return d;
  };

  const handleImageCapture = async (file) => {
    if (!file) return;
    setIsProcessing(true);
    setError('');
    cancelledRef.current = false;

    // Start upload AND location fetch in parallel — don't wait for GPS before uploading
    const locationPromise = new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (pos) => resolve({ latitude: pos.coords.latitude, longitude: pos.coords.longitude }),
        () => resolve(null),
        { enableHighAccuracy: true, timeout: 5000, maximumAge: 30000 }
      );
    });

    setProcessingStep('uploading');
    const [{ file_url }, location] = await Promise.all([
      UploadFile({ file }),
      locationPromise
    ]);

    if (cancelledRef.current) return;
    await analyzeImage(file_url, location);
  };

  const analyzeImage = async (file_url, location) => {
    try {
      if (cancelledRef.current) return;
      // Step 2: Analyze
      setProcessingStep('analyzing');
      if (cancelledRef.current) return;
      const aiResult = await InvokeLLM({
        prompt: analysisPrompt,
        file_urls: [file_url],
        add_context_from_internet: false,
        response_json_schema: {
          type: "object",
          properties: {
            location_name: { type: "string" },
            description: { type: "string" },
            interesting_fact: { type: "string" },
            confidence: { type: "number" },
            category: { type: "string", enum: ["Historical", "Sports", "Unusual/Funny", "Restaurants & Bars", "Events/Conventions"] }
          },
          required: ["location_name", "description", "interesting_fact", "confidence", "category"]
        }
      });

      // VALIDATION FIX: Ensure the AI returned a valid result before proceeding.
      if (!aiResult || !aiResult.location_name || !aiResult.description || !aiResult.interesting_fact) {
        console.error('Invalid or incomplete response from AI:', aiResult);
        throw new Error("AI analysis failed to produce a valid result.");
      }

      if (cancelledRef.current) return;
      // Step 3: Generate historical image + save in parallel
      setProcessingStep('saving');
      const [newInfospot] = await Promise.all([
        InfoSpot.create({
          location_name: aiResult.location_name,
          description: aiResult.description,
          historical_content: aiResult.interesting_fact,
          category: aiResult.category || selectedPresets[0],
          image_url: file_url,
          historical_image_url: null, // placeholder, updated after image gen
          ai_confidence: aiResult.confidence,
          latitude: location?.latitude,
          longitude: location?.longitude
        }),
        GenerateImage({
          prompt: `A vintage sepia-toned historical photograph or illustration of ${aiResult.location_name} in Atlanta, Georgia. Aged photo style, 1920s-1950s era aesthetic, architectural details visible, nostalgic and authentic-looking.`
        }).then(async (histResult) => {
          const historical_image_url = histResult?.url || null;
          if (historical_image_url) {
            // We'll update after we have the ID — handled below
            return historical_image_url;
          }
        }).catch(() => null)
      ]).then(async ([spot, historical_image_url]) => {
        if (historical_image_url && spot?.id) {
          await InfoSpot.update(spot.id, { historical_image_url });
          return { ...spot, historical_image_url };
        }
        return spot;
      });
      const newInfospotFinal = newInfospot;

      AuditEvent.create({ event_name: 'infospot_created', user_email: currentUser?.email, properties: { categories: selectedPresets.join(','), confidence: aiResult.confidence, with_location: !!location } });

      setInfospots(prev => [newInfospotFinal, ...prev]);
      setSelectedInfospot(newInfospotFinal);
      
    } catch (error) {
      console.error('Error processing image:', error);
      let userErrorMessage = 'Unable to analyze the image. This could be due to a slow connection or server timeout. Please try again with a different image or check your internet connection.';
      if (error.message && error.message.includes("AI analysis failed")) {
        userErrorMessage = "The AI couldn't identify a location from this image. Please try a clearer picture or a different angle.";
      }
      setError(userErrorMessage);
    } finally {
      setIsProcessing(false);
      setProcessingStep('');
    }
  };


  const executeCapture = async (type) => {
    setSelectedInfospot(null);
    setError('');
    const result = type === 'camera'
      ? await NativeCamera.takePicture({ quality: 85 })
      : await NativeCamera.pickFromGallery({ quality: 85 });

    if (!result.success) {
      if (result.error && !result.error.toLowerCase().includes('cancel')) {
        setError('Could not access camera. Please check your permissions in Settings.');
      }
      return;
    }

    let file;
    if (result.file) {
      // Web fallback provides the File object directly
      file = result.file;
    } else {
      // Native: convert URI (webPath) to File
      const response = await fetch(result.uri);
      const blob = await response.blob();
      file = new File([blob], 'photo.jpg', { type: blob.type || 'image/jpeg' });
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Image too large. Please choose an image smaller than 5MB.');
      return;
    }
    handleImageCapture(file);
  };

  const handleCapture = async (type) => {
    if (Platform.isNative() && !sessionStorage.getItem('camera_perm_shown')) {
      setPendingCapture(type);
      setShowCameraPermPrompt(true);
      return;
    }
    await executeCapture(type);
  };

  const handleCameraPermGrant = async () => {
    sessionStorage.setItem('camera_perm_shown', '1');
    if (window.Capacitor?.Plugins?.Camera) {
      await window.Capacitor.Plugins.Camera.requestPermissions().catch(() => {});
    }
    const type = pendingCapture;
    setPendingCapture(null);
    setShowCameraPermPrompt(false);
    if (type) await executeCapture(type);
  };

  const handleLocationPermGrant = async () => {
    sessionStorage.setItem('location_perm_shown', '1');
    setShowLocationPermPrompt(false);
    navigator.geolocation.getCurrentPosition(
      (pos) => setCurrentLocation({ latitude: pos.coords.latitude, longitude: pos.coords.longitude }),
      () => {},
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleTryAgain = () => {
    setError('');
    handleCapture('camera');
  };

  const handleCancel = () => {
    cancelledRef.current = true;
    setIsProcessing(false);
    setProcessingStep('');
    setError('');
  };

  useEffect(() => {
    // Load existing infospots and user data
    const loadData = async () => {
      try {
        const user = await User.me();
        setCurrentUser(user);
        const packs = user.unlocked_packs || [];
        const isAdmin = user.role === 'admin';
        if (isAdmin || packs.includes('pro_photo_pack') || packs.includes('pro_photo_tools_v1')) {
          setHasProPack(true);
        }
        if (isAdmin || packs.includes('haunted_atl_lens') || packs.includes('haunted_atl_lens_v1')) {
          setHasHauntedLens(true);
        }
        AuditEvent.create({ event_name: 'page_view', user_email: user.email, properties: { page: 'Camera' } });
      } catch (error) {
        console.log("User not logged in, pro features are disabled.");
      }
      
      try {
        const spots = await InfoSpot.list('-created_date', 10);
        setInfospots(spots);
      } catch (error) {
        console.error('Error loading infospots:', error);
      }

      // Get current location — show pre-permission prompt on native (first time only)
      if (Platform.isNative() && !sessionStorage.getItem('location_perm_shown')) {
        setShowLocationPermPrompt(true);
      } else {
        navigator.geolocation.getCurrentPosition(
          (position) => setCurrentLocation({ latitude: position.coords.latitude, longitude: position.coords.longitude }),
          (error) => console.warn('Location access denied:', error)
        );
      }
      };
      loadData();
      }, []);

  const handleUnlockProPack = async () => {
    if (!currentUser) {
      return;
    }
    
    const updatedPacks = [...(currentUser.unlocked_packs || []), 'pro_photo_tools_v1'];
    await User.updateMe({ unlocked_packs: updatedPacks });
    setHasProPack(true);
    setShowProPaywall(false);
    
    await AuditEvent.create({ 
      event_name: 'pro_photo_purchase_success', 
      user_email: currentUser?.email, 
      properties: { pack: 'pro_photo_tools_v1' } 
    });
  };

  const handlePurchaseProTools = async () => {
    await AuditEvent.create({ 
      event_name: 'pro_photo_purchase_started', 
      user_email: currentUser?.email, 
      properties: { source: 'camera' } 
    });
    
    // In production, this would trigger IAP flow
    // For now, simulate purchase for admins/demo
    if (currentUser?.role === 'admin') {
      await handleUnlockProPack();
    } else {
      alert('Purchase flow would be triggered here. This requires IAP integration with iOS/Android stores.');
    }
  };

  const handleRestoreProTools = () => {
    alert('Restore purchase would check for existing receipts. This requires IAP integration.');
  };
  
  const handleUnlockHauntedLens = async () => {
    if (!currentUser) return;
    
    const updatedPacks = [...(currentUser.unlocked_packs || []), 'haunted_atl_lens_v1'];
    await User.updateMe({ unlocked_packs: updatedPacks });
    setHasHauntedLens(true);
    setShowHauntedPaywall(false);
    
    await AuditEvent.create({ 
      event_name: 'haunted_lens_purchase_success', 
      user_email: currentUser?.email, 
      properties: { pack: 'haunted_atl_lens_v1' } 
    });
  };

  const handlePurchaseHauntedLens = async () => {
    await AuditEvent.create({ 
      event_name: 'haunted_lens_paywall_viewed', 
      user_email: currentUser?.email, 
      properties: { source: 'camera' } 
    });
    
    // In production, this would trigger IAP flow
    if (currentUser?.role === 'admin') {
      await handleUnlockHauntedLens();
    } else {
      alert('Purchase flow would be triggered here. This requires IAP integration with iOS/Android stores.');
    }
  };

  const handleRestoreHauntedLens = () => {
    alert('Restore purchase would check for existing receipts. This requires IAP integration.');
  };

  const handleOpenARView = () => {
    if (!currentUser) {
      alert('Please log in to use AR features');
      return;
    }

    // Create a sample tour stop for AR demo
    const demoTourStop = {
      stop_name: selectedInfospot?.location_name || 'Historical Location',
      story_beat: selectedInfospot?.description || 'Experience history come to life',
      then_image_url: selectedInfospot?.image_url || 'https://i.imgur.com/u6g06g2.jpeg',
      did_you_know: selectedInfospot?.historical_content || 'This location has a rich history dating back decades.'
    };
    
    setNearbyTourStop(demoTourStop);
    setShowARView(true);
    
    AuditEvent.create({ 
      event_name: 'ar_view_opened', 
      user_email: currentUser?.email, 
      properties: { location: selectedInfospot?.location_name } 
    });
  };

  if (showARView) {
    return (
      <ARView
        onClose={() => setShowARView(false)}
        location={currentLocation}
        tourStop={nearbyTourStop}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#e0e0e0] p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Link to={createPageUrl('Home')}>
            <Button className="neumorphic-button-secondary bg-[#e0e0e0] text-gray-700 rounded-xl px-4 py-2">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Time Bender Camera</h1>
            <p className="text-gray-600">Discover the stories around you</p>
            <p className="text-xs text-amber-600 mt-1">📍 Our AI tour guide currently knows Atlanta best. More cities are coming soon.</p>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <Alert variant="destructive" className="mb-6 neumorphic-card border-red-200">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="flex justify-between items-center">
              <span>{error}</span>
              <Button 
                onClick={handleTryAgain}
                className="ml-4 neumorphic-button-secondary bg-red-50 text-red-700 px-4 py-2 rounded-xl text-sm"
              >
                Try Again
              </Button>
            </AlertDescription>
          </Alert>
        )}

        {/* Preset Selector */}
        <div className="neumorphic-card p-6 rounded-2xl mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800">Choose Your Discovery Mode</h3>
            <button
              onClick={() => setSelectedPresets(selectedPresets.length === presets.length ? ['Historical'] : [...presets])}
              className="text-sm text-blue-500 font-medium hover:text-blue-600 transition-colors"
            >
              {selectedPresets.length === presets.length ? 'Reset' : 'Select All'}
            </button>
          </div>
          <div className="flex flex-wrap gap-3">
            {presets.map((preset) => {
              const isActive = selectedPresets.includes(preset);
              return (
                <Button
                  key={preset}
                  onClick={() => {
                    if (isActive) {
                      if (selectedPresets.length === 1) return; // prevent empty
                      setSelectedPresets(selectedPresets.filter(p => p !== preset));
                    } else {
                      setSelectedPresets([...selectedPresets, preset]);
                    }
                  }}
                  className={`${
                    isActive
                      ? 'neumorphic-button bg-blue-500 text-white' 
                      : 'neumorphic-button-secondary bg-[#e0e0e0] text-gray-700'
                  } px-4 py-2 rounded-xl font-medium transition-all duration-300`}
                >
                  {isActive && <Check className="w-3 h-3 mr-1" />}
                  {preset}
                </Button>
              );
            })}
          </div>
          {selectedPresets.length > 1 && (
            <p className="text-xs text-gray-500 mt-3">{selectedPresets.length} modes active — AI will cover all selected topics</p>
          )}
        </div>

        {/* Scroll Guide Arrow */}
        {!isProcessing && (
          <div className="flex flex-col items-center gap-1 mb-2 animate-bounce">
            <p className="text-sm font-semibold text-blue-500">Now take a photo below</p>
            <ChevronDown className="w-6 h-6 text-blue-500" />
          </div>
        )}

        {/* AR View CTA */}
        {currentUser && selectedInfospot && (
          <div className="neumorphic-card p-6 rounded-2xl mb-6 bg-gradient-to-br from-blue-50 to-purple-50 border-2 border-blue-200">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
                <Layers className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-gray-800 mb-2">Experience AR View</h3>
                <p className="text-gray-600 text-sm mb-4">
                  See historical images overlaid on your live camera feed with augmented reality
                </p>
                <Button
                  onClick={handleOpenARView}
                  className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-xl font-medium"
                >
                  <Layers className="w-5 h-5 mr-2" />
                  Launch AR View
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Camera Interface */}
        <div id="capture-section" className="neumorphic-card p-8 rounded-2xl mb-6 text-center border-2 border-blue-300" style={{boxShadow: '0 0 0 4px rgba(59,130,246,0.15), 9px 9px 18px #bebebe, -9px -9px 18px #ffffff'}}>
          <div className="neumorphic-icon-container w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center">
            <Camera className="w-10 h-10 text-blue-500" />
          </div>
          
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Capture a Location</h2>
          <p className="text-gray-600 mb-2">
            Take a photo of a landmark, building, or area to discover its {selectedPresets.length === 1 ? selectedPresets[0].toLowerCase() : 'selected'} stories
          </p>
          <p className="text-xs text-amber-600 mb-4">📍 Our AI tour guide currently knows Atlanta best. More cities are coming soon.</p>
          <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 mb-6 text-left">
            <p className="text-xs text-amber-800 leading-relaxed">
              <span className="font-semibold">⚠️ AI Disclaimer:</span> Our AI does its best to identify locations and provide historical context, but results may not always be accurate. Please verify important details independently. Confidence scores are estimates only.
            </p>
          </div>

          {isProcessing ? (
            <div className="space-y-4">
              {/* Step progress */}
              <div className="flex items-center justify-center gap-2 mb-2">
                {['uploading', 'analyzing', 'saving'].map((step, i) => {
                  const steps = ['uploading', 'analyzing', 'saving'];
                  const currentIdx = steps.indexOf(processingStep);
                  const isDone = i < currentIdx;
                  const isActive = i === currentIdx;
                  return (
                    <div key={step} className="flex items-center gap-1">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                        isDone ? 'bg-green-500 text-white' :
                        isActive ? 'bg-blue-500 text-white' :
                        'bg-gray-300 text-gray-500'
                      }`}>
                        {isDone ? '✓' : i + 1}
                      </div>
                      <span className={`text-xs ${isActive ? 'text-blue-600 font-semibold' : 'text-gray-400'}`}>
                        {step.charAt(0).toUpperCase() + step.slice(1)}
                      </span>
                      {i < 2 && <div className={`w-6 h-0.5 ${isDone ? 'bg-green-400' : 'bg-gray-300'}`} />}
                    </div>
                  );
                })}
              </div>
              <div className="flex items-center justify-center gap-3">
                <Loader2 className="animate-spin w-6 h-6 text-blue-500" />
                <span className="text-gray-700 font-medium">
                  {processingStep === 'uploading' ? 'Uploading image...' :
                   processingStep === 'analyzing' ? 'AI is identifying location...' :
                   'Saving & generating historical view...'}
                </span>
              </div>
              <button
                onClick={handleCancel}
                className="text-sm text-red-500 underline hover:text-red-600 transition-colors"
              >
                Cancel
              </button>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button
                onClick={() => handleCapture('camera')}
                className="neumorphic-button-blue px-10 py-5 rounded-2xl text-xl font-bold flex items-center gap-3 w-full sm:w-auto justify-center"
              >
                <Camera className="w-6 h-6" />
                Take Photo
              </Button>
              <Button
                onClick={() => handleCapture('gallery')}
                className="neumorphic-button-secondary bg-[#e0e0e0] text-gray-700 px-8 py-4 rounded-2xl text-lg font-semibold transition-all duration-300 flex items-center gap-3"
              >
                <Layers className="w-6 h-6" />
                Choose from Gallery
              </Button>
            </div>
          )}
          
          <p className="text-xs text-gray-500 mt-4">
            For best results, allow location access and capture the entire front of the building.
          </p>
          <p className="text-xs text-amber-700 mt-2">
            ⚠️ AI identifications are best-effort estimates and may contain errors. Always verify with a secondary source.
          </p>
        </div>

        {/* Permission Pre-Prompts */}
        <PermissionRequest
          permissionType="camera"
          isOpen={showCameraPermPrompt}
          onClose={() => { setShowCameraPermPrompt(false); setPendingCapture(null); }}
          onGrant={handleCameraPermGrant}
          onDeny={() => { setShowCameraPermPrompt(false); setPendingCapture(null); }}
        />
        <PermissionRequest
          permissionType="location"
          isOpen={showLocationPermPrompt}
          onClose={() => { sessionStorage.setItem('location_perm_shown', '1'); setShowLocationPermPrompt(false); }}
          onGrant={handleLocationPermGrant}
          onDeny={() => { sessionStorage.setItem('location_perm_shown', '1'); setShowLocationPermPrompt(false); }}
        />

        {/* Pro Pack Offer */}
        {currentUser && !hasProPack && currentUser.role !== 'admin' && (
          <div className="my-6">
            <ProPackOffer onUnlock={handleUnlockProPack} />
          </div>
        )}

        {/* Add-on Teasers for Non-Unlocked Users */}
        {currentUser && currentUser.role !== 'admin' && (!hasProPack || !hasHauntedLens) && (
          <div className="space-y-4 mb-6">
            {!hasProPack && (
              <div className="neumorphic-card p-6 rounded-2xl border-2 border-purple-200">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                      <Camera className="w-6 h-6 text-purple-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-800">Pro Photo Tools</h3>
                      <p className="text-sm text-gray-600">Professional capture features</p>
                    </div>
                  </div>
                  <Badge className="bg-purple-600 text-white">$2.99</Badge>
                </div>

                <div className="grid grid-cols-2 gap-2 mb-4 text-sm text-gray-700">
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-green-500" />
                    Ghost Mode
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-green-500" />
                    Then/Now View
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-green-500" />
                    Capture Guidance
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-green-500" />
                    Geo-Stamps
                  </div>
                </div>

                <Button
                  onClick={() => setShowProPaywall(true)}
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-xl"
                >
                  Unlock Pro Tools
                </Button>
              </div>
            )}

            {!hasHauntedLens && (
              <div className="neumorphic-card p-6 rounded-2xl border-2 border-gray-700">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gray-800 rounded-full flex items-center justify-center">
                      <Ghost className="w-6 h-6 text-gray-300" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-800">Haunted ATL Lens</h3>
                      <p className="text-sm text-gray-600">Spooky effects & haunted spots</p>
                    </div>
                  </div>
                  <Badge className="bg-gray-800 text-white">$2.99</Badge>
                </div>

                <div className="grid grid-cols-2 gap-2 mb-4 text-sm text-gray-700">
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-green-500" />
                    Ghost Overlays
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-green-500" />
                    Vintage Filters
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-green-500" />
                    Eerie Sounds
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-green-500" />
                    Haunted Map
                  </div>
                </div>

                <Button
                  onClick={() => setShowHauntedPaywall(true)}
                  className="w-full bg-gray-800 hover:bg-gray-900 text-white py-3 rounded-xl"
                >
                  Unlock Haunted Lens
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Pro & Haunted Pack Features */}
        {(hasProPack || hasHauntedLens) && (
          <div className="neumorphic-card p-6 rounded-2xl mb-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-500" />
              Premium Camera Modes
            </h3>
            <p className="text-xs text-gray-500 mb-4 italic">✦ Effects apply when viewing a discovery below — tap any discovery to see it in action.</p>
          <div className="flex flex-wrap gap-3">
              {hasProPack && (
                <>
                  <button
                    onClick={() => setProMode(proMode === 'split-view' ? null : 'split-view')}
                    className={`flex flex-col items-start px-4 py-3 rounded-xl font-medium transition-all duration-300 border-2 ${
                      proMode === 'split-view'
                        ? 'bg-purple-500 text-white border-purple-600 shadow-inner'
                        : 'bg-[#e0e0e0] text-gray-700 border-gray-300 neumorphic-button-secondary'
                    }`}
                  >
                    <span>Then/Now Split-View</span>
                    <span className={`text-xs mt-0.5 font-semibold ${proMode === 'split-view' ? 'text-purple-100' : 'text-gray-400'}`}>
                      {proMode === 'split-view' ? '● ACTIVE' : '○ Tap to activate'}
                    </span>
                  </button>
                  <button
                    onClick={() => setProMode(proMode === 'ghost' ? null : 'ghost')}
                    className={`flex flex-col items-start px-4 py-3 rounded-xl font-medium transition-all duration-300 border-2 ${
                      proMode === 'ghost'
                        ? 'bg-purple-500 text-white border-purple-600 shadow-inner'
                        : 'bg-[#e0e0e0] text-gray-700 border-gray-300 neumorphic-button-secondary'
                    }`}
                  >
                    <span>Long-Exposure Ghost</span>
                    <span className={`text-xs mt-0.5 font-semibold ${proMode === 'ghost' ? 'text-purple-100' : 'text-gray-400'}`}>
                      {proMode === 'ghost' ? '● ACTIVE' : '○ Tap to activate'}
                    </span>
                  </button>
                </>
              )}
              {hasHauntedLens && (
                <button
                  onClick={() => {
                    setHauntedMode(!hauntedMode);
                    if (!hauntedMode) {
                      AuditEvent.create({ 
                        event_name: 'haunted_lens_effect_applied', 
                        user_email: currentUser?.email, 
                        properties: { effect_type: 'haunted_mode_toggle' } 
                      });
                    }
                  }}
                  className={`flex flex-col items-start px-4 py-3 rounded-xl font-medium transition-all duration-300 border-2 ${
                    hauntedMode
                      ? 'bg-gray-800 text-white border-gray-900 shadow-inner'
                      : 'bg-[#e0e0e0] text-gray-700 border-gray-300 neumorphic-button-secondary'
                  }`}
                >
                  <span className="flex items-center gap-2"><Ghost className="w-4 h-4"/> Haunted Mode</span>
                  <span className={`text-xs mt-0.5 font-semibold ${hauntedMode ? 'text-gray-300' : 'text-gray-400'}`}>
                    {hauntedMode ? '● ACTIVE' : '○ Tap to activate'}
                  </span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Pro Photo Tools Paywall Modal */}
        {showProPaywall && (
          <ProPhotoToolsPaywall
            onClose={() => setShowProPaywall(false)}
            onPurchase={handlePurchaseProTools}
            onRestore={handleRestoreProTools}
          />
        )}

        {/* Haunted Lens Paywall Modal */}
        {showHauntedPaywall && (
          <HauntedLensPaywall
            onClose={() => setShowHauntedPaywall(false)}
            onPurchase={handlePurchaseHauntedLens}
            onRestore={handleRestoreHauntedLens}
          />
        )}

        {/* InfoSpots History */}
        {infospots.length > 0 && (
          <div className="neumorphic-card p-6 rounded-2xl">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Your Discoveries ({infospots.length})</h3>
            <div className="grid gap-4">
              {infospots.map((spot) => {
                const isSelected = selectedInfospot?.id === spot.id;
                return (
                  <div
                    key={spot.id}
                    onClick={() => setSelectedInfospot(isSelected ? null : spot)}
                    className={`rounded-xl cursor-pointer transition-all duration-300 overflow-hidden ${
                      isSelected
                        ? 'ring-2 ring-blue-500 shadow-lg bg-blue-50'
                        : 'neumorphic-feature-card p-4'
                    }`}
                  >
                    {/* Collapsed header — always visible */}
                    <div className={`flex items-start justify-between ${isSelected ? 'p-4 border-b border-blue-100' : ''}`}>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          {isSelected && <div className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0"></div>}
                          <h4 className={`font-semibold ${isSelected ? 'text-blue-800 text-lg' : 'text-gray-800'}`}>{spot.location_name}</h4>
                        </div>
                        {!isSelected && (
                          <p className="text-gray-600 text-sm mt-1 line-clamp-2">{spot.description}</p>
                        )}
                        <div className="flex items-center gap-2 mt-2">
                          <Badge className={`text-xs px-2 py-1 rounded-full ${isSelected ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'}`}>
                            {spot.category}
                          </Badge>
                          <span className="text-xs text-gray-500">{spot.ai_confidence}% confidence</span>
                          {!isSelected && <span className="text-xs text-blue-500 ml-auto">Tap to expand ›</span>}
                          {isSelected && <span className="text-xs text-blue-600 ml-auto font-medium">▲ Tap to close</span>}
                        </div>
                      </div>
                    </div>

                    {/* Expanded detail — inline */}
                    {isSelected && (
                      <div className="p-4">
                        {spot.image_url && (
                          <div className={`relative w-full h-56 rounded-xl mb-4 overflow-hidden ${hauntedMode ? 'grayscale' : ''}`}>
                            {proMode === 'split-view' ? (
                                   <div className="relative flex h-full">
                                     <div className="w-1/2 h-full relative overflow-hidden">
                                       <img src={spot.historical_image_url || 'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=400'} alt="Historical view" className="w-full h-full object-cover sepia"/>
                                       <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-white text-xs text-center py-1 font-semibold tracking-wide">THEN</div>
                                     </div>
                                     <div className="w-1/2 h-full relative overflow-hidden">
                                       <img src={spot.image_url} alt="Now" className="w-full h-full object-cover"/>
                                       <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-white text-xs text-center py-1 font-semibold tracking-wide">NOW</div>
                                     </div>
                                     <div className="absolute inset-y-0 left-1/2 w-0.5 bg-white/80 shadow-lg"></div>
                                   </div>
                            ) : (
                              <>
                                <img src={spot.image_url} alt="Captured location" className="w-full h-full object-cover"/>
                                {proMode === 'ghost' && (
                                  <div className="absolute inset-0 pointer-events-none" style={{background: 'radial-gradient(ellipse at center, rgba(200,220,255,0.18) 0%, rgba(120,160,255,0.10) 60%, transparent 100%)', mixBlendMode: 'screen'}}>
                                    <div className="absolute inset-0" style={{backdropFilter: 'blur(0.5px)', opacity: 0.6}}></div>
                                    <div className="absolute inset-0 animate-pulse" style={{background: 'linear-gradient(135deg, rgba(180,210,255,0.12) 0%, transparent 50%, rgba(180,210,255,0.08) 100%)'}}></div>
                                  </div>
                                )}
                                {hauntedMode && (
                                  <>
                                    <div className="absolute inset-0 pointer-events-none" style={{background: 'linear-gradient(to bottom, rgba(20,0,40,0.35), rgba(60,10,10,0.25))', mixBlendMode: 'multiply'}}></div>
                                    <div className="absolute inset-0 pointer-events-none animate-pulse" style={{background: 'radial-gradient(ellipse at 70% 80%, rgba(100,20,20,0.3) 0%, transparent 60%)', mixBlendMode: 'screen'}}></div>
                                    <div className="absolute inset-0 pointer-events-none" style={{backgroundImage: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.04) 0px, transparent 1px, transparent 3px)', mixBlendMode: 'multiply'}}></div>
                                  </>
                                )}
                              </>
                            )}
                          </div>
                        )}
                        <div className="flex items-center gap-2 mb-2">
                          <MapPin className="w-4 h-4 text-red-500" />
                          <span className="font-semibold text-gray-800">{spot.location_name}</span>
                        </div>
                        <p className="text-gray-700 mb-4 leading-relaxed text-sm">{spot.description}</p>
                         <InfoSpotDirections
                           latitude={spot.latitude}
                           longitude={spot.longitude}
                           locationName={spot.location_name}
                         />
                         {spot.historical_content && (
                          <div className="bg-white/60 border border-blue-100 p-3 rounded-xl">
                            <div className="flex items-center gap-2 mb-2">
                              <Clock className="w-4 h-4 text-purple-500" />
                              <span className="font-semibold text-gray-800 text-sm">Interesting Fact</span>
                            </div>
                            <p className="text-gray-600 leading-relaxed text-sm">{spot.historical_content}</p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Demo Message */}
        {infospots.length === 0 && !isProcessing && (
          <div className="neumorphic-card p-6 rounded-2xl text-center">
            <p className="text-gray-600">
              No discoveries yet! Try taking a photo of a landmark or building to get started.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}