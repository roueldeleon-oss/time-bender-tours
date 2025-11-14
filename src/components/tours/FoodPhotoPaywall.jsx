import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Loader2, Sparkles } from 'lucide-react';
import { User } from '@/entities/User';
import { AuditEvent } from '@/entities/AuditEvent';

export default function FoodPhotoPaywall({ open, onOpenChange, onUnlock }) {
  const [isUnlocking, setIsUnlocking] = useState(false);

  const handleUnlock = async () => {
    setIsUnlocking(true);
    try {
      const user = await User.me();
      const currentPacks = user.unlocked_packs || [];
      await User.updateMyUserData({
        unlocked_packs: [...new Set([...currentPacks, 'tombstone_food_photo_pack'])]
      });
      AuditEvent.create({ event_name: 'iap_purchase_success', user_email: user.email, properties: { sku: 'tombstone_food_photo_pack', price: '$1.99' } });
      onUnlock();
    } catch (error) {
      console.error("Failed to unlock pack", error);
      // Handle error display if needed
    } finally {
      setIsUnlocking(false);
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="neumorphic-card-dialog p-8 rounded-3xl border-none max-w-2xl">
        <DialogHeader className="text-center mb-6">
          <div className="neumorphic-icon-container w-16 h-16 rounded-full mx-auto mb-6 flex items-center justify-center bg-gradient-to-br from-yellow-300 to-orange-400">
            <Sparkles className="w-8 h-8 text-white" />
          </div>
          <DialogTitle className="text-3xl font-bold text-gray-800">Add the Food & Photo Pack — $1.99</DialogTitle>
          <p className="text-gray-600 mt-2">Smart detours near each stop • Mode-aware tips • Photo spot prompts</p>
        </DialogHeader>

        <div className="grid md:grid-cols-2 gap-6 text-sm text-gray-700 mb-8">
          <ul className="space-y-2">
            <li className="font-bold">Eastside Detours:</li>
            <li>• Krog Street Market • Brick Store Pub • Kimball House</li>
            <li>• Condesa Coffee • Butter & Cream</li>
            <li>• Jackson Street Bridge photo prompt</li>
          </ul>
          <ul className="space-y-2">
            <li className="font-bold">West/South Detours:</li>
            <li>• Busy Bee Café • Lee + White • Slutty Vegan</li>
            <li>• Hodgepodge Coffee • Morelli’s Ice Cream</li>
            <li>• Wren’s Nest & Westside Trail photo prompts</li>
          </ul>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3">
            <Button 
                onClick={handleUnlock}
                disabled={isUnlocking}
                className="flex-1 neumorphic-button bg-blue-500 text-white h-14 rounded-2xl text-lg font-semibold flex items-center justify-center gap-3"
            >
                {isUnlocking ? <Loader2 className="animate-spin w-6 h-6" /> : "Unlock for $1.99"}
            </Button>
            <Button
                onClick={() => onOpenChange(false)}
                className="flex-1 neumorphic-button-secondary bg-[#e0e0e0] text-gray-700 h-14 rounded-2xl text-lg font-semibold"
            >
                Continue with Tombstone Tour
            </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}