import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check, ArrowLeft, Map, Camera, Ghost, Video, Accessibility, Users, Heart, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import CheckoutButton from '../components/checkout/CheckoutButton';

const products = [
  {
    id: 'bundle',
    sku: 'bundle_premium_neighborhood_pack',
    name: 'Premium Neighborhood Pack',
    price: 4.99,
    icon: <Map className="w-12 h-12" />,
    tagline: '7 Premium Atlanta Neighborhood Tours',
    description: 'Unlock exclusive access to Sweet Auburn, South Downtown, Candler Park, Castleberry Hill, Atlanta University Center, Little Five Points, and Summerhill.',
    features: [
      'Sweet Auburn historical tour',
      'South Downtown exploration',
      'Candler Park cultural walk',
      'Castleberry Hill art district',
      'Atlanta University Center (West End)',
      'Little Five Points counterculture',
      'Summerhill neighborhood tour',
      'Offline access for all tours',
      'Premium audio narration',
      'Exclusive historical content'
    ],
    popular: true
  },
  {
    id: 'pro_photo',
    sku: 'addon_pro_photo_tools',
    name: 'Professional Photo Tools',
    price: 2.99,
    icon: <Camera className="w-12 h-12" />,
    tagline: 'Advanced Camera Features',
    description: 'Professional photography tools for capturing stunning then/now comparisons and long-exposure effects.',
    features: [
      'Long-exposure ghost mode',
      'Then/Now split-view compositor',
      'Live alignment guidance',
      'Geo-stamped photo exports',
      'Overlay alignment tools',
      'Professional-grade filters'
    ]
  },
  {
    id: 'haunted',
    sku: 'addon_haunted_atl_lens',
    name: 'Haunted ATL Lens',
    price: 2.99,
    icon: <Ghost className="w-12 h-12" />,
    tagline: 'Spooky AR Overlays',
    description: 'Transform your tours with ghost overlays, vintage filters, and eerie sound effects at Atlanta\'s haunted locations.',
    features: [
      'Ghost overlays & textures',
      'Vintage sepia filters',
      'Eerie ambient sounds',
      'Haunted location markers',
      'Social media exports',
      'Halloween special content'
    ]
  },
  {
    id: 'keepsake',
    sku: 'addon_time_capsule_keepsake',
    name: 'Time-Capsule Keepsake',
    price: 2.99,
    icon: <Video className="w-12 h-12" />,
    tagline: 'Auto Recap Videos',
    description: 'Automatically generate shareable recap videos of your tours with geo-stamps, route maps, and theme music.',
    features: [
      'Instant recap video generation',
      'Animated geo-stamps',
      'Route map visualizations',
      'Era overlays & theme music',
      'Multiple export formats (16:9, 9:16)',
      'Cloud backup links'
    ]
  },
  {
    id: 'accessibility',
    sku: 'addon_accessibility_plus',
    name: 'Accessibility Enhancements Plus',
    price: 2.99,
    icon: <Accessibility className="w-12 h-12" />,
    tagline: 'Enhanced Accessibility',
    description: 'Advanced accessibility features including high-contrast AR, large-type maps, and enhanced voiceover.',
    features: [
      'High-contrast AR overlays',
      'Large-type map mode',
      'Enhanced voiceover descriptions',
      'Customizable haptic feedback',
      'Persistent accessibility profiles',
      'Export/import preferences'
    ]
  },
  {
    id: 'friends',
    sku: 'addon_friends_teams_mode',
    name: 'Friends & Teams Mode',
    price: 2.99,
    icon: <Users className="w-12 h-12" />,
    tagline: 'Group Tour Coordination',
    description: 'Tour together with live location sharing, meet-at-midpoint routing, and team leaderboards.',
    features: [
      'Live group progress map',
      'Meet-at-midpoint routing',
      'Team leaderboards & challenges',
      'QR/link invites',
      'Auto-reroute to friends',
      'Team stats & badges'
    ]
  },
  {
    id: 'creator',
    sku: 'addon_creator_tipjar_unlockables',
    name: 'Creator Tip Jar + Unlockables',
    price: 2.99,
    icon: <Heart className="w-12 h-12" />,
    tagline: 'Support Tour Creators',
    description: 'Unlock the tipping system to support tour creators and access bonus content and exclusive features.',
    features: [
      'Tip tour creators ($2/$5/$10)',
      'Unlock bonus POIs',
      'Behind-the-scenes audio',
      'Exclusive map layers',
      'Supporter badge',
      'Transparent revenue sharing'
    ]
  }
];

