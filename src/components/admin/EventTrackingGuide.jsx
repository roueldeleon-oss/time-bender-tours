import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Code, Copy, Check, BookOpen } from 'lucide-react';

const TRACKING_PLAN = [
  {
    category: 'Onboarding',
    color: 'bg-blue-100 text-blue-700',
    events: [
      { name: 'page_view', trigger: 'Every page load', props: ['page_name'], where: 'Layout.js — useEffect on route change' },
      { name: 'signup_started', trigger: 'Sign-up modal opens', props: ['source'], where: 'SignUpModal.jsx — onOpen' },
      { name: 'signup_completed', trigger: 'Email submitted successfully', props: ['signup_type'], where: 'SignUpModal.jsx — onSubmit success' },
    ]
  },
  {
    category: 'Tour Discovery',
    color: 'bg-purple-100 text-purple-700',
    events: [
      { name: 'tour_viewed', trigger: 'User opens a tour detail', props: ['tour_id', 'tour_title', 'tour_type'], where: 'ToursDiscovery.jsx / TourExperience.jsx' },
      { name: 'tour_started', trigger: 'User taps Start Tour', props: ['tour_id', 'tour_title'], where: 'TourNavigator.jsx — onStart' },
      { name: 'tour_complete', trigger: 'Last stop checked in', props: ['tour_id', 'duration_minutes'], where: 'TourComplete.jsx — onMount' },
    ]
  },
  {
    category: 'Map & POI',
    color: 'bg-green-100 text-green-700',
    events: [
      { name: 'map_opened', trigger: 'Atlanta Map page loads', props: ['access_level'], where: 'AtlantaMap.jsx — useEffect' },
      { name: 'poi_tapped', trigger: 'User taps a POI pin', props: ['poi_id', 'poi_name', 'filter'], where: 'AtlantaMap.jsx — marker onClick' },
      { name: 'filter_applied', trigger: 'User selects a map filter', props: ['filter_name'], where: 'MapFilterBar.jsx — handleClick' },
      { name: 'neighborhood_selected', trigger: 'User selects a neighborhood', props: ['neighborhood_id', 'neighborhood_name'], where: 'AtlantaMap.jsx — neighborhood click' },
    ]
  },
  {
    category: 'Paywall & Purchase',
    color: 'bg-red-100 text-red-700',
    events: [
      { name: 'paywall_shown', trigger: 'Paywall modal opens', props: ['sku', 'source'], where: 'Each *Paywall.jsx — onOpen' },
      { name: 'paywall_dismissed', trigger: 'User closes paywall without buying', props: ['sku'], where: 'Each *Paywall.jsx — onDismiss' },
      { name: 'checkout_started', trigger: 'User taps Buy / Unlock button', props: ['sku', 'price_usd'], where: 'CheckoutButton.jsx — onClick' },
      { name: 'purchase_completed', trigger: 'Stripe webhook success (server)', props: ['sku', 'user_id'], where: 'stripeWebhook.js — after entitlement grant' },
      { name: 'map_unlock_tapped', trigger: 'Taps unlock on locked map', props: [], where: 'MapLockedStateCard.jsx — onUnlockClick' },
    ]
  },
  {
    category: 'Camera & AR',
    color: 'bg-yellow-100 text-yellow-700',
    events: [
      { name: 'camera_opened', trigger: 'User navigates to Camera page', props: ['mode'], where: 'Camera.jsx — useEffect' },
      { name: 'photo_captured', trigger: 'Photo taken successfully', props: ['mode'], where: 'Camera.jsx — after capture' },
      { name: 'ar_overlay_viewed', trigger: 'AR overlay renders', props: ['landmark'], where: 'AROverlay.jsx — onLoad' },
    ]
  },
  {
    category: 'Group & Social',
    color: 'bg-teal-100 text-teal-700',
    events: [
      { name: 'group_session_created', trigger: 'Host creates a session', props: ['tour_id'], where: 'GroupSession.jsx — onCreate' },
      { name: 'group_session_joined', trigger: 'Member joins via code', props: ['session_id'], where: 'GroupSession.jsx — onJoin' },
      { name: 'tour_shared', trigger: 'User shares a tour', props: ['tour_id', 'method'], where: 'TourSharing.jsx — onShare' },
    ]
  },
];

