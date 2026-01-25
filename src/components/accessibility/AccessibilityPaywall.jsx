import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { X, Check, Eye, Type, Volume2, Smartphone } from 'lucide-react';

export default function AccessibilityPaywall({ onClose, onPurchase, onRestore }) {
  const features = [
    {
      icon: <Eye className="w-5 h-5" />,
      title: 'High-Contrast AR Overlays',
      description: 'Thicker outlines, darker backgrounds, simplified colors for better visibility'
    },
    {
      icon: <Type className="w-5 h-5" />,
      title: 'Large-Type Map Mode',
      description: 'Bigger labels, larger touch targets, simplified map UI with increased spacing'
    },
    {
      icon: <Volume2 className="w-5 h-5" />,
      title: 'Enhanced Voiceover',
      description: 'Richer POI descriptions optimized for screen readers with more context'
    },
    {
      icon: <Smartphone className="w-5 h-5" />,
      title: 'Advanced Haptic Controls',
      description: 'Fine-tune feedback intensity, turn-by-turn taps, POI arrival confirmation'
    }
  ];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <CardHeader className="relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          
          <div className="text-center">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Eye className="w-8 h-8 text-blue-600" />
            </div>
            <CardTitle className="text-3xl font-bold text-gray-900 mb-2">
              Accessibility Enhancements Plus
            </CardTitle>
            <p className="text-gray-600 text-lg">
              Advanced accessibility features for an inclusive tour experience
            </p>
            <div className="mt-4">
              <Badge className="bg-blue-600 text-white text-xl px-6 py-2">
                $0.99
              </Badge>
              <span className="text-gray-500 text-sm ml-2">one-time purchase</span>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Features List */}
          <div className="space-y-4">
            {features.map((feature, index) => (
              <div key={index} className="flex gap-4 items-start">
                <div className="flex-shrink-0 w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600">
                  {feature.icon}
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">{feature.title}</h4>
                  <p className="text-gray-600 text-sm">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Value Prop */}
          <div className="bg-blue-50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Check className="w-5 h-5 text-blue-600" />
              <span className="font-semibold text-blue-900">Bonus Features</span>
            </div>
            <ul className="space-y-2 text-sm text-blue-800">
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 flex-shrink-0" />
                Persistent profile across devices
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 flex-shrink-0" />
                Export/import preferences
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 flex-shrink-0" />
                Core accessibility always free (captions, voiceover, step-free routes)
              </li>
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            <Button
              onClick={onPurchase}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-6 text-lg font-semibold"
            >
              Unlock for $0.99
            </Button>
            
            <Button
              onClick={onRestore}
              variant="outline"
              className="w-full py-4"
            >
              Restore Purchase
            </Button>

            {onClose && (
              <Button
                onClick={onClose}
                variant="ghost"
                className="w-full"
              >
                Maybe Later
              </Button>
            )}
          </div>

          <p className="text-xs text-gray-500 text-center">
            One-time purchase • No subscription • Syncs across devices
          </p>
        </CardContent>
      </Card>
    </div>
  );
}