import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { X, Check, Heart, MapPin, Volume2, Award } from 'lucide-react';

export default function CreatorTipJarPaywall({ onClose, onPurchase, onRestore }) {
  const features = [
    {
      icon: <Heart className="w-5 h-5" />,
      title: 'Flexible Tipping',
      description: 'Tip creators $2, $5, or $10 to show your appreciation'
    },
    {
      icon: <MapPin className="w-5 h-5" />,
      title: 'Unlock Bonus POIs',
      description: 'Access exclusive locations and hidden gems from creators'
    },
    {
      icon: <Volume2 className="w-5 h-5" />,
      title: 'Behind-the-Scenes Audio',
      description: 'Hear how creators discovered and researched each stop'
    },
    {
      icon: <Award className="w-5 h-5" />,
      title: 'Supporter Badge',
      description: 'Show your support with a visible badge on creator pages'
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
            <div className="w-16 h-16 bg-pink-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Heart className="w-8 h-8 text-pink-600" />
            </div>
            <CardTitle className="text-3xl font-bold text-gray-900 mb-2">
              Creator Tip Jar + Unlockables
            </CardTitle>
            <p className="text-gray-600 text-lg">
              Tip creators and unlock bonus POIs, behind-the-scenes audio, and exclusive map layers
            </p>
            <div className="mt-4">
              <Badge className="bg-pink-600 text-white text-xl px-6 py-2">
                $2.99
              </Badge>
              <span className="text-gray-500 text-sm ml-2">one-time unlock</span>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Features List */}
          <div className="space-y-4">
            {features.map((feature, index) => (
              <div key={index} className="flex gap-4 items-start">
                <div className="flex-shrink-0 w-10 h-10 bg-pink-100 rounded-lg flex items-center justify-center text-pink-600">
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
          <div className="bg-pink-50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Check className="w-5 h-5 text-pink-600" />
              <span className="font-semibold text-pink-900">How It Works</span>
            </div>
            <ul className="space-y-2 text-sm text-pink-800">
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 flex-shrink-0" />
                Unlock tipping system for $2.99 (one-time)
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 flex-shrink-0" />
                Tips go directly to creators ($2/$5/$10)
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 flex-shrink-0" />
                Unlock exclusive content based on tip thresholds
              </li>
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            <Button
              onClick={onPurchase}
              className="w-full bg-pink-600 hover:bg-pink-700 text-white py-6 text-lg font-semibold"
            >
              Unlock Supporter Tools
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
                Not Now
              </Button>
            )}
          </div>

          <p className="text-xs text-gray-500 text-center">
            Enables tipping • Actual tips are separate • Support the people who build tours you love
          </p>
        </CardContent>
      </Card>
    </div>
  );
}