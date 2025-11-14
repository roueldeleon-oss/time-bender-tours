import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Sparkles, Loader2 } from 'lucide-react';
import { User } from '@/entities/User';

export default function ProPackOffer({ onUnlock }) {
    const [isUnlocking, setIsUnlocking] = useState(false);

    const handleUnlock = async () => {
        setIsUnlocking(true);
        try {
            const user = await User.me();
            const currentPacks = user.unlocked_packs || [];
            await User.updateMyUserData({
                unlocked_packs: [...new Set([...currentPacks, 'pro_photo_pack'])]
            });
            onUnlock(); // This will trigger a re-render on the parent
        } catch (error) {
            console.error("Failed to unlock pack", error);
        } finally {
            setIsUnlocking(false);
        }
    };

    return (
        <div className="neumorphic-card p-6 rounded-2xl text-center border-2 border-purple-300">
            <Sparkles className="w-10 h-10 text-purple-500 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-800 mb-2">Unlock Pro Photo Pack</h3>
            <p className="text-gray-600 mb-4">Get long-exposure ghost effects & Then/Now split-view compositor.</p>
            <Button
                onClick={handleUnlock}
                disabled={isUnlocking}
                className="neumorphic-button bg-purple-500 text-white px-6 py-3 rounded-xl text-lg font-semibold"
            >
                {isUnlocking ? <Loader2 className="animate-spin"/> : "Unlock for $2.99 (Simulated)"}
            </Button>
        </div>
    );
}