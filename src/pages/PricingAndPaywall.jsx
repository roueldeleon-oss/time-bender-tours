import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check, Lock, Map, Camera, Users, Mic, Video, Gift, Accessibility, Building, Briefcase, Search, Sparkles, Heart } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { safeRedirectToLogin } from '../components/utils/SafeExternalUrl';

export default function PricingAndPaywall() {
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
      safeRedirectToLogin(base44.auth, window.location.href);
      return;
    }

    const updatedPacks = [...(user.unlocked_packs || []), packId];
    await base44.auth.updateMe({ unlocked_packs: updatedPacks });
    
    const updatedUser = await base44.auth.me();
    setUser(updatedUser);
  };

  const hasPack = (packId) => {
    return user?.unlocked_packs?.includes(packId) || false;
  };

  const categories = [
    { id: 'all', label: 'All Packs', icon: Sparkles },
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
      triggers: [
        'Pan map into neighborhood (≥10s dwell)',
        'After saving 3 POIs in same area',
        'Offline toggle near neighborhood'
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
      ],
      triggers: [
        'Family/Group toggle activated',
        'After finishing 1 free POI with high dwell',
        'Quest tab browsing'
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
      ],
      triggers: [
        'Near Midtown arts district',
        'After visiting High Museum',
        'Arts & culture interest tag'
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
      ],
      triggers: [
        'At POI detail page (≥8s dwell)',
        'Headphones connected',
        'Near Sweet Auburn district'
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
      ],
      triggers: [
        'At Ponce City Market',
        'BeltLine proximity',
        'After exploring POI'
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
      ],
      triggers: [
        'Near Fox Theatre',
        'Before/after show times',
        'Historic architecture interest'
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
      ],
      triggers: [
        'Geofence during con dates',
        'Calendar deep link',
        'Search: "Dragon Con"'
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
      ],
      triggers: [
        'Near Piedmont Park during festival',
        'Ticket holder verification',
        'Music festival calendar'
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
      ],
      triggers: [
        'Toggle "Future" filter',
        'Search for new projects',
        'Downtown/Midtown browsing'
      ]
    },

    // EXPERIENCE PACKS
    {
      id: 'pro_photo_pack',
      category: 'experience',
      name: 'Pro Photo Pack',
      price: 2.99,
      icon: <Camera className="w-8 h-8" />,
      tagline: 'Long-exposure ghost effects & Then/Now split-view',
      description: 'Professional photo tools including long-exposure mode and historical overlay compositor.',
      features: [
        'Long-exposure "ghost" mode',
        'Then/Now split-view compositor',
        'Live capture guidance',
        'Overlay alignment tools',
        'Map geo-stamp exports',
        'Postcard print upsell',
        'Pro gallery tagging',
        'Tripod detection'
      ],
      triggers: [
        'Camera open near photogenic POI',
        'Stable device / tripod detected',
        'Evening time (golden hour)'
      ]
    },
    {
      id: 'time_capsule_keepsake',
      category: 'experience',
      name: 'Time-Capsule Keepsake',
      price: 3.99,
      icon: <Video className="w-8 h-8" />,
      tagline: 'Auto-generated recap video with geo-stamps & era overlays',
      description: 'Turn your tour into a shareable video memory with music, maps, and historical overlays.',
      features: [
        'Auto-generated recap video',
        'Geo-stamp animations',
        'Era overlay effects',
        'Theme music selection',
        '16:9 and 9:16 formats',
        'Cloud backup link',
        'High-quality export',
        'Privacy-safe rendering'
      ],
      triggers: [
        'After completing a route',
        'After 5+ POIs in one day',
        'Tour completion screen'
      ]
    },
    {
      id: 'accessibility_plus',
      category: 'experience',
      name: 'Accessibility Enhancements Plus',
      price: 1.99,
      icon: <Accessibility className="w-8 h-8" />,
      tagline: 'High-contrast AR overlays & large-type maps',
      description: 'Premium accessibility features beyond our free core (captions, voiceover, step-free routes always free).',
      features: [
        'High-contrast AR overlays',
        'Large-type map mode',
        'Enhanced voiceover descriptions',
        'Haptic feedback options',
        'Persistent device profile',
        'Export preferences',
        'Priority support',
        'Core a11y always free'
      ],
      triggers: [
        'OS accessibility settings detected',
        'User toggles a11y in app',
        'Settings menu exploration'
      ],
      note: 'Critical accessibility features (captions, voiceover, step-free routes) are always FREE'
    },

    // SOCIAL & SHARING PACKS
    {
      id: 'friends_teams_mode',
      category: 'social',
      name: 'Friends & Teams Mode',
      price: 2.99,
      icon: <Users className="w-8 h-8" />,
      tagline: 'Live group progress & meet-at-midpoint routing',
      description: 'Tour with friends! See live locations, coordinate meetups, and compete on team leaderboards.',
      features: [
        'Live group progress map',
        'Meet-at-midpoint routing',
        'Team leaderboards',
        'QR/link invites',
        'Auto-reroute to friends',
        'Team stats & badges',
        'Photo prompts for groups',
        'Opt-in location sharing'
      ],
      triggers: [
        'Tap "Invite friends" on route',
        'Proximity of 2+ devices',
        'Group tour interest'
      ]
    },
    {
      id: 'creator_tip_jar',
      category: 'social',
      name: 'Creator Tip Jar + Unlockables',
      price: 0,
      priceLabel: 'Pay What You Want',
      icon: <Heart className="w-8 h-8" />,
      tagline: 'Support creators & unlock bonus content',
      description: 'Tip tour creators ($2/$5/$10) and unlock exclusive POIs, bonus audio, and behind-the-scenes content.',
      features: [
        'Flexible tipping ($2/$5/$10+)',
        'Unlock bonus POIs',
        'Behind-the-scenes audio',
        'Exclusive map layers',
        '"Supporter" badge',
        'Visible on creator pages',
        'Transparent rev share',
        'Refund policy protected'
      ],
      triggers: [
        'After completing creator tour (>80%)',
        'High rating given',
        'Creator profile view'
      ]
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
      ],
      triggers: [
        'Within 200m of partner',
        'Post-route completion',
        'POI detail page'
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
      triggers: [
        'Admin portal access',
        'Sales inquiry',
        'QR scan at corporate event'
      ],
      cta: 'Contact Sales',
      ctaLink: 'mailto:business@timebendertours.com'
    }
  ];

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
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Unlock Premium Features
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
            Enhance your Time Bender Tours experience with exclusive add-ons. Upsell in the moment of delight – never blocks core exploration.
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

        {/* Free Core Features Banner */}
        <Card className="bg-gradient-to-r from-green-600 to-teal-600 text-white mb-12">
          <CardContent className="py-8 text-center">
            <h2 className="text-2xl font-bold mb-2">Always Free: Core Features</h2>
            <p className="text-green-100 mb-4">
              3 free neighborhoods (Downtown, Midtown, Buckhead) • Camera basics • Safety & captions • Step-free routes • Voiceover support
            </p>
            <div className="flex justify-center gap-4 flex-wrap">
              <Badge className="bg-white text-green-700 px-4 py-2">Downtown</Badge>
              <Badge className="bg-white text-green-700 px-4 py-2">Midtown</Badge>
              <Badge className="bg-white text-green-700 px-4 py-2">Buckhead</Badge>
            </div>
          </CardContent>
        </Card>

        {/* Packs Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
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
                    
                    {/* Features List */}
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

                    {/* Entry Triggers */}
                    {pack.triggers && (
                      <div className="mb-4 bg-blue-50 rounded-lg p-3">
                        <h4 className="font-semibold text-gray-900 text-sm mb-2">When You'll See This:</h4>
                        <ul className="space-y-1">
                          {pack.triggers.map((trigger, i) => (
                            <li key={i} className="text-xs text-gray-700">
                              • {trigger}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Highlights (for specific packs) */}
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

                    {/* Note (for special packs) */}
                    {pack.note && (
                      <div className="mb-4 bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                        <p className="text-xs text-yellow-800">{pack.note}</p>
                      </div>
                    )}

                    {/* CTA Button */}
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

        {/* Guiding Principles */}
        <Card className="bg-gradient-to-r from-purple-600 to-pink-600 text-white mb-8">
          <CardContent className="py-8">
            <h2 className="text-2xl font-bold mb-4 text-center">Our Pricing Philosophy</h2>
            <div className="grid md:grid-cols-3 gap-6 text-center">
              <div>
                <div className="text-4xl mb-2">🎯</div>
                <h3 className="font-semibold mb-2">Never Block Core Features</h3>
                <p className="text-purple-100 text-sm">
                  Free exploration, safety features, and accessibility always included
                </p>
              </div>
              <div>
                <div className="text-4xl mb-2">✨</div>
                <h3 className="font-semibold mb-2">Upsell at Delight</h3>
                <p className="text-purple-100 text-sm">
                  Premium features appear when you're loving the experience
                </p>
              </div>
              <div>
                <div className="text-4xl mb-2">💎</div>
                <h3 className="font-semibold mb-2">One-Time Purchases</h3>
                <p className="text-purple-100 text-sm">
                  No subscriptions. Pay once, keep forever
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* FAQ Section */}
        <div className="mt-12 max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
            Frequently Asked Questions
          </h2>
          <div className="space-y-4">
            <Card>
              <CardContent className="pt-6">
                <h3 className="font-semibold text-gray-900 mb-2">Are these one-time purchases?</h3>
                <p className="text-gray-600">
                  Yes! All packs are one-time purchases. Once unlocked, you have lifetime access with no recurring fees.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <h3 className="font-semibold text-gray-900 mb-2">What's always free?</h3>
                <p className="text-gray-600">
                  Core exploration (3 neighborhoods), camera basics, all safety features, captions, voiceover, step-free routes, and basic maps are always free.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <h3 className="font-semibold text-gray-900 mb-2">Can I use packs offline?</h3>
                <p className="text-gray-600">
                  Yes! Once downloaded, all add-ons work offline with graceful retries when reconnected.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <h3 className="font-semibold text-gray-900 mb-2">Can I restore purchases on a new device?</h3>
                <p className="text-gray-600">
                  Absolutely. All purchases sync across devices when you log in with the same account.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <h3 className="font-semibold text-gray-900 mb-2">How does privacy work with these features?</h3>
                <p className="text-gray-600">
                  All features require clear consent for location, photos, and sharing. You control what's shared and with whom. <Link to={createPageUrl('PrivacyPolicy')} className="text-indigo-600 hover:underline">Read our full privacy policy</Link>.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}