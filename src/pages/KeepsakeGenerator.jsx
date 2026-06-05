import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Video, Music, Sparkles, Download, Share2, Loader2, Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import TimeCapsulePaywall from '../components/keepsake/TimeCapsulePaywall';

const themes = [
  {
    id: 'theme_classic_modern',
    name: 'Classic Modern',
    description: 'Clean lines + contemporary music',
    icon: '✨'
  },
  {
    id: 'theme_noir_1920s',
    name: 'Noir 1920s',
    description: 'Vintage film + jazz soundtrack',
    icon: '🎬'
  },
  {
    id: 'theme_olympic_96',
    name: "ATL '96",
    description: 'Olympic-era postcard + retro funk',
    icon: '🏅'
  }
];

export default function KeepsakeGenerator() {
  const urlParams = new URLSearchParams(window.location.search);
  const tourId = urlParams.get('tour_id');
  
  const [user, setUser] = useState(null);
  const [hasKeepsake, setHasKeepsake] = useState(false);
  const [showPaywall, setShowPaywall] = useState(false);
  const [selectedTheme, setSelectedTheme] = useState('theme_classic_modern');
  const [selectedFormat, setSelectedFormat] = useState('9_16');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedVideo, setGeneratedVideo] = useState(null);

  const { data: tour } = useQuery({
    queryKey: ['tour', tourId],
    queryFn: async () => {
      const results = await base44.entities.Tour.filter({ id: tourId });
      return results[0] || null;
    },
    enabled: !!tourId
  });

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const currentUser = await base44.auth.me();
        setUser(currentUser);
        const packs = currentUser.unlocked_packs || [];
        if (packs.includes('time_capsule_keepsake_v1')) {
          setHasKeepsake(true);
        }
      } catch (error) {
        console.log("User not logged in");
      }
    };
    fetchUser();
  }, []);

  const handlePurchase = async () => {
    await base44.analytics.track({
      eventName: 'time_capsule_purchase_success',
      properties: { source: 'generator' }
    });

    if (user?.role === 'admin') {
      const updatedPacks = [...(user.unlocked_packs || []), 'time_capsule_keepsake_v1'];
      await base44.auth.updateMe({ unlocked_packs: updatedPacks });
      setHasKeepsake(true);
      setShowPaywall(false);
    } else {
      alert('Purchase flow would be triggered here. This requires IAP integration.');
    }
  };

  const handleRestore = () => {
    alert('Restore purchase would check for existing receipts. This requires IAP integration.');
  };

  const handleGenerate = async () => {
    if (!hasKeepsake) {
      setShowPaywall(true);
      await base44.analytics.track({
        eventName: 'time_capsule_paywall_viewed',
        properties: { source: 'generator' }
      });
      return;
    }

    setIsGenerating(true);

    await base44.analytics.track({
      eventName: 'time_capsule_generate_started',
      properties: { 
        aspect_ratio: selectedFormat, 
        theme_id: selectedTheme,
        tour_id: tourId 
      }
    });

    // Simulate generation (in production, this would be server-side)
    setTimeout(() => {
      const mockVideo = {
        id: `keep_${Date.now()}`,
        aspect_ratio: selectedFormat,
        theme_id: selectedTheme,
        video_url: 'https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        duration_s: 45,
        share_link: `https://tbt.app/k/keep_${Date.now()}`,
        created_at: new Date().toISOString()
      };

      setGeneratedVideo(mockVideo);
      setIsGenerating(false);

      base44.analytics.track({
        eventName: 'time_capsule_generate_completed',
        properties: { 
          duration_s: mockVideo.duration_s,
          aspect_ratio: selectedFormat 
        }
      });
    }, 3000);
  };

  const handleCopyShareLink = () => {
    if (generatedVideo?.share_link) {
      navigator.clipboard.writeText(generatedVideo.share_link);
      base44.analytics.track({
        eventName: 'time_capsule_share_link_copied',
        properties: { keepsake_id: generatedVideo.id }
      });
      alert('Share link copied to clipboard!');
    }
  };

  const handleExport = () => {
    base44.analytics.track({
      eventName: 'time_capsule_exported',
      properties: { aspect_ratio: selectedFormat }
    });
    alert('Export functionality would download the video file.');
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-6">
        <Card className="max-w-md">
          <CardContent className="pt-6 text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Login Required</h2>
            <p className="text-gray-600 mb-4">Please log in to create a keepsake.</p>
            <Button onClick={() => base44.auth.redirectToLogin()}>Log In</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-4xl mx-auto">
        <Link to={createPageUrl('ToursDiscovery')}>
          <Button variant="ghost" className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Tours
          </Button>
        </Link>

        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center">
                <Video className="w-6 h-6 text-indigo-600" />
              </div>
              <div>
                <CardTitle className="text-2xl font-bold text-gray-900">
                  Create Time-Capsule Keepsake
                </CardTitle>
                <p className="text-gray-600">
                  {tour?.title || 'Generate a recap video from your tour'}
                </p>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Theme Selection */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-600" />
                Choose Your Theme
              </h3>
              <div className="grid md:grid-cols-3 gap-4">
                {themes.map(theme => (
                  <button
                    key={theme.id}
                    onClick={() => setSelectedTheme(theme.id)}
                    className={`${
                      selectedTheme === theme.id
                        ? 'border-indigo-600 bg-indigo-50'
                        : 'border-gray-200 bg-white'
                    } border-2 rounded-lg p-4 text-left transition-all hover:shadow-md`}
                  >
                    <div className="text-3xl mb-2">{theme.icon}</div>
                    <h4 className="font-semibold text-gray-900">{theme.name}</h4>
                    <p className="text-sm text-gray-600">{theme.description}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Format Selection */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <Video className="w-5 h-5 text-indigo-600" />
                Choose Format
              </h3>
              <div className="grid md:grid-cols-2 gap-4">
                <button
                  onClick={() => setSelectedFormat('9_16')}
                  className={`${
                    selectedFormat === '9_16'
                      ? 'border-indigo-600 bg-indigo-50'
                      : 'border-gray-200 bg-white'
                  } border-2 rounded-lg p-4 text-left transition-all hover:shadow-md`}
                >
                  <h4 className="font-semibold text-gray-900">9:16 Story</h4>
                  <p className="text-sm text-gray-600">Perfect for Instagram/TikTok</p>
                </button>
                <button
                  onClick={() => setSelectedFormat('16_9')}
                  className={`${
                    selectedFormat === '16_9'
                      ? 'border-indigo-600 bg-indigo-50'
                      : 'border-gray-200 bg-white'
                  } border-2 rounded-lg p-4 text-left transition-all hover:shadow-md`}
                >
                  <h4 className="font-semibold text-gray-900">16:9 Landscape</h4>
                  <p className="text-sm text-gray-600">Great for YouTube/desktop</p>
                </button>
              </div>
            </div>

            {/* Generate Button */}
            {!generatedVideo && (
              <Button
                onClick={handleGenerate}
                disabled={isGenerating}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-6 text-lg font-semibold"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Generating Your Keepsake...
                  </>
                ) : (
                  <>
                    <Video className="w-5 h-5 mr-2" />
                    Generate Keepsake
                  </>
                )}
              </Button>
            )}

            {/* Generated Video Preview */}
            {generatedVideo && (
              <div className="bg-green-50 border-2 border-green-200 rounded-lg p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Check className="w-6 h-6 text-green-600" />
                  <h3 className="text-lg font-semibold text-green-900">
                    Your Keepsake is Ready!
                  </h3>
                </div>

                <div className="mb-4">
                  <video
                    controls
                    className="w-full rounded-lg"
                    src={generatedVideo.video_url}
                  />
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <Button
                    onClick={handleCopyShareLink}
                    variant="outline"
                    className="flex-1"
                  >
                    <Share2 className="w-4 h-4 mr-2" />
                    Copy Share Link
                  </Button>
                  <Button
                    onClick={handleExport}
                    className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Export Video
                  </Button>
                </div>

                <p className="text-xs text-gray-500 mt-4 text-center">
                  Share link: {generatedVideo.share_link}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {showPaywall && (
        <TimeCapsulePaywall
          onClose={() => setShowPaywall(false)}
          onPurchase={handlePurchase}
          onRestore={handleRestore}
        />
      )}
    </div>
  );
}