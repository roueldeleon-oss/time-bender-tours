import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { X, Check, Ghost, Filter, Volume2, MapPin, Share2, Calendar } from 'lucide-react';

export default function HauntedLensPaywall({ onClose, onPurchase, onRestore }) {
  const [isProcessing, setIsProcessing] = useState(false);

  const handlePurchase = async () => {
    if (window !== window.top) {
      alert('⚠️ Checkout is disabled in preview mode.\n\nPlease use the published app URL to complete purchases.');
      return;
    }
    setIsProcessing(true);
    try {
      const { base44 } = await import('@/api/base44Client');
      const successUrl = `${window.location.origin}/Success?sku=addon_haunted_atl_lens`;
      const cancelUrl = window.location.href;
      const response = await base44.functions.invoke('createCheckout', { sku: 'addon_haunted_atl_lens', successUrl, cancelUrl });
      if (response.data.url) {
        window.location.href = response.data.url;
      } else {
        alert('Failed to create checkout session');
        setIsProcessing(false);
      }
    } catch (error) {
      alert('Failed to start checkout: ' + error.message);
      setIsProcessing(false);
    }
  };

  const features = [
    { icon: <Ghost className="w-5 h-5" />, title: 'Ghost Overlays + Creepy Textures', description: 'Add ghost orbs, cemetery mist, and film scratches to your photos' },
    { icon: <Filter className="w-5 h-5" />, title: 'Vintage Sepia + Haunted Noir', description: 'Apply classic horror movie filters for authentic spooky vibes' },
    { icon: <Volume2 className="w-5 h-5" />, title: 'Eerie Ambiance Sounds', description: 'Whispers, cold wind, and haunting audio while you shoot' },
    { icon: <MapPin className="w-5 h-5" />, title: 'Haunted Location Markers', description: "Discover Atlanta's most haunted spots on the map" }
  ];

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <Card className="max-w-2xl w-full max-h-[90vh] overflow-y-auto border-gray-800 shadow-2xl">
        <CardHeader className="relative bg-gradient-to-br from-gray-900 to-gray-800 text-white">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 hover:bg-white/10 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          
          <div className="text-center">
            <div className="w-16 h-16 bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
              <Ghost className="w-8 h-8 text-gray-300" />
            </div>
            <CardTitle className="text-3xl font-bold mb-2">
              Haunted ATL Lens
            </CardTitle>
            <p className="text-gray-300 text-lg">
              Spooky overlays + eerie effects for Atlanta's haunted spots
            </p>
            <div className="mt-4">
              <Badge className="bg-gray-700 text-white text-xl px-6 py-2">
                $0.99
              </Badge>
              <span className="text-gray-400 text-sm ml-2">one-time purchase</span>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6 pt-6">
          {/* Features List */}
          <div className="space-y-4">
            {features.map((feature, index) => (
              <div key={index} className="flex gap-4 items-start">
                <div className="flex-shrink-0 w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center text-gray-300">
                  {feature.icon}
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">{feature.title}</h4>
                  <p className="text-gray-600 text-sm">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Bonus Features */}
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Calendar className="w-5 h-5 text-orange-600" />
              <span className="font-semibold text-orange-900">Seasonal Bonus</span>
            </div>
            <ul className="space-y-2 text-sm text-orange-800">
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 flex-shrink-0" />
                Halloween special content (Oct-Nov)
              </li>
              <li className="flex items-center gap-2">
                <Share2 className="w-4 h-4 flex-shrink-0" />
                Social media export with all effects
              </li>
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            <Button
              onClick={handlePurchase}
              disabled={isProcessing}
              className="w-full bg-gray-800 hover:bg-gray-900 text-white py-6 text-lg font-semibold"
            >
              {isProcessing ? 'Processing...' : 'Unlock for $0.99'}
            </Button>
            
            <Button onClick={onRestore} variant="outline" className="w-full py-4 border-gray-300" disabled={isProcessing}>
              Restore Purchase
            </Button>

            {onClose && (
              <Button onClick={onClose} variant="ghost" className="w-full">
                Maybe Later
              </Button>
            )}
          </div>

          <p className="text-xs text-gray-500 text-center">
            One-time purchase • No subscription • Seasonal content included
          </p>
        </CardContent>
      </Card>
    </div>
  );
}