export default function PricingPage() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [userEntitlements, setUserEntitlements] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const userData = await base44.auth.me();
        setUser(userData);
        
        // Load user entitlements
        const entitlements = await base44.entities.UserEntitlement.filter({
          user_id: userData.id,
          status: 'active'
        });
        setUserEntitlements(entitlements);
      } catch (error) {
        setUser(null);
        setUserEntitlements([]);
      } finally {
        setLoading(false);
      }
    };
    
    loadData();
  }, []);

  const hasEntitlement = (sku) => {
    if (user?.role === 'admin') return true;
    if (user?.user_type === 'tester') return true;
    
    // Check for feature entitlements
    if (sku.startsWith('addon_')) {
      const featureFlag = sku.replace('addon_', '');
      return userEntitlements.some(e => e.entitlement_id === `feature:${featureFlag}`);
    }
    
    // Check for bundle entitlements (any tour from the bundle)
    if (sku === 'bundle_premium_neighborhood_pack') {
      return userEntitlements.some(e => e.entitlement_id.startsWith('tour:'));
    }
    
    return false;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 py-12 px-6">
      <div className="max-w-7xl mx-auto">
        {/* Back Button */}
        <Link to={createPageUrl('Home')}>
          <Button variant="ghost" className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
        </Link>

        {/* Header */}
        <div className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Badge className="mb-4 bg-indigo-100 text-indigo-700 px-4 py-2 text-sm">
              <Sparkles className="w-4 h-4 mr-2" />
              Premium Features & Content
            </Badge>
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
              Unlock the Full Experience
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Choose from our premium tour bundles and feature add-ons to enhance your Time Bender Tours adventure.
            </p>
          </motion.div>
        </div>

        {/* Products Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {products.map((product, index) => {
            const purchased = hasEntitlement(product.sku);
            
            return (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className={`h-full relative ${
                  purchased 
                    ? 'border-green-500 border-2 bg-green-50/50' 
                    : product.popular 
                    ? 'border-indigo-500 border-2 shadow-xl' 
                    : 'border-gray-200 shadow-lg'
                } hover:shadow-2xl transition-all duration-300`}>
                  {product.popular && !purchased && (
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                      <Badge className="bg-indigo-600 text-white px-6 py-2 text-sm shadow-lg">
                        Most Popular
                      </Badge>
                    </div>
                  )}
                  
                  <CardHeader className="text-center pb-4 pt-8">
                    <div className={`mx-auto w-20 h-20 rounded-full flex items-center justify-center mb-4 ${
                      purchased ? 'bg-green-100 text-green-600' : 'bg-indigo-100 text-indigo-600'
                    }`}>
                      {purchased ? <Check className="w-10 h-10" /> : product.icon}
                    </div>
                    
                    <CardTitle className="text-2xl font-bold text-gray-900 mb-2">
                      {product.name}
                    </CardTitle>
                    
                    <p className="text-sm text-indigo-600 font-semibold mb-4">
                      {product.tagline}
                    </p>
                    
                    {purchased ? (
                      <Badge className="bg-green-500 text-white px-8 py-3 text-lg">
                        ✓ Purchased
                      </Badge>
                    ) : (
                      <div className="mt-4">
                        <div className="text-4xl font-bold text-indigo-600 mb-2">
                          ${product.price}
                        </div>
                        <p className="text-sm text-gray-500">one-time purchase</p>
                      </div>
                    )}
                  </CardHeader>
                  
                  <CardContent className="space-y-6">
                    <p className="text-gray-700 text-center">
                      {product.description}
                    </p>
                    
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-3 text-center">
                        What's Included:
                      </h3>
                      <ul className="space-y-2">
                        {product.features.map((feature, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <Check className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                            <span className="text-gray-700 text-sm">{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {!purchased && (
                      <CheckoutButton
                        sku={product.sku}
                        productName={product.name}
                        price={product.price}
                        className={`w-full py-6 text-lg ${
                          product.popular 
                            ? 'bg-indigo-600 hover:bg-indigo-700' 
                            : 'bg-gray-800 hover:bg-gray-900'
                        } text-white`}
                      >
                        Purchase Now - ${product.price}
                      </CheckoutButton>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        {/* Footer Note */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="mt-16 text-center"
        >
          <div className="bg-white rounded-2xl shadow-lg p-8 max-w-2xl mx-auto">
            <h3 className="text-xl font-bold text-gray-900 mb-4">
              Questions about pricing?
            </h3>
            <p className="text-gray-600 mb-4">
              All purchases are one-time payments with lifetime access. No subscriptions or recurring charges.
            </p>
            <p className="text-sm text-gray-500">
              Secure checkout powered by Stripe. Test mode active - use card 4242 4242 4242 4242 for testing.
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}