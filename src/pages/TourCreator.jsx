import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Plus, MapPin, Trash2, Save, Upload, X, Clock, Footprints } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import AITourAssistant from '../components/creator/AITourAssistant';
import SmartStopSuggestions from '../components/creator/SmartStopSuggestions';
import AITourBuilder from '../components/creator/AITourBuilder';
import AITourOptimizer from '../components/creator/AITourOptimizer';
import RouteDrawingTool from '../components/creator/RouteDrawingTool';
import LocationSearch from '../components/creator/LocationSearch';

const tourThemes = [
  { id: 'sports', name: 'Sports & Stadiums', color: 'bg-blue-100 text-blue-700' },
  { id: 'unusual_funny', name: 'Unusual/Funny', color: 'bg-yellow-100 text-yellow-700' },
  { id: 'food_beverage', name: 'Food & Beverage', color: 'bg-red-100 text-red-700' },
  { id: 'rooftop_lounges', name: 'Rooftop Lounges', color: 'bg-purple-100 text-purple-700' },
  { id: 'black_history', name: 'Black History', color: 'bg-green-100 text-green-700' },
  { id: 'historical', name: 'Historical', color: 'bg-orange-100 text-orange-700' },
  { id: 'nightlife', name: 'Nightlife', color: 'bg-pink-100 text-pink-700' }
];

