import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ShieldAlert } from 'lucide-react';
import SecurityDiffScanner from '../components/admin/SecurityDiffScanner';

export default function SecurityReview() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => setUser(null)).finally(() => setChecking(false));
  }, []);

  if (checking) {
    return (
      <div className="min-h-screen bg-[#e0e0e0] flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-red-500" />
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen bg-[#e0e0e0] flex items-center justify-center p-6">
        <div className="neumorphic-card p-8 rounded-2xl text-center max-w-sm">
          <ShieldAlert className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-900 mb-2">Admin Access Required</h2>
          <p className="text-gray-500 text-sm mb-4">This page is restricted to admin users.</p>
          <Button onClick={() => window.history.back()} className="neumorphic-button">Go Back</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#e0e0e0]">
      <div className="max-w-4xl mx-auto p-4">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <Link to={createPageUrl('AdminConsole')}>
            <Button className="neumorphic-button-secondary bg-[#e0e0e0] text-gray-700 rounded-xl px-3 py-2">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
              <ShieldAlert className="w-6 h-6 text-red-500" />
              Security Review Dashboard
            </h1>
            <p className="text-sm text-gray-500">Paste a code diff to get an AI-powered security scan against your stack's patterns</p>
          </div>
        </div>

        {/* What gets scanned */}
        <div className="neumorphic-card p-4 rounded-2xl mb-6">
          <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Scan Coverage</p>
          <div className="flex flex-wrap gap-2">
            {[
              'RLS rule changes', 'Auth / role checks', 'PII schema fields',
              'Monetization entity changes', 'Capacitor native APIs',
              'Backend function security', 'TanStack mutations', 'Hardcoded secrets', 'Input validation'
            ].map(label => (
              <span key={label} className="text-xs bg-white/70 text-gray-700 px-2 py-1 rounded-full border border-gray-200">{label}</span>
            ))}
          </div>
        </div>

        <SecurityDiffScanner />
      </div>
    </div>
  );
}