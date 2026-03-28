import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft, Heart, MapPin, Volume2, Lock, Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import CreatorTipJarPaywall from '../components/creator/CreatorTipJarPaywall';

export default function CreatorSupportPage() {
  const urlParams = new URLSearchParams(window.location.search);
  const creatorId = urlParams.get('creator_id');
  const tourId = urlParams.get('tour_id');
  
  const [user, setUser] = useState(null);
  const [hasTipJar, setHasTipJar] = useState(false);
  const [showPaywall, setShowPaywall] = useState(false);
  const [selectedAmount, setSelectedAmount] = useState(null);
  const [message, setMessage] = useState('');
  const queryClient = useQueryClient();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const currentUser = await base44.auth.me();
        setUser(currentUser);
        const packs = currentUser.unlocked_packs || [];
        if (currentUser.role === 'admin' || packs.includes('creator_tip_jar_unlockables_v1')) {
          setHasTipJar(true);
        }
      } catch (error) {
        console.log("User not logged in");
      }
    };
    fetchUser();
  }, []);

  const { data: creator } = useQuery({
    queryKey: ['creator', creatorId],
    queryFn: async () => {
      if (!creatorId) return null;
      const creators = await base44.entities.CreatorProfile.filter({ user_id: creatorId });
      return creators[0] || { user_id: creatorId, display_name: 'Tour Creator', tip_jar_enabled: true };
    },
    enabled: !!creatorId
  });

  const { data: myUnlocks = [] } = useQuery({
    queryKey: ['unlocks', user?.id, creatorId],
    queryFn: async () => {
      if (!user || !creatorId) return [];
      return await base44.entities.UnlockGrant.filter({
        user_id: user.id,
        creator_id: creatorId,
        revoked: false
      });
    },
    enabled: !!user && !!creatorId
  });

  const { data: myTips = [] } = useQuery({
    queryKey: ['myTips', user?.id, creatorId],
    queryFn: async () => {
      if (!user || !creatorId) return [];
      return await base44.entities.SupportTransaction.filter({
        user_id: user.id,
        creator_id: creatorId,
        status: 'succeeded'
      });
    },
    enabled: !!user && !!creatorId
  });

  const totalTipped = myTips.reduce((sum, tip) => sum + tip.amount_usd, 0);

  const tipMutation = useMutation({
    mutationFn: async ({ amount }) => {
      if (!hasTipJar) {
        setShowPaywall(true);
        await base44.analytics.track({
          eventName: 'creator_tip_jar_paywall_viewed',
          properties: { source: 'tip_attempt', creator_id: creatorId }
        });
        return null;
      }

      // Create transaction record
      const txn = await base44.entities.SupportTransaction.create({
        user_id: user.id,
        creator_id: creatorId,
        tour_id: tourId,
        amount_usd: amount,
        currency: 'USD',
        provider: 'ios_iap',
        provider_receipt: `mock_receipt_${Date.now()}`,
        status: 'pending',
        message: message
      });

      // Simulate IAP flow (in production, this would trigger actual purchase)
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Mark as succeeded
      await base44.entities.SupportTransaction.update(txn.id, { status: 'succeeded' });

      // Grant unlocks based on total
      const newTotal = totalTipped + amount;
      const grantsToAdd = [];
      
      if (newTotal >= 2 && !myUnlocks.some(u => u.grants.some(g => g.id === 'supporter'))) {
        grantsToAdd.push({ type: 'badge', id: 'supporter' });
        grantsToAdd.push({ type: 'layer', id: 'exclusive_map_v1' });
      }
      if (newTotal >= 5 && !myUnlocks.some(u => u.grants.some(g => g.id === 'bts_pack_1'))) {
        grantsToAdd.push({ type: 'audio_pack', id: 'bts_pack_1' });
      }
      if (newTotal >= 10 && !myUnlocks.some(u => u.grants.some(g => g.id === 'bonus_set_castleberry_v1'))) {
        grantsToAdd.push({ type: 'bonus_pois', id: 'bonus_set_castleberry_v1' });
      }

      if (grantsToAdd.length > 0) {
        await base44.entities.UnlockGrant.create({
          user_id: user.id,
          creator_id: creatorId,
          source: 'tip_threshold',
          grants: grantsToAdd,
          revoked: false
        });
      }

      await base44.analytics.track({
        eventName: 'creator_tip_completed',
        properties: { amount, creator_id: creatorId, tour_id: tourId, new_unlocks: grantsToAdd.length }
      });

      return { txn, grantsToAdd };
    },
    onSuccess: (result) => {
      if (result) {
        queryClient.invalidateQueries({ queryKey: ['myTips'] });
        queryClient.invalidateQueries({ queryKey: ['unlocks'] });
        setSelectedAmount(null);
        setMessage('');
        alert(`Thank you for supporting this creator! ${result.grantsToAdd.length > 0 ? `You unlocked ${result.grantsToAdd.length} new item(s)!` : ''}`);
      }
    }
  });

  const handlePurchaseTipJar = async () => {
    await base44.analytics.track({
      eventName: 'creator_tip_jar_purchase_success',
      properties: { source: 'support_page' }
    });

    if (user?.role === 'admin') {
      const updatedPacks = [...(user.unlocked_packs || []), 'creator_tip_jar_unlockables_v1'];
      await base44.auth.updateMe({ unlocked_packs: updatedPacks });
      setHasTipJar(true);
      setShowPaywall(false);
    } else {
      if (window !== window.top) {
        alert('Checkout is only available in the published app.');
        return;
      }
      const response = await base44.functions.invoke('createCheckout', {
        sku: 'addon_creator_tipjar_unlockables',
        successUrl: `${window.location.origin}/Success?sku=addon_creator_tipjar_unlockables`,
        cancelUrl: window.location.href,
      });
      if (response.data?.url) window.location.href = response.data.url;
    }
  };

  const handleRestore = async () => {
    const { restorePurchases } = await import('../components/utils/IAPPurchase');
    const result = await restorePurchases();
    if (result.success) {
      const refreshed = await base44.auth.me();
      setUser(refreshed);
      setHasTipJar(refreshed.role === 'admin' || (refreshed.unlocked_packs || []).includes('creator_tip_jar_unlockables_v1'));
      setShowPaywall(false);
      alert(`Restored ${result.count} purchase(s) successfully.`);
    } else {
      alert(result.error || 'No purchases found to restore.');
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-6">
        <Card className="max-w-md">
          <CardContent className="pt-6 text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Login Required</h2>
            <p className="text-gray-600 mb-4">Please log in to support creators.</p>
            <Button onClick={() => base44.auth.redirectToLogin()}>Log In</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!creator) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-600"></div>
      </div>
    );
  }

  const unlockables = [
    { threshold: 2, icon: <Heart className="w-5 h-5" />, title: 'Supporter Badge', description: 'Show your support publicly', unlocked: totalTipped >= 2 },
    { threshold: 2, icon: <MapPin className="w-5 h-5" />, title: 'Exclusive Map Layer', description: 'Access creator-only POIs', unlocked: totalTipped >= 2 },
    { threshold: 5, icon: <Volume2 className="w-5 h-5" />, title: 'Behind-the-Scenes Audio', description: 'Hear the story behind the tour', unlocked: totalTipped >= 5 },
    { threshold: 10, icon: <MapPin className="w-5 h-5" />, title: 'Bonus POI Set', description: 'Unlock 5+ hidden locations', unlocked: totalTipped >= 10 }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-4xl mx-auto">
        <Link to={createPageUrl('ToursDiscovery')}>
          <Button variant="ghost" className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Tours
          </Button>
        </Link>

        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-pink-100 rounded-full flex items-center justify-center">
                <Heart className="w-6 h-6 text-pink-600" />
              </div>
              <div>
                <CardTitle className="text-2xl font-bold text-gray-900">
                  Support {creator.display_name}
                </CardTitle>
                <p className="text-gray-600">Tip to unlock exclusive content</p>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Your Support */}
            <div className="bg-pink-50 rounded-lg p-4">
              <h3 className="font-semibold text-pink-900 mb-2">Your Support</h3>
              <p className="text-2xl font-bold text-pink-600">${totalTipped.toFixed(2)}</p>
              <p className="text-sm text-pink-700">Total tipped to this creator</p>
            </div>

            {/* Tip Amounts */}
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Choose an Amount</h3>
              <div className="grid grid-cols-3 gap-3">
                {[2, 5, 10].map(amount => (
                  <button
                    key={amount}
                    onClick={() => setSelectedAmount(amount)}
                    className={`${
                      selectedAmount === amount
                        ? 'border-pink-600 bg-pink-50'
                        : 'border-gray-200 bg-white'
                    } border-2 rounded-lg p-4 text-center transition-all hover:shadow-md`}
                  >
                    <p className="text-2xl font-bold text-gray-900">${amount}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Optional Message */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Optional Message (Optional)
              </label>
              <Textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Thank the creator..."
                className="h-20"
                maxLength={200}
              />
            </div>

            {/* Tip Button */}
            <Button
              onClick={() => tipMutation.mutate({ amount: selectedAmount })}
              disabled={!selectedAmount || tipMutation.isPending}
              className="w-full bg-pink-600 hover:bg-pink-700 text-white py-6 text-lg font-semibold"
            >
              {tipMutation.isPending ? (
                'Processing...'
              ) : hasTipJar ? (
                `Tip $${selectedAmount || 0}`
              ) : (
                'Unlock Tip Jar First ($2.99)'
              )}
            </Button>

            {/* Unlockables */}
            <div className="border-t pt-6">
              <h3 className="font-semibold text-gray-900 mb-4">Unlockables</h3>
              <div className="space-y-3">
                {unlockables.map((item, idx) => (
                  <div key={idx} className={`flex items-center justify-between p-4 rounded-lg ${
                    item.unlocked ? 'bg-green-50' : 'bg-gray-50'
                  }`}>
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        item.unlocked ? 'bg-green-100 text-green-600' : 'bg-gray-200 text-gray-500'
                      }`}>
                        {item.unlocked ? <Check className="w-5 h-5" /> : item.icon}
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900">{item.title}</h4>
                        <p className="text-sm text-gray-600">{item.description}</p>
                      </div>
                    </div>
                    {item.unlocked ? (
                      <Badge className="bg-green-500 text-white">Unlocked</Badge>
                    ) : (
                      <Badge variant="outline">${item.threshold}+</Badge>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {showPaywall && (
        <CreatorTipJarPaywall
          onClose={() => setShowPaywall(false)}
          onPurchase={handlePurchaseTipJar}
          onRestore={handleRestore}
        />
      )}
    </div>
  );
}