export default function TourCreatorPage() {
  const [user, setUser] = useState(null);
  const [tourData, setTourData] = useState({
    title: '',
    description: '',
    theme: '',
    image_url: '',
    estimated_duration: { walk: '', bike: '', marta: '', drive: '' },
    total_distance_km: 0,
    is_active: true,
    is_step_free: false
  });
  const [stops, setStops] = useState([]);
  const [currentStop, setCurrentStop] = useState({
    stop_name: '',
    latitude: '',
    longitude: '',
    stop_type: 'poi',
    story_beat: '',
    did_you_know: '',
    photo_prompts: ['']
  });
  const [stopLocationName, setStopLocationName] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imagePreview, setImagePreview] = useState('');
  const [showAITools, setShowAITools] = useState(false);
  const [showAIAssistant, setShowAIAssistant] = useState(false);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const currentUser = await base44.auth.me(); // Updated to use base44.auth.me()
        setUser(currentUser);
        await base44.entities.AuditEvent.create({ // Updated to use base44.entities.AuditEvent
          event_name: 'page_view',
          user_email: currentUser.email,
          properties: { page: 'TourCreator' }
        });
      } catch (error) {
        console.log("User not logged in");
      }
    };
    fetchUser();
  }, []);

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('Image must be smaller than 5MB');
      return;
    }

    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file');
      return;
    }

    setUploadingImage(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file }); // Use base44 integration for file upload
      setTourData({ ...tourData, image_url: file_url });
      setImagePreview(URL.createObjectURL(file)); // Set image preview
    } catch (error) {
      console.error('Error uploading image:', error);
      alert('Failed to upload image. Please try again.');
    } finally {
      setUploadingImage(false);
    }
  };

  const removeImage = () => {
    setTourData({ ...tourData, image_url: '' });
    setImagePreview('');
  };

  const addStop = () => {
    if (currentStop.stop_name && currentStop.latitude && currentStop.longitude) {
      setStops([...stops, { ...currentStop, order: stops.length + 1 }]);
      setCurrentStop({
        stop_name: '',
        latitude: '',
        longitude: '',
        stop_type: 'poi',
        story_beat: '',
        did_you_know: '',
        photo_prompts: ['']
      });
      setStopLocationName('');
    } else {
      alert('Please enter a stop name and search for a location.');
    }
  };

  const removeStop = (index) => {
    setStops(stops.filter((_, i) => i !== index));
  };

  const handleAITourGenerated = (generatedData) => {
    setTourData({
      ...tourData,
      title: generatedData.title,
      description: generatedData.description,
      theme: generatedData.theme,
      estimated_duration: generatedData.estimated_duration
    });
    
    if (generatedData.stops) {
      setStops(generatedData.stops.map((stop, idx) => ({
        ...stop,
        order: idx + 1,
        latitude: stop.latitude?.toString() || '',
        longitude: stop.longitude?.toString() || '',
        photo_prompts: stop.photo_prompts || ['']
      })));
    }
    
    setShowAIAssistant(false);
  };

  const handleAddSuggestedStop = (stopData) => {
    setStops([...stops, {
      ...stopData,
      order: stops.length + 1,
      photo_prompts: ['']
    }]);
  };

  const handleRouteCreated = (waypoints) => {
    // Convert waypoints to stops
    const newStops = waypoints.map((point, idx) => ({
      stop_name: `Stop ${idx + 1}`,
      latitude: point.lat.toString(),
      longitude: point.lng.toString(),
      stop_type: 'poi',
      story_beat: '',
      did_you_know: '',
      photo_prompts: [''],
      order: idx + 1
    }));
    setStops(newStops);
  };

  const saveTour = async () => {
    if (!user) {
      alert('Please log in to create tours');
      return;
    }

    if (!tourData.title || stops.length === 0) {
      alert('Please add a title and at least one stop');
      return;
    }

    setIsCreating(true);
    try {
      // Create the tour
      const newTour = await base44.entities.Tour.create({ // Updated to use base44.entities.Tour
        ...tourData,
        tour_type: 'user_created',
        creator_name: user.full_name || user.email
      });

      // Auto-create or update CreatorProfile
      try {
        const existing = await base44.entities.CreatorProfile.filter({ user_id: user.id });
        if (existing.length === 0) {
          await base44.entities.CreatorProfile.create({
            user_id: user.id,
            display_name: user.full_name || user.email,
            tip_jar_enabled: true
          });
        }
      } catch (e) {
        console.warn('Could not create creator profile', e);
      }

      // Create all stops
      for (const stop of stops) {
        await base44.entities.TourStop.create({
          ...stop,
          tour_id: newTour.id,
          cluster: 'main'
        });
      }

      await base44.entities.AuditEvent.create({ // Updated to use base44.entities.AuditEvent
        event_name: 'tour_created',
        user_email: user.email,
        properties: {
          tour_id: newTour.id,
          theme: tourData.theme,
          stop_count: stops.length,
          has_image: !!tourData.image_url // Added has_image property
        }
      });

      // Redirect to tour complete page to encourage creator to add first rating
      window.location.href = createPageUrl(`TourComplete?tour_id=${newTour.id}`);

    } catch (error) {
      console.error('Error creating tour:', error);
      alert('Failed to create tour. Please try again.');
    } finally {
      setIsCreating(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-[#e0e0e0] p-6 flex items-center justify-center">
        <div className="neumorphic-card p-8 rounded-2xl text-center max-w-md">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Login Required</h2>
          <p className="text-gray-600 mb-6">You need to be logged in to create tours.</p>
          <Link to={createPageUrl('Home')}>
            <Button className="neumorphic-button bg-blue-500 text-white px-6 py-3 rounded-xl">
              Go to Home
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#e0e0e0] p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-4 mb-3">
            <Link to={createPageUrl('ToursDiscovery')}>
              <Button className="neumorphic-button-secondary bg-[#e0e0e0] text-gray-700 rounded-xl px-4 py-2 flex-shrink-0">
                <ArrowLeft className="w-4 h-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Create New Tour</h1>
              <p className="text-gray-600 text-sm">Share your favorite spots with the community</p>
            </div>
          </div>
          <div className="flex gap-2 flex-wrap">
            <Button
              onClick={() => setShowAIAssistant(!showAIAssistant)}
              className="neumorphic-button bg-purple-500 text-white px-5 py-2 rounded-xl hover:bg-purple-600 text-sm"
            >
              AI Assistant
            </Button>
            <Button
              onClick={() => setShowAITools(!showAITools)}
              className="neumorphic-button-secondary bg-[#e0e0e0] text-gray-700 px-5 py-2 rounded-xl text-sm"
            >
              {showAITools ? 'Hide Tools' : 'Advanced Tools'}
            </Button>
          </div>
        </div>

        {/* AI Assistant */}
        {showAIAssistant && (
          <div className="mb-6">
            <AITourAssistant onTourGenerated={handleAITourGenerated} />
          </div>
        )}

        {/* AI Tools Section */}
        {showAITools && (
          <div className="grid md:grid-cols-2 gap-6 mb-6">
            <AITourBuilder onTourGenerated={handleAITourGenerated} />
            <RouteDrawingTool onRouteCreated={handleRouteCreated} />
          </div>
        )}

        {/* Smart Suggestions */}
        {tourData.theme && stops.length > 0 && stops.length < 8 && (
          <div className="mb-6">
            <SmartStopSuggestions
              tourTheme={tourData.theme}
              existingStops={stops}
              onAddStop={handleAddSuggestedStop}
            />
          </div>
        )}

        {/* Tour Details */}
        <div className="neumorphic-card p-8 rounded-2xl mb-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Tour Details</h2>
          
          {/* Image Upload Section */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">Tour Cover Photo (Optional)</label>
            {imagePreview || tourData.image_url ? (
              <div className="relative w-full h-64 rounded-xl overflow-hidden neumorphic-feature-card mb-4">
                <img 
                  src={imagePreview || tourData.image_url} 
                  alt="Tour cover" 
                  className="w-full h-full object-cover"
                />
                <button
                  onClick={removeImage}
                  className="absolute top-3 right-3 neumorphic-button-secondary bg-red-50 text-red-600 hover:bg-red-100 p-2 rounded-xl"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-gray-400 transition-colors">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  id="tour-image-upload"
                  disabled={uploadingImage}
                />
                <label 
                  htmlFor="tour-image-upload" 
                  className="cursor-pointer flex flex-col items-center"
                >
                  {uploadingImage ? (
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
                  ) : (
                    <>
                      <Upload className="w-12 h-12 text-gray-400 mb-3" />
                      <span className="text-gray-600 font-medium mb-1">Click to upload tour photo</span>
                      <span className="text-sm text-gray-500">PNG, JPG up to 5MB</span>
                    </>
                  )}
                </label>
              </div>
            )}
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Tour Title</label>
              <Input
                value={tourData.title}
                onChange={(e) => setTourData({ ...tourData, title: e.target.value })}
                placeholder="e.g., Atlanta's Best Rooftop Views"
                className="neumorphic-input"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Theme</label>
              <Select
                value={tourData.theme}
                onValueChange={(value) => setTourData({ ...tourData, theme: value })}
              >
                <SelectTrigger className="neumorphic-input">
                  <SelectValue placeholder="Choose a theme" />
                </SelectTrigger>
                <SelectContent>
                  {tourThemes.map((theme) => (
                    <SelectItem key={theme.id} value={theme.id}>
                      {theme.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="mt-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <Textarea
              value={tourData.description}
              onChange={(e) => setTourData({ ...tourData, description: e.target.value })}
              placeholder="Describe what makes this tour special..."
              className="neumorphic-input h-24"
            />
          </div>

          {/* Estimated Durations */}
          <div className="mt-6">
            <label className="block text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
              <Clock className="w-4 h-4" /> Estimated Duration (optional)
            </label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[{key:'walk',label:'🚶 Walk'},{key:'bike',label:'🚴 Bike'},{key:'marta',label:'🚇 Transit'},{key:'drive',label:'🚗 Drive'}].map(m => (
                <div key={m.key}>
                  <label className="block text-xs text-gray-500 mb-1">{m.label}</label>
                  <Input
                    value={tourData.estimated_duration[m.key]}
                    onChange={(e) => setTourData({ ...tourData, estimated_duration: { ...tourData.estimated_duration, [m.key]: e.target.value } })}
                    placeholder="e.g. 1-2 hrs"
                    className="neumorphic-input text-sm"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 flex items-center gap-3">
            <button
              type="button"
              role="switch"
              aria-checked={tourData.is_step_free}
              onClick={() => setTourData({ ...tourData, is_step_free: !tourData.is_step_free })}
              className={'w-11 h-6 rounded-full transition-colors border-2 flex-shrink-0 ' + (tourData.is_step_free ? 'bg-green-500 border-green-600' : 'bg-white border-gray-400')}
            >
              <div className={'w-4 h-4 rounded-full shadow transition-transform mx-0.5 ' + (tourData.is_step_free ? 'bg-white translate-x-5' : 'bg-gray-400 translate-x-0')} />
            </button>
            <label className="text-sm font-medium text-gray-800 flex items-center gap-1 cursor-pointer">
              <Footprints className="w-4 h-4 text-green-600" /> Step-free / Wheelchair accessible route
            </label>
          </div>
        </div>

        {/* Add Stop Form */}
        <div className="neumorphic-card p-8 rounded-2xl mb-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Add Stop</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Stop Name</label>
              <Input
                value={currentStop.stop_name}
                onChange={(e) => setCurrentStop({ ...currentStop, stop_name: e.target.value })}
                placeholder="e.g., Ponce City Market"
                className="neumorphic-input"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Stop Type</label>
              <Select
                value={currentStop.stop_type}
                onValueChange={(value) => setCurrentStop({ ...currentStop, stop_type: value })}
              >
                <SelectTrigger className="neumorphic-input">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="poi">Point of Interest</SelectItem>
                  <SelectItem value="historic_context">Historical Context</SelectItem>
                  <SelectItem value="then_now_photo">Then/Now Photo</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="mt-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">Search Location</label>
            <LocationSearch
              placeholder="Search for this stop's address or place name..."
              onLocationSelected={(loc) => {
                setStopLocationName(loc.name);
                setCurrentStop(prev => ({ ...prev, latitude: loc.latitude.toString(), longitude: loc.longitude.toString() }));
              }}
            />
          </div>

          <div className="mt-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">Story / Description</label>
            <Textarea
              value={currentStop.story_beat}
              onChange={(e) => setCurrentStop({ ...currentStop, story_beat: e.target.value })}
              placeholder="What's special about this location?"
              className="neumorphic-input h-24"
            />
          </div>
          <div className="mt-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">Did You Know? (Optional)</label>
            <Input
              value={currentStop.did_you_know}
              onChange={(e) => setCurrentStop({ ...currentStop, did_you_know: e.target.value })}
              placeholder="An interesting fact about this location"
              className="neumorphic-input"
            />
          </div>
          <div className="mt-6">
            <Button
              onClick={addStop}
              className="neumorphic-button-green px-6 py-3 rounded-xl text-base font-semibold"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Stop
            </Button>
          </div>
        </div>

        {/* AI Optimizer */}
        {stops.length > 0 && tourData.title && (
          <div className="mb-6">
            <AITourOptimizer
              tour={tourData}
              stops={stops}
            />
          </div>
        )}

        {/* Stops List */}
        {stops.length > 0 && (
          <div className="neumorphic-card p-8 rounded-2xl mb-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Tour Stops ({stops.length})</h2>
            <div className="space-y-4">
              {stops.map((stop, index) => (
                <div key={index} className="neumorphic-feature-card p-4 rounded-xl">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <MapPin className="w-4 h-4 text-blue-500" />
                        <h3 className="font-semibold text-gray-800">{stop.stop_name}</h3>
                        <Badge className="bg-gray-100 text-gray-700 text-xs">
                          Stop {index + 1}
                        </Badge>
                      </div>
                      <p className="text-gray-600 text-sm">{stop.story_beat}</p>
                      <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                        {stop.latitude && stop.longitude && <span>📍 {parseFloat(stop.latitude).toFixed(4)}, {parseFloat(stop.longitude).toFixed(4)}</span>}
                        <span>🏷️ {stop.stop_type}</span>
                      </div>
                    </div>
                    <Button
                      onClick={() => removeStop(index)}
                      className="neumorphic-button-secondary bg-red-50 text-red-600 hover:bg-red-100 px-3 py-2 rounded-xl"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Save Tour */}
        <div className="text-center">
          <Button
            onClick={saveTour}
            disabled={isCreating || !tourData.title || stops.length === 0}
            className="neumorphic-button-blue px-8 py-4 rounded-2xl text-lg font-semibold disabled:opacity-50"
          >
            {isCreating ? (
              <>
                <div className="animate-spin w-5 h-5 mr-3 border-2 border-white border-t-transparent rounded-full"></div>
                Creating Tour...
              </>
            ) : (
              <>
                <Save className="w-5 h-5 mr-3" />
                Create Tour
              </>
            )}
          </Button>
          <p className="text-sm text-gray-500 mt-4">
            Your tour will be public and searchable by all users
          </p>
        </div>
      </div>
    </div>
  );
}