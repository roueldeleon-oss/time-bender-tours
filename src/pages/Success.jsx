import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';

const SKU_NAMES = {
  'bundle_premium_neighborhood_pack': 'Neighborhoods: Food & Photo Pack',
  'addon_transformation_atlanta': 'Transformation Atlanta',
  'addon_pro_photo_tools': 'Pro Photo Tools',
  'addon_haunted_atl_lens': 'Haunted ATL Lens',
  'addon_time_capsule_keepsake': 'Time-Capsule Keepsake',
  'addon_accessibility_plus': 'Accessibility Enhancements Plus',
  'addon_friends_teams_mode': 'Friends & Teams Mode',
  'addon_creator_tipjar_unlockables': 'Creator Tip Jar + Unlockables',
  'feature_atlanta_interactive_map': 'Atlanta Interactive Map',
};

export default function SuccessPage() {
  const urlParams = new URLSearchParams(window.location.search);
  const sku = urlParams.get('sku');
  const productName = SKU_NAMES[sku] || urlParams.get('product') || 'Your purchase';
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    // Re-fetch user so entitlement is fresh after webhook processes
    // Poll briefly since webhook may take 1-2 seconds
    let attempts = 0;
    const interval = setInterval(async () => {
      attempts++;
      if (attempts >= 5) { setChecking(false); clearInterval(interval); return; }
      await base44.auth.me().catch(() => {});
      if (attempts === 5) setChecking(false);
    }, 1500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-6">
      <Card className="max-w-md w-full">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
          <CardTitle className="text-2xl">Payment Successful!</CardTitle>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <p className="text-gray-600">
            Thank you for your purchase of <strong>{productName}</strong>
          </p>
          <p className="text-sm text-gray-500 flex items-center justify-center gap-2">
            {checking ? (
              <><Loader2 className="w-3 h-3 animate-spin" /> Activating your content…</>
            ) : (
              'Your content is now unlocked and ready to explore.'
            )}
          </p>
          <div className="pt-4">
            <Link to={createPageUrl('ToursDiscovery')}>
              <Button className="w-full bg-indigo-600 hover:bg-indigo-700">
                Start Exploring Tours
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}