const SNIPPET = `// Paste this helper anywhere you need to track
import { base44 } from '@/api/base44Client';

export function track(eventName, properties = {}) {
  // Base44 built-in analytics (Mixpanel/Pendo compatible)
  base44.analytics.track({ eventName, properties });

  // Also write to AuditEvent entity for the admin dashboard
  base44.entities.AuditEvent.create({
    event_name: eventName,
    user_email: 'anonymous', // replace with user.email when available
    properties,
  }).catch(() => {}); // fire-and-forget
}

// Usage example:
// track('paywall_shown', { sku: 'feature_atlanta_interactive_map', source: 'map_locked_card' });`;

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button onClick={copy} className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-800 transition-colors">
      {copied ? <><Check className="w-3 h-3 text-green-500" />Copied</> : <><Copy className="w-3 h-3" />Copy</>}
    </button>
  );
}

export default function EventTrackingGuide() {
  const [openCat, setOpenCat] = useState(null);

  return (
    <div className="space-y-6">
      {/* Helper snippet */}
      <Card className="neumorphic-card">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Code className="w-5 h-5 text-indigo-500" />
            Tracking Helper Snippet
          </CardTitle>
          <CopyButton text={SNIPPET} />
        </CardHeader>
        <CardContent>
          <pre className="bg-gray-900 text-green-400 text-xs rounded-xl p-4 overflow-x-auto whitespace-pre">{SNIPPET}</pre>
          <p className="text-xs text-gray-500 mt-3">
            This writes to both <strong>Base44 Analytics</strong> (Mixpanel/Pendo compatible) and the <strong>AuditEvent entity</strong> so the dashboard above is populated in real time.
          </p>
        </CardContent>
      </Card>

      {/* Tracking plan */}
      <Card className="neumorphic-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-purple-500" />
            Tracking Plan — {TRACKING_PLAN.reduce((s, c) => s + c.events.length, 0)} events across {TRACKING_PLAN.length} categories
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {TRACKING_PLAN.map((cat) => (
              <div key={cat.category} className="border border-gray-200 rounded-xl overflow-hidden">
                <button
                  className="w-full flex items-center justify-between px-4 py-3 bg-gray-50 hover:bg-gray-100 transition-colors"
                  onClick={() => setOpenCat(openCat === cat.category ? null : cat.category)}
                >
                  <div className="flex items-center gap-2">
                    <Badge className={cat.color}>{cat.category}</Badge>
                    <span className="text-sm text-gray-500">{cat.events.length} events</span>
                  </div>
                  <span className="text-gray-400 text-sm">{openCat === cat.category ? '▲' : '▼'}</span>
                </button>
                {openCat === cat.category && (
                  <div className="divide-y divide-gray-100">
                    {cat.events.map((ev) => (
                      <div key={ev.name} className="px-4 py-3 grid grid-cols-1 md:grid-cols-3 gap-2 text-sm">
                        <div>
                          <code className="text-xs bg-gray-100 text-indigo-700 px-2 py-0.5 rounded font-mono">{ev.name}</code>
                          <p className="text-xs text-gray-500 mt-1">{ev.trigger}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-400 font-semibold uppercase mb-1">Props</p>
                          <div className="flex flex-wrap gap-1">
                            {ev.props.length === 0
                              ? <span className="text-xs text-gray-400">none</span>
                              : ev.props.map(p => <code key={p} className="text-xs bg-indigo-50 text-indigo-600 px-1.5 py-0.5 rounded">{p}</code>)
                            }
                          </div>
                        </div>
                        <div>
                          <p className="text-xs text-gray-400 font-semibold uppercase mb-1">Where to add</p>
                          <p className="text-xs text-gray-600 font-mono">{ev.where}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}