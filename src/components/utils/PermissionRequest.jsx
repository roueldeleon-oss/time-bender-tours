import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { MapPin, Camera, Bell, Mic } from 'lucide-react';

const permissionConfig = {
  location: {
    icon: MapPin,
    title: 'Location Access',
    description: 'We need your location to show nearby tours and points of interest, and to track your progress on active tours.',
    benefits: ['Find tours near you', 'Get turn-by-turn directions', 'Unlock location-based achievements']
  },
  camera: {
    icon: Camera,
    title: 'Camera Access',
    description: 'Take photos during tours to create keepsakes and compare historical "Then vs Now" images.',
    benefits: ['Capture tour moments', 'Compare historical photos', 'Share your experiences']
  },
  notifications: {
    icon: Bell,
    title: 'Notifications',
    description: 'Get notified about nearby tour opportunities, achievement unlocks, and updates from tours you\'re following.',
    benefits: ['Tour reminders', 'Achievement alerts', 'Event updates']
  },
  microphone: {
    icon: Mic,
    title: 'Microphone Access',
    description: 'Use voice commands to interact with the AI assistant and get hands-free tour guidance.',
    benefits: ['Voice questions', 'Hands-free navigation', 'Easier while walking']
  }
};

export default function PermissionRequest({ 
  permissionType, 
  isOpen, 
  onClose, 
  onGrant, 
  onDeny 
}) {
  const [isRequesting, setIsRequesting] = useState(false);
  
  const config = permissionConfig[permissionType];
  if (!config) return null;

  const Icon = config.icon;

  const handleGrant = async () => {
    setIsRequesting(true);
    try {
      await onGrant();
      onClose();
    } catch (error) {
      console.error('Permission request failed:', error);
    } finally {
      setIsRequesting(false);
    }
  };

  const handleDeny = () => {
    onDeny?.();
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center justify-center w-16 h-16 bg-purple-100 rounded-full mx-auto mb-4">
            <Icon className="w-8 h-8 text-purple-600" />
          </div>
          <DialogTitle className="text-center">{config.title}</DialogTitle>
          <DialogDescription className="text-center">
            {config.description}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2 py-4">
          <p className="text-sm font-medium text-gray-700">This allows you to:</p>
          <ul className="space-y-1">
            {config.benefits.map((benefit, idx) => (
              <li key={idx} className="text-sm text-gray-600 flex items-center">
                <span className="mr-2">✓</span>
                {benefit}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={handleDeny}
            className="flex-1"
            disabled={isRequesting}
          >
            Not Now
          </Button>
          <Button
            onClick={handleGrant}
            className="flex-1 bg-purple-600 hover:bg-purple-700"
            disabled={isRequesting}
          >
            {isRequesting ? 'Requesting...' : 'Allow'}
          </Button>
        </div>

        <p className="text-xs text-gray-500 text-center mt-2">
          You can change this in Settings anytime
        </p>
      </DialogContent>
    </Dialog>
  );
}