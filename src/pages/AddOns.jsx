import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check, Lock, Map, Camera, Users, Mic, Video, Gift, Accessibility, Building, Briefcase, Search, Sparkles, Heart, Ghost, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

const categories = [
  { id: 'all', label: 'All Add-Ons', icon: Sparkles },
  { id: 'content', label: 'Content Packs', icon: Map },
  { id: 'experience', label: 'Experience', icon: Camera },
  { id: 'social', label: 'Social & Sharing', icon: Users },
  { id: 'business', label: 'Business', icon: Briefcase }
];

const packs = [
  // CONTENT PACKS
  {
    id: 'neighborhoods_food_photo_pack',
    category: 'content',
    name: 'Neighborhoods: Food & Photo Pack',
    price: 2.99,
    icon: <Map className="w-8 h-8" />,
    tagline: 'Hyper-local curation across 22 Atlanta neighborhoods',
    description: 'Unlock curated POIs with short, optimized routes + offline data for exploring Atlanta like a local.',
    features: [
      'Access to all 22 neighborhood tours',
      '330+ curated points of interest',
      'Family-friendly routes (8 stops each)',
      'Nightlife routes (8 stops each)',
      'Photo tips for every location',
      'Transportation guidance per POI',
      'Google Maps integration',
      'Vision AI photo matching',
      'Offline maps & data'
    ],
    highlights: [
      'Grant Park & Zoo Atlanta',
      'Virginia Highland dining',
      'Ponce City Market',
      'Sweet Auburn history',
      'BeltLine trail access',
      'Decatur Square',
      'Buckhead shopping',
      'Old Fourth Ward murals',
      'Westside Provisions',
      'And 13 more neighborhoods!'
    ]
  },
  {
    id: 'scavenger_quest_pack_downtown',
    category: 'content',
    name: 'Scavenger Quest: Downtown Mysteries',
    price: 1.99,
    icon: <Search className="w-8 h-8" />,
    tagline: 'Time-travel riddles with unlockable badges',
    description: 'Solve 5 historical riddles across Downtown Atlanta. Perfect for families and groups!',
    features: [
      '5 time-travel riddles',
      'Unlockable badges & rewards',
      'Family-friendly difficulty',
      'Hint system (limited per quest)',
      'Confetti micro-moments',
      'Lore snippets at each stop',
      'Shareable completion card',
      'Discount on next quest'
    ]
  },
  {
    id: 'scavenger_quest_pack_midtown',
    category: 'content',
    name: 'Scavenger Quest: Midtown Arts Trail',
    price: 1.99,
    icon: <Search className="w-8 h-8" />,
    tagline: 'Discover hidden art installations and cultural gems',
    description: 'Navigate through Midtown\'s art scene with creative challenges and artistic discoveries.',
    features: [
      '5 art-focused riddles',
      'Photo challenges',
      'Artist backstories',
      'Museum tie-ins',
      'Badge: "Art Detective"',
      'Hint system included',
      'Shareable gallery card'
    ]
  },
  {
    id: 'audio_story_mlk',
    category: 'content',
    name: 'Audio Story: MLK Birth Home',
    price: 1.49,
    icon: <Mic className="w-8 h-8" />,
    tagline: '5-minute immersive documentary with ambient sound',
    description: 'Professional narration with historical context and neighborhood sounds from the 1920s-60s.',
    features: [
      '5-minute micro-documentary',
      'Ambient historical sounds',
      'Lock screen controls',
      'Save for later option',
      'Auto-captioning included',
      'Mono mix available',
      'Related shorts recommendations'
    ]
  },
  {
    id: 'audio_story_ponce',
    category: 'content',
    name: 'Audio Story: Ponce City Market Rooftop',
    price: 0.99,
    icon: <Mic className="w-8 h-8" />,
    tagline: '3-minute journey from Sears warehouse to urban hub',
    description: 'The transformation of Atlanta\'s iconic industrial complex told through voices and archival audio.',
    features: [
      '3-minute story',
      'Archival radio clips',
      'Modern transformation narrative',
      'Save & replay anytime',
      'Captioning always on',
      'Quiet mode toggle'
    ]
  },
  {
    id: 'audio_story_fox',
    category: 'content',
    name: 'Audio Story: The Fox Theatre',
    price: 1.49,
    icon: <Mic className="w-8 h-8" />,
    tagline: '4-minute tale of saving Atlanta\'s grand movie palace',
    description: 'How a community rallied to save this Moorish masterpiece from demolition.',
    features: [
      '4-minute documentary',
      'Community voices',
      'Architectural details',
      'Behind-the-scenes access',
      'Full captioning',
      'Related venue stories'
    ]
  },
  {
    id: 'festival_pack_dragoncon',
    category: 'content',
    name: 'Festival Pack: Dragon Con Navigator',
    price: 3.99,
    icon: <Building className="w-8 h-8" />,
    tagline: 'Survive the con with wayfinding, food, and late-night eats',
    description: 'Pop-up maps, walk times between hotels, nearby restaurants, and photo spot recommendations.',
    features: [
      'Hotel/hall wayfinding',
      'Walk time estimates',
      'Late-night food map',
      'Photo spot recommendations',
      'Session tracking',
      'Real-time crowd notices',
      'Accessible routing',
      'Daily recap stickers'
    ]
  },
  {
    id: 'festival_pack_music_midtown',
    category: 'content',
    name: 'Festival Pack: Music Midtown Guide',
    price: 2.99,
    icon: <Building className="w-8 h-8" />,
    tagline: 'Stage schedules, meet-up points, and nearby amenities',
    description: 'Navigate Piedmont Park stages, find friends, and discover nearby spots for food and rest.',
    features: [
      'Stage location maps',
      'Set time notifications',
      'Meet-at-midpoint routing',
      'Nearby food & restrooms',
      'Accessibility info',
      'Day-of updates',
      'Fest survival badge'
    ]
  },
  {
    id: 'future_city_pack',
    category: 'content',
    name: '"Future of the City" Pack',
    price: 2.99,
    icon: <Building className="w-8 h-8" />,
    tagline: 'Approved development visualizations & skyline changes',
    description: 'See what Atlanta will look like in 5-10 years with 3D mockups, timelines, and transit updates.',
    features: [
      'Future skyline overlays',
      '3D development mockups',
      'Transit expansion plans',
      'Timeline visualizations',
      'Deep links to city docs',
      'Partner project info',
      'Source attribution',
      '"Future Explorer" badge'
    ]
  },

  // EXPERIENCE PACKS
  {
    id: 'pro_photo_tools_v1',
    category: 'experience',
    name: 'Pro Photo Tools',
    price: 2.99,
    icon: <Camera className="w-8 h-8" />,
    tagline: 'Capture Then/Now moments like a pro',
    description: 'Professional photo tools for capturing historical comparisons and long-exposure effects.',
    features: [
      'Ghost Mode long-exposure',
      'Then/Now split-view compositor',
      'Live capture guidance & alignment tools',
      'Geo-stamped exports for your map',
      'Overlay alignment tools',
      'Postcard print upsell'
    ]
  },
  {
    id: 'haunted_atl_lens_v1',
    category: 'experience',
    name: 'Haunted ATL Lens',
    price: 2.99,
    icon: <Ghost className="w-8 h-8" />,
    tagline: 'Spooky overlays + eerie effects for Atlanta\'s haunted spots',
    description: 'Transform your photos with ghost overlays, vintage sepia filters, and eerie sounds at Atlanta\'s most haunted locations.',
    features: [
      'Ghost overlays + creepy textures',
      'Vintage sepia + haunted noir filters',
      'Eerie ambiance sounds while you shoot',
      'Haunted location marker layer on the map',
      'Social media export with effects',
      'Halloween special content (seasonal)'
    ]
  },
  {
    id: 'time_capsule_keepsake_v1',
    category: 'experience',
    name: 'Time-Capsule Keepsake',
    price: 2.99,
    icon: <Video className="w-8 h-8" />,
    tagline: 'Auto-generate a tour recap video with geo-stamps + era overlays',
    description: 'Turn your tour into a shareable video memory with animated geo-stamps, route maps, theme music, and historical overlays.',
    features: [
      'Instant recap video from your tour',
      'Animated geo-stamps + route map moments',
      'Era overlays + theme music selection',
      'Export in 16:9 or 9:16 + cloud backup link',
      'High-quality export',
      'Privacy-safe rendering'
    ]
  },
  {
    id: 'accessibility_enhancements_plus_v1',
    category: 'experience',
    name: 'Accessibility Enhancements Plus',
    price: 0.99,
    icon: <Accessibility className="w-8 h-8" />,
    tagline: 'Advanced accessibility features for an inclusive tour experience',
    description: 'Enhanced voiceover descriptions, high-contrast AR overlays, large-type maps, and customizable haptic feedback.',
    features: [
      'High-contrast AR overlays',
      'Large-type map mode',
      'Enhanced voiceover descriptions',
      'Haptic feedback options',
      'Persistent accessibility profile',
      'Export/import preferences'
    ],
    note: 'Core accessibility (captions, standard voiceover, step-free routes) always free'
  },

  // SOCIAL & SHARING PACKS
  {
    id: 'friends_teams_mode_v1',
    category: 'social',
    name: 'Friends & Teams Mode',
    price: 2.99,
    icon: <Users className="w-8 h-8" />,
    tagline: 'Live group progress & meet-at-midpoint routing',
    description: 'Tour together with live progress, meet-at-midpoint routing, and team leaderboards. Invite with a link or QR and keep everyone synced.',
    features: [
      'Live group progress map',
      'Meet-at-midpoint routing',
      'Team leaderboards',
      'QR/link invites',
      'Auto-reroute to friends',
      'Team stats & badges',
      'Photo prompts for groups',
      'Opt-in location sharing'
    ]
  },
  {
    id: 'creator_tip_jar_unlockables_v1',
    category: 'social',
    name: 'Creator Tip Jar + Unlockables',
    price: 2.99,
    icon: <Heart className="w-8 h-8" />,
    tagline: 'Support creators & unlock bonus content',
    description: 'Tip tour creators and unlock bonus POIs, behind-the-scenes audio, and exclusive map layers.',
    features: [
      'Flexible tipping ($2/$5/$10)',
      'Unlock bonus POIs',
      'Behind-the-scenes audio',
      'Exclusive map layers',
      '"Supporter" badge',
      'Visible on creator pages',
      'Transparent rev share',
      'Refund policy protected'
    ],
    note: 'Enables tipping system. Actual tips are separate purchases that go to creators.'
  },
  {
    id: 'local_perks',
    category: 'social',
    name: 'Local Perks Tie-ins',
    price: 0,
    priceLabel: 'Free with Partners',
    icon: <Gift className="w-8 h-8" />,
    tagline: 'Coffee flights, museum discounts, cocktail deals',
    description: 'Redeem exclusive discounts at partner merchants near your tour stops (affiliate partnerships).',
    features: [
      '15-25% partner discounts',
      'QR code redemption',
      'Nearby merchant alerts',
      'Post-route offers',
      'Reservation links',
      'Rate merchant system',
      'Wallet stamp collection',
      'Clear sponsorship labels'
    ]
  },

  // BUSINESS PACKS
  {
    id: 'corporate_whitelabel',
    category: 'business',
    name: 'Corporate/Event White-Label',
    price: 0,
    priceLabel: 'Contact Sales',
    icon: <Briefcase className="w-8 h-8" />,
    tagline: 'Branded routes, join-by-QR, analytics dashboard',
    description: 'Custom branded tours for corporate events, conferences, and team building with full analytics.',
    features: [
      'Branded landing pages',
      'Custom route creation',
      'QR code check-in',
      'SSO integration',
      'Live analytics dashboard',
      'Team challenges',
      'Event badges',
      'Admin web console',
      'KPI tracking',
      'Export reports',
      'Data retention SLA',
      'GDPR/CCPA compliant'
    ],
    cta: 'Contact Sales',
    ctaLink: 'mailto:business@timebendertours.com'
  }
];

export default function AddOnsPage() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');

  useEffect(() => {
    base44.auth.me()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const handleUnlock = async (packId) => {
    if (!user) {
      base44.auth.redirectToLogin(window.location.href);
      return;
    }

    const updatedPacks = [...(user.unlocked_packs || []), packId];
    await base44.auth.updateMe({ unlocked_packs: updatedPacks });
    
    const updatedUser = await base44.auth.me();
    setUser(updatedUser);
  };

  const hasPack = (packId) => {
    return user?.role === 'admin' || user?.unlocked_packs?.includes(packId) || false;
  };

  const filteredPacks = selectedCategory === 'all' 
    ? packs 
    : packs.filter(p => p.category === selectedCategory);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-indigo-50 py-12 px-6">
      <div className="max-w-7xl mx-auto">
        {/* Back Button */}
        <Link to={createPageUrl('ToursDiscovery')}>
          <Button variant="ghost" className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Tours
          </Button>
        </Link>

        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Premium Add-Ons
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
            Enhance your Time Bender Tours experience with exclusive features and content packs.
          </p>
          
          {/* Category Filter */}
          <div className="flex flex-wrap justify-center gap-3 mb-8">
            {categories.map((cat) => {
              const Icon = cat.icon;
              return (
                <Button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  variant={selectedCategory === cat.id ? 'default' : 'outline'}
                  className="flex items-center gap-2"
                >
                  <Icon className="w-4 h-4" />
                  {cat.label}
                </Button>
              );
            })}
          </div>
        </div>

        {/* Packs Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredPacks.map((pack, index) => {
            const unlocked = hasPack(pack.id);
            const isFree = pack.price === 0;
            
            return (
              <motion.div
                key={pack.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className={`h-full ${unlocked ? 'border-green-500 border-2' : 'border-gray-200'} shadow-lg hover:shadow-xl transition-all`}>
                  <CardHeader className="text-center pb-4">
                    <div className={`mx-auto w-16 h-16 rounded-full flex items-center justify-center mb-4 ${
                      unlocked ? 'bg-green-100 text-green-600' : 'bg-indigo-100 text-indigo-600'
                    }`}>
                      {unlocked ? <Check className="w-8 h-8" /> : pack.icon}
                    </div>
                    <CardTitle className="text-xl font-bold text-gray-900 mb-2">
                      {pack.name}
                    </CardTitle>
                    <p className="text-sm text-indigo-600 font-semibold mb-2">{pack.tagline}</p>
                    <div className="mt-3">
                      {unlocked ? (
                        <Badge className="bg-green-500 text-white px-6 py-2 text-lg">
                          ✓ Unlocked
                        </Badge>
                      ) : (
                        <div className="text-3xl font-bold text-indigo-600">
                          {isFree ? (
                            <Badge className="text-lg px-4 py-2">{pack.priceLabel}</Badge>
                          ) : (
                            <>
                              ${pack.price}
                              <span className="text-sm text-gray-500 ml-2">one-time</span>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  </CardHeader>
                  
                  <CardContent>
                    <p className="text-gray-700 mb-4">{pack.description}</p>
                    
                    <div className="mb-4">
                      <h3 className="font-semibold text-gray-900 mb-3">What's Included:</h3>
                      <ul className="space-y-2">
                        {pack.features.slice(0, 6).map((feature, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <Check className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                            <span className="text-gray-700 text-sm">{feature}</span>
                          </li>
                        ))}
                        {pack.features.length > 6 && (
                          <li className="text-sm text-gray-500 pl-7">
                            + {pack.features.length - 6} more features
                          </li>
                        )}
                      </ul>
                    </div>

                    {pack.highlights && (
                      <div className="mb-4 bg-indigo-50 rounded-lg p-3">
                        <h4 className="font-semibold text-gray-900 text-sm mb-2">Featured:</h4>
                        <div className="grid grid-cols-2 gap-1 text-xs text-gray-700">
                          {pack.highlights.slice(0, 6).map((highlight, i) => (
                            <div key={i}>• {highlight}</div>
                          ))}
                        </div>
                      </div>
                    )}

                    {pack.note && (
                      <div className="mb-4 bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                        <p className="text-xs text-yellow-800">{pack.note}</p>
                      </div>
                    )}

                    {!unlocked && (
                      <>
                        {pack.cta ? (
                          <a href={pack.ctaLink} target="_blank" rel="noopener noreferrer">
                            <Button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-6 text-lg">
                              {pack.cta}
                            </Button>
                          </a>
                        ) : isFree ? (
                          <Button
                            onClick={() => handleUnlock(pack.id)}
                            className="w-full bg-green-600 hover:bg-green-700 text-white py-6 text-lg"
                          >
                            Activate Free
                          </Button>
                        ) : (
                          <Button
                            onClick={() => handleUnlock(pack.id)}
                            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-6 text-lg"
                          >
                            <Lock className="w-5 h-5 mr-2" />
                            Unlock for ${pack.price}
                          </Button>
                        )}
                      </>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}