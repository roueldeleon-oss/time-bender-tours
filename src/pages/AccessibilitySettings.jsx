import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Lock, Download, Check, Eye, Type, Volume2, Smartphone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import AccessibilityPaywall from '../components/accessibility/AccessibilityPaywall';

export default function AccessibilitySettings() {
  const [user, setUser] = useState(null);
  const [hasPlus, setHasPlus] = useState(false);
  const [showPaywall, setShowPaywall] = useState(false);
  const [profile, setProfile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const currentUser = await base44.auth.me();
        setUser(currentUser);
        const packs = currentUser.unlocked_packs || [];
        if (currentUser.role === 'admin' || packs.includes('accessibility_enhancements_plus_v1')) {
          setHasPlus(true);
        }

        // Load existing profile
        const profiles = await base44.entities.AccessibilityProfile.filter({ user_id: currentUser.id });
        if (profiles.length > 0) {
          setProfile(profiles[0]);
        } else {
          // Create default profile
          const defaultProfile = await base44.entities.AccessibilityProfile.create({
            user_id: currentUser.id,
            high_contrast_ar: false,
            large_type_maps: false,
            enhanced_voiceover: false,
            haptics_enabled: true,
            haptics_intensity: 'medium',
            reduce_motion: false,
            reduce_transparency: false,
            text_scale_multiplier: 1.0,
            map_label_scale_multiplier: 1.0
          });
          setProfile(defaultProfile);
        }
      } catch (error) {
        console.log("User not logged in");
      }
    };
    fetchUser();
  }, []);

  const handleToggle = async (field, value) => {
    if (!hasPlus && ['high_contrast_ar', 'large_type_maps', 'enhanced_voiceover'].includes(field)) {
      setShowPaywall(true);
      await base44.analytics.track({
        eventName: 'accessibility_paywall_viewed',
        properties: { source: 'settings', field }
      });
      return;
    }

    setSaving(true);
    const updated = { ...profile, [field]: value };
    await base44.entities.AccessibilityProfile.update(profile.id, { [field]: value });
    setProfile(updated);
    setSaving(false);

    await base44.analytics.track({
      eventName: 'accessibility_setting_changed',
      properties: { field, value }
    });
  };

  const handleExport = () => {
    if (!hasPlus) {
      setShowPaywall(true);
      return;
    }

    const exportData = {
      version: '1.0',
      exported_at: new Date().toISOString(),
      user_id: user.id,
      settings: {
        high_contrast_ar: profile.high_contrast_ar,
        large_type_maps: profile.large_type_maps,
        enhanced_voiceover: profile.enhanced_voiceover,
        haptics_enabled: profile.haptics_enabled,
        haptics_intensity: profile.haptics_intensity,
        reduce_motion: profile.reduce_motion,
        reduce_transparency: profile.reduce_transparency,
        text_scale_multiplier: profile.text_scale_multiplier,
        map_label_scale_multiplier: profile.map_label_scale_multiplier
      }
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tbt-accessibility-profile-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);

    setExportSuccess(true);
    setTimeout(() => setExportSuccess(false), 3000);

    base44.analytics.track({
      eventName: 'accessibility_profile_exported',
      properties: { user_id: user.id }
    });
  };

  const handlePurchase = async () => {
    await base44.analytics.track({
      eventName: 'accessibility_plus_purchase_initiated',
      properties: { source: 'settings' }
    });

    if (user?.role === 'admin') {
      const updatedPacks = [...(user.unlocked_packs || []), 'accessibility_enhancements_plus_v1'];
      await base44.auth.updateMe({ unlocked_packs: updatedPacks });
      setHasPlus(true);
      setShowPaywall(false);
    } else {
      if (window !== window.top) {
        alert('Checkout is only available in the published app.');
        return;
      }
      const response = await base44.functions.invoke('createCheckout', {
        sku: 'addon_accessibility_plus',
        successUrl: `${window.location.origin}/Success?sku=addon_accessibility_plus`,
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
      setHasPlus(refreshed.role === 'admin' || (refreshed.unlocked_packs || []).includes('accessibility_enhancements_plus_v1'));
      setShowPaywall(false);
      alert(`Restored ${result.count} purchase(s) successfully.`);
    } else {
      alert(result.error || 'No purchases found to restore.');
    }
  };

  if (!user || !profile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-4xl mx-auto">
        <Link to={createPageUrl('Profile')}>
          <Button variant="ghost" className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Profile
          </Button>
        </Link>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-gray-900">
              Accessibility Settings
            </CardTitle>
            <p className="text-gray-600">
              Customize your tour experience • Core accessibility always free
            </p>
          </CardHeader>

          <CardContent className="space-y-8">
            {/* Free Core Features */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <Check className="w-5 h-5 text-green-600" />
                Always Free
              </h3>
              <div className="space-y-3 text-gray-600 text-sm">
                <p>✓ Captions for all audio content</p>
                <p>✓ Standard voiceover narration</p>
                <p>✓ Step-free route options (where supported)</p>
              </div>
            </div>

            {/* Premium Features */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <Eye className="w-5 h-5 text-blue-600" />
                  Premium Enhancements
                </h3>
                {!hasPlus && (
                  <Badge className="bg-blue-600 text-white">$2.99</Badge>
                )}
              </div>

              <div className="space-y-4">
                {/* High Contrast AR */}
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                      High-Contrast AR Overlays
                      {!hasPlus && <Lock className="w-4 h-4 text-gray-400" />}
                    </h4>
                    <p className="text-sm text-gray-600">Thicker outlines, darker backgrounds, simplified colors</p>
                  </div>
                  <Switch
                    checked={profile.high_contrast_ar}
                    onCheckedChange={(checked) => handleToggle('high_contrast_ar', checked)}
                    disabled={!hasPlus}
                  />
                </div>

                {/* Large Type Maps */}
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                      Large-Type Map Mode
                      {!hasPlus && <Lock className="w-4 h-4 text-gray-400" />}
                    </h4>
                    <p className="text-sm text-gray-600">Bigger labels, larger touch targets, increased spacing</p>
                  </div>
                  <Switch
                    checked={profile.large_type_maps}
                    onCheckedChange={(checked) => handleToggle('large_type_maps', checked)}
                    disabled={!hasPlus}
                  />
                </div>

                {/* Enhanced Voiceover */}
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                      Enhanced Voiceover
                      {!hasPlus && <Lock className="w-4 h-4 text-gray-400" />}
                    </h4>
                    <p className="text-sm text-gray-600">Richer descriptions optimized for screen readers</p>
                  </div>
                  <Switch
                    checked={profile.enhanced_voiceover}
                    onCheckedChange={(checked) => handleToggle('enhanced_voiceover', checked)}
                    disabled={!hasPlus}
                  />
                </div>

                {/* Haptics (always available) */}
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900">Haptic Feedback</h4>
                    <p className="text-sm text-gray-600">Vibration for turn-by-turn and POI arrivals</p>
                  </div>
                  <Switch
                    checked={profile.haptics_enabled}
                    onCheckedChange={(checked) => handleToggle('haptics_enabled', checked)}
                  />
                </div>

                {profile.haptics_enabled && (
                  <div className="ml-4 p-4 bg-white border rounded-lg">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Intensity
                    </label>
                    <div className="flex gap-2">
                      {['low', 'medium', 'high'].map((intensity) => (
                        <button
                          key={intensity}
                          onClick={() => handleToggle('haptics_intensity', intensity)}
                          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                            profile.haptics_intensity === intensity
                              ? 'bg-blue-600 text-white'
                              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          }`}
                        >
                          {intensity.charAt(0).toUpperCase() + intensity.slice(1)}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Reduce Motion */}
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900">Reduce Motion</h4>
                    <p className="text-sm text-gray-600">Minimize animations and transitions</p>
                  </div>
                  <Switch
                    checked={profile.reduce_motion}
                    onCheckedChange={(checked) => handleToggle('reduce_motion', checked)}
                  />
                </div>

                {/* Reduce Transparency */}
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900">Reduce Transparency</h4>
                    <p className="text-sm text-gray-600">Remove transparency from UI elements</p>
                  </div>
                  <Switch
                    checked={profile.reduce_transparency}
                    onCheckedChange={(checked) => handleToggle('reduce_transparency', checked)}
                  />
                </div>
              </div>

              {!hasPlus && (
                <Button
                  onClick={() => setShowPaywall(true)}
                  className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white py-4"
                >
                  Unlock Premium Features for $2.99
                </Button>
              )}
            </div>

            {/* Export */}
            {hasPlus && (
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Export Preferences</h3>
                <p className="text-sm text-gray-600 mb-4">
                  Download your accessibility settings as JSON for backup or device migration
                </p>
                <Button
                  onClick={handleExport}
                  variant="outline"
                  className="flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  Export Settings
                </Button>
                {exportSuccess && (
                  <p className="text-sm text-green-600 mt-2 flex items-center gap-1">
                    <Check className="w-4 h-4" />
                    Exported successfully!
                  </p>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {showPaywall && (
        <AccessibilityPaywall
          onClose={() => setShowPaywall(false)}
          onPurchase={handlePurchase}
          onRestore={handleRestore}
        />
      )}
    </div>
  );
}