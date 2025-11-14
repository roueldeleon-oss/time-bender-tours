
import { useState, useEffect } from 'react';
import { User } from '@/entities/User';
import { AuditEvent } from '@/entities/AuditEvent';
import { Switch } from '@/components/ui/switch';
import { Loader2, ArrowLeft, Star, Camera, MapPin, Users, Headphones, Gift, Home } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from '@/components/ui/button';

const allPacks = [
  { id: 'atl_city_pack', title: "ATL City Pack", description: "Curated POIs, era timelines, and offline data for Atlanta.", icon: MapPin },
  { id: 'civil_rights_audio', title: "Civil Rights Trail Audio", description: "Historian-narrated tour with auto-advance and soundscapes.", icon: Headphones },
  { id: 'haunted_atl_lens', title: "Haunted ATL Lens", description: "Night overlay, guided routes, and eerie time-lapse reveals.", icon: Camera },
  { id: 'street_art_pack', title: "Street Art POI Pack", description: "Discover hidden murals, creator credits, and walkable art clusters.", icon: Star },
  { id: 'friends_teams_mode', title: "Friends & Teams Mode", description: "Live group progress tracking and team leaderboards.", icon: Users },
  { id: 'pro_photo_pack', title: "Pro Photo Pack", description: "Long-exposure ghost effects and Then/Now split-view.", icon: Camera },
  { id: 'tombstone_food_photo_pack', title: "Tombstone Food & Photo Pack", description: "Unlocks smart detours and photo spots for the Tombstone Tour.", icon: Gift },
  { id: 'neighborhoods_food_photo_pack', title: "Neighborhoods: Food & Photo Pack", description: "Unlock 19 additional Atlanta neighborhoods with curated POIs and routes.", icon: Home },
  { id: 'founders_bundle', title: "Founders Bundle", description: "Includes ATL City Pack, Haunted Lens, and ad-free access.", icon: Gift }
];

export default function MyPacksPage() {
  const [unlockedPacks, setUnlockedPacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const currentUser = await User.me();
        setUser(currentUser);
        setUnlockedPacks(currentUser.unlocked_packs || []);
        AuditEvent.create({ event_name: 'page_view', user_email: currentUser.email, properties: { page: 'MyPacks' } });
      } catch (error) {
        console.error("User not logged in", error);
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, []);

  const handleTogglePack = async (packId, isEnabled) => {
    const originalPacks = [...unlockedPacks];
    let updatedPacks;

    if (isEnabled) {
      let packsToAdd = [packId];
      // Handle the Founders Bundle logic
      if (packId === 'founders_bundle') {
        packsToAdd.push('atl_city_pack', 'haunted_atl_lens');
      }
      updatedPacks = [...new Set([...originalPacks, ...packsToAdd])];
    } else {
      // If disabling the bundle, we currently don't remove the individual packs,
      // as they might have been acquired separately. This is standard behavior.
      updatedPacks = originalPacks.filter(p => p !== packId);
    }
    
    setUnlockedPacks(updatedPacks); // Optimistic update

    try {
      await User.updateMyUserData({ unlocked_packs: updatedPacks });
      if (user) { // Ensure user is available before logging
        AuditEvent.create({ event_name: 'pack_toggled', user_email: user.email, properties: { pack: packId, enabled: isEnabled } });
      }
    } catch (error) {
      console.error("Failed to update packs", error);
      setUnlockedPacks(originalPacks); // Revert on error
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#e0e0e0] flex items-center justify-center">
        <Loader2 className="w-12 h-12 animate-spin text-blue-500" />
      </div>
    );
  }

  if (!user) {
    return (
        <div className="min-h-screen bg-[#e0e0e0] p-6 text-center">
            <div className="max-w-md mx-auto neumorphic-card p-8 rounded-2xl">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">Please Log In</h2>
                <p className="text-gray-600 mb-6">You need to be logged in to manage your packs.</p>
                <Link to={createPageUrl('Home')}>
                    <Button className="neumorphic-button bg-blue-500 text-white px-6 py-3 rounded-xl">Go to Home</Button>
                </Link>
            </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#e0e0e0] p-6">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
            <Link to={createPageUrl('Home')}>
                <Button className="neumorphic-button-secondary bg-[#e0e0e0] text-gray-700 rounded-xl px-4 py-2">
                <ArrowLeft className="w-4 h-4" />
                </Button>
            </Link>
            <div>
                <h1 className="text-3xl font-bold text-gray-800">My Unlocked Packs</h1>
                <p className="text-gray-600">Toggle add-ons for testing purposes.</p>
            </div>
        </div>

        <div className="neumorphic-card p-8 rounded-2xl">
          <div className="space-y-6">
            {allPacks.map(pack => (
              <div key={pack.id} className="neumorphic-feature-card p-6 rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="neumorphic-icon-container w-12 h-12 rounded-full flex items-center justify-center">
                    <pack.icon className="w-6 h-6 text-blue-500" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800 text-lg">{pack.title}</h3>
                    <p className="text-gray-600 text-sm">{pack.description}</p>
                  </div>
                </div>
                <Switch
                  checked={unlockedPacks.includes(pack.id)}
                  onCheckedChange={(checked) => handleTogglePack(pack.id, checked)}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
