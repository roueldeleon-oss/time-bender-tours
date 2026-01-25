import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { X, Check, Camera, Ghost, Layers, Compass, Map, Gift } from 'lucide-react';

export default function ProPhotoToolsPaywall({ onClose, onPurchase, onRestore }) {
  const features = [
    {
      icon: <Ghost className="w-5 h-5" />,
      title: 'Ghost Mode Long-Exposure',
      description: 'Create stunning long-exposure effects with adjustable duration'
    },
    {
      icon: <Layers className="w-5 h-5" />,
      title: 'Then/Now Split-View',
      description: 'Compare historical images with live camera feed side-by-side'
    },
    {
      icon: <Compass className="w-5 h-5" />,
      title: 'Live Capture Guidance',
      description: 'Get real-time alignment help and framing suggestions'
    },
    {
      icon: <Map className="w-5 h-5" />,
      title: 'Geo-Stamped Exports',
      description: 'Export photos with location stamps and mini-maps'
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
            <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Camera className="w-8 h-8 text-purple-600" />
            </div>
            <CardTitle className="text-3xl font-bold text-gray-900 mb-2">
              Pro Photo Tools
            </CardTitle>
            <p className="text-gray-600 text-lg">
              Capture Then/Now moments like a pro
            </p>
            <div className="mt-4">
              <Badge className="bg-purple-600 text-white text-xl px-6 py-2">
                $2.99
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
                <div className="flex-shrink-0 w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center text-purple-600">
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
          <div className="bg-indigo-50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Gift className="w-5 h-5 text-indigo-600" />
              <span className="font-semibold text-indigo-900">Bonus Features</span>
            </div>
            <ul className="space-y-2 text-sm text-indigo-800">
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 flex-shrink-0" />
                Overlay alignment tools for perfect framing
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 flex-shrink-0" />
                Postcard print export option
              </li>
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            <Button
              onClick={onPurchase}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white py-6 text-lg font-semibold"
            >
              Unlock for $2.99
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
            One-time purchase • No subscription • Works offline
          </p>
        </CardContent>
      </Card>
    </div>
  );
}