import { useState } from 'react';
import { Heart } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import CreatorTipJarPaywall from './CreatorTipJarPaywall';

const TIP_AMOUNTS = [2, 5, 10];

export default function TipCreatorSection({ tour, user }) {
  const [showPaywall, setShowPaywall] = useState(false);
  const [selectedAmount, setSelectedAmount] = useState(null);
  const [tipped, setTipped] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!tour || tour.tour_type !== 'user_created' || !tour.creator_name) return null;

  const hasUnlockedTipping = user?.role === 'admin' || (user?.unlocked_packs || []).includes('creator_tip_jar_unlockables_v1');

  const handleTipClick = (amount) => {
    if (!user) {
      alert('Please log in to tip creators.');
      return;
    }
    if (!hasUnlockedTipping) {
      setSelectedAmount(amount);
      setShowPaywall(true);
      return;
    }
    sendTip(amount);
  };

  const sendTip = async (amount) => {
    setLoading(true);
    try {
      await base44.entities.SupportTransaction.create({
        creator_display_name: tour.creator_name,
        supporter_user_id: user.id,
        amount_usd: amount,
        tour_id: tour.id,
        status: 'completed'
      });
      await base44.analytics.track({
        eventName: 'creator_tipped',
        properties: { amount_usd: amount, tour_id: tour.id, creator: tour.creator_name }
      });
      setTipped(true);
    } catch (e) {
      console.error('Tip error', e);
      alert('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleUnlockTipping = async () => {
    if (user?.role === 'admin') {
      const updatedPacks = [...(user.unlocked_packs || []), 'creator_tip_jar_unlockables_v1'];
      await base44.auth.updateMe({ unlocked_packs: updatedPacks });
      setShowPaywall(false);
      if (selectedAmount) sendTip(selectedAmount);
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

  return (
    <div className="neumorphic-card p-6 rounded-2xl mb-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 bg-pink-100 rounded-full flex items-center justify-center">
          <Heart className="w-5 h-5 text-pink-600" />
        </div>
        <div>
          <h3 className="font-bold text-gray-800">Support the Creator</h3>
          <p className="text-sm text-gray-500">This tour was made by <span className="font-semibold text-gray-700">{tour.creator_name}</span></p>
        </div>
      </div>

      {tipped ? (
        <div className="bg-pink-50 border border-pink-200 rounded-xl p-4 text-center">
          <p className="text-pink-700 font-semibold text-lg">💖 Thank you for your support!</p>
          <p className="text-pink-500 text-sm mt-1">Your tip helps creators keep making great tours.</p>
        </div>
      ) : (
        <>
          <p className="text-sm text-gray-600 mb-4">Enjoying the tour? Leave a tip to show your appreciation.</p>
          <div className="flex gap-3">
            {TIP_AMOUNTS.map((amount) => (
              <button
                key={amount}
                onClick={() => handleTipClick(amount)}
                disabled={loading}
                className="flex-1 py-3 rounded-xl bg-pink-500 text-white font-bold text-lg hover:bg-pink-600 active:scale-95 transition-all disabled:opacity-50"
              >
                ${amount}
              </button>
            ))}
          </div>
          {!hasUnlockedTipping && (
            <p className="text-xs text-gray-400 mt-2 text-center">Tapping a tip amount will prompt a one-time $2.99 unlock to enable tipping.</p>
          )}
        </>
      )}

      {showPaywall && (
        <CreatorTipJarPaywall
          onClose={() => setShowPaywall(false)}
          onPurchase={handleUnlockTipping}
          onRestore={async () => {
          const { restorePurchases } = await import('../utils/IAPPurchase');
          const result = await restorePurchases();
          if (result.success) {
            setShowPaywall(false);
            window.location.reload();
          } else {
            alert(result.error || 'No purchases found to restore.');
          }
        }}
        />
      )}
    </div>
  );
}