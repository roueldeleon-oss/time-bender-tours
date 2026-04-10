import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Lock, Check, Sparkles, X, Loader2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';

export default function PremiumBundlePaywall({ bundle, onClose, onPurchase, onRestore }) {
  const [isProcessing, setIsProcessing] = useState(false);

  const handlePurchase = async () => {
    // Check if running in iframe (preview mode)
    if (window !== window.top) {
      alert('⚠️ Checkout is disabled in preview mode.\n\nPlease use the published app URL to complete purchases.');
      return;
    }
    setIsProcessing(true);
    try {
      const successUrl = `${window.location.origin}/Success?sku=bundle_premium_tours`;
      const cancelUrl = window.location.href;
      const response = await base44.functions.invoke('createCheckout', {
        sku: 'bundle_premium_tours',
        successUrl,
        cancelUrl,
      });
      if (response.data.url) {
        window.location.href = response.data.url;
      } else {
        alert('Failed to create checkout session');
        setIsProcessing(false);
      }
    } catch (error) {
      console.error('[PremiumBundlePaywall] Error:', error);
      alert('Failed to start checkout: ' + error.message);
      setIsProcessing(false);
    }
  };

  const handleRestore = async () => {
    setIsProcessing(true);
    try {
      await onRestore();
    } finally {
      setIsProcessing(false);
    }
  };

  if (!bundle) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6 text-center">
            <Lock className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">Premium Tour</h3>
            <p className="text-gray-600 mb-6">
              This tour is part of a premium bundle. Bundle information is loading...
            </p>
            {onClose && (
              <Button onClick={onClose} variant="outline">
                Close
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center p-4 z-50">
      <Card className="max-w-md w-full max-h-[90vh] overflow-y-auto">
        <CardHeader className="relative">
          {onClose && (
            <button
              onClick={onClose}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
            >
              <X className="w-5 h-5" />
            </button>
          )}
          <div className="text-center mb-4">
            <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <Sparkles className="w-8 h-8 text-white" />
            </div>
            <CardTitle className="text-3xl font-bold text-gray-900 mb-2">
              {bundle.paywall_title || bundle.name}
            </CardTitle>
            <p className="text-gray-600">
              {bundle.paywall_body || bundle.description}
            </p>
          </div>
        </CardHeader>

        <CardContent>
          {/* Price Display */}
          <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl p-4 mb-4 text-center">
            <div className="text-3xl font-bold text-indigo-600 mb-1">
              $2.99
            </div>
            <p className="text-sm text-gray-600">One-time purchase • Unlock forever</p>
          </div>

          {/* What's Included */}
          <div className="mb-4">
            <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
              <Check className="w-5 h-5 text-green-500" />
              What's Included
            </h4>
            <div className="space-y-2">
              {bundle.tour_names ? (
                bundle.tour_names.map((name, idx) => (
                  <div key={idx} className="flex items-center gap-3 text-gray-700">
                    <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
                    <span>{name}</span>
                  </div>
                ))
              ) : (
                <>
                  <div className="flex items-center gap-3 text-gray-700">
                    <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
                    <span>Sweet Auburn</span>
                  </div>
                  <div className="flex items-center gap-3 text-gray-700">
                    <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
                    <span>South Downtown</span>
                  </div>
                  <div className="flex items-center gap-3 text-gray-700">
                    <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
                    <span>Candler Park</span>
                  </div>
                  <div className="flex items-center gap-3 text-gray-700">
                    <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
                    <span>Castleberry Hill</span>
                  </div>
                  <div className="flex items-center gap-3 text-gray-700">
                    <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
                    <span>Atlanta University Center Tour (West End)</span>
                  </div>
                  <div className="flex items-center gap-3 text-gray-700">
                    <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
                    <span>Little Five Points</span>
                  </div>
                  <div className="flex items-center gap-3 text-gray-700">
                    <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
                    <span>Summerhill</span>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Benefits */}
          <div className="bg-green-50 rounded-lg p-3 mb-4">
            <div className="flex items-start gap-3 mb-2">
              <Check className="w-5 h-5 text-green-600 mt-0.5" />
              <div>
                <p className="font-semibold text-gray-900">Lifetime Access</p>
                <p className="text-sm text-gray-600">Pay once, enjoy forever</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Check className="w-5 h-5 text-green-600 mt-0.5" />
              <div>
                <p className="font-semibold text-gray-900">7 Premium Neighborhood Tours</p>
                <p className="text-sm text-gray-600">Curated experiences across Atlanta</p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            <Button
              onClick={handlePurchase}
              disabled={isProcessing}
              className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white py-6 text-lg font-semibold"
            >
              {isProcessing ? (
                <><Loader2 className="w-4 h-4 animate-spin mr-2" />Processing...</>
              ) : (
                'Unlock All 7 Tours — $2.99'
              )}
            </Button>

            <Button
              onClick={handleRestore}
              disabled={isProcessing}
              variant="outline"
              className="w-full"
            >
              {bundle.cta_secondary || 'Restore Purchase'}
            </Button>

            {onClose && (
              <Button
                onClick={onClose}
                variant="ghost"
                className="w-full"
              >
                Not Now
              </Button>
            )}
          </div>

          {/* Fine Print */}
          <p className="text-xs text-gray-500 text-center mt-6">
            This is a one-time purchase. No subscription required.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}