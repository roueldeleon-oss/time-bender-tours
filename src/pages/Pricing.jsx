import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check, Sparkles, Heart } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { openCheckout, isNativePlatform } from '../components/utils/SafeExternalUrl';

export default function PricingPage() {
  const [loading, setLoading] = useState(null);

  const handleCheckout = async (priceId, productName) => {
    // Check if running in iframe (preview mode) — not applicable on native
    if (!isNativePlatform() && window.self !== window.top) {
      alert('Checkout is only available in the published app. Please open the app in a new tab to make a purchase.');
      return;
    }

    setLoading(priceId);
    try {
      const response = await base44.functions.invoke('createCheckout', {
        priceId,
        successUrl: `${window.location.origin}/success?product=${encodeURIComponent(productName)}`,
        cancelUrl: window.location.href
      });

      if (response.data.checkoutUrl) {
        openCheckout(response.data.checkoutUrl, productName);
      } else {
        alert('Failed to create checkout session');
      }
    } catch (error) {
      console.error('Checkout error:', error);
      alert('Something went wrong. Please try again.');
    } finally {
      setLoading(null);
    }
  };

  const premiumProducts = [
    {
      name: 'Premium Tour Pass',
      price: '$9.99',
      priceId: 'price_1SviKHD3ILkUkm0mvaGFagK5',
      description: 'Unlock one premium tour',
      features: [
        'Access to any premium tour',
        'Offline map download',
        'Audio narration',
        'Photo spots guide'
      ]
    },
    {
      name: 'Premium Atlanta Bundle',
      price: '$29.99',
      priceId: 'price_1SviKHD3ILkUkm0m3OtBbII4',
      description: 'All premium tours included',
      features: [
        'Access to ALL premium tours',
        'Historical & Food tours',
        'Nightlife experiences',
        'Rooftop lounges guide',
        'Black history tour',
        'Unlimited offline access'
      ],
      popular: true
    }
  ];

  const creatorTips = [
    {
      name: 'Small Tip',
      price: '$2.99',
      priceId: 'price_1SviKHD3ILkUkm0maYDeQ1iF',
      description: 'Show your appreciation'
    },
    {
      name: 'Medium Tip',
      price: '$5.99',
      priceId: 'price_1SviKHD3ILkUkm0mZk4MUTIH',
      description: 'Support great content'
    },
    {
      name: 'Large Tip',
      price: '$14.99',
      priceId: 'price_1SviKHD3ILkUkm0mOJnSWoIX',
      description: 'Generous support'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Unlock Premium Tours</h1>
          <p className="text-xl text-gray-600">Experience Atlanta like never before</p>
        </div>

        {/* Premium Tours */}
        <div className="grid md:grid-cols-2 gap-6 mb-12">
          {premiumProducts.map((product) => (
            <Card key={product.priceId} className={product.popular ? 'border-2 border-indigo-500 relative' : ''}>
              {product.popular && (
                <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-indigo-600">
                  <Sparkles className="w-3 h-3 mr-1" />
                  Most Popular
                </Badge>
              )}
              <CardHeader>
                <CardTitle className="text-2xl">{product.name}</CardTitle>
                <CardDescription>{product.description}</CardDescription>
                <div className="text-4xl font-bold text-indigo-600 mt-4">{product.price}</div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3 mb-6">
                  {product.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <Check className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-700">{feature}</span>
                    </li>
                  ))}
                </ul>
                <Button
                  onClick={() => handleCheckout(product.priceId, product.name)}
                  disabled={loading === product.priceId}
                  className={`w-full ${product.popular ? 'bg-indigo-600 hover:bg-indigo-700' : ''}`}
                >
                  {loading === product.priceId ? 'Processing...' : 'Purchase Now'}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Creator Tips */}
        <div className="border-t pt-12">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-2 flex items-center justify-center gap-2">
              <Heart className="w-8 h-8 text-red-500" />
              Support Tour Creators
            </h2>
            <p className="text-gray-600">Love a tour? Show your appreciation with a tip</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {creatorTips.map((tip) => (
              <Card key={tip.priceId}>
                <CardHeader>
                  <CardTitle>{tip.name}</CardTitle>
                  <CardDescription>{tip.description}</CardDescription>
                  <div className="text-3xl font-bold text-gray-900 mt-2">{tip.price}</div>
                </CardHeader>
                <CardContent>
                  <Button
                    onClick={() => handleCheckout(tip.priceId, tip.name)}
                    disabled={loading === tip.priceId}
                    variant="outline"
                    className="w-full"
                  >
                    {loading === tip.priceId ? 'Processing...' : 'Send Tip'}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Test Mode Notice */}
        <div className="mt-12 p-4 bg-yellow-50 border border-yellow-200 rounded-lg text-center">
          <p className="text-sm text-yellow-800">
            <strong>Test Mode:</strong> Use card 4242 4242 4242 4242 with any future date and CVC for testing
          </p>
        </div>
      </div>
    </div>
  );
}