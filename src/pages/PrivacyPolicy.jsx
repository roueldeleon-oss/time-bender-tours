import { ArrowLeft, Shield, Eye, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from '@/components/ui/button';

export default function PrivacyPolicyPage() {
  return (
    <div className="py-12 px-6 bg-[#e0e0e0]">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Link to={createPageUrl('Home')}>
            <Button className="neumorphic-button-secondary bg-[#e0e0e0] text-gray-700 rounded-xl px-4 py-2">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-4xl font-bold text-gray-800">Privacy Policy</h1>
            <p className="text-gray-600 mt-2">Effective Date: January 15, 2025</p>
          </div>
        </div>

        <div className="neumorphic-card p-8 rounded-3xl space-y-8">
          
          <section>
            <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-3">
              <Eye className="w-6 h-6 text-blue-500" />
              What Information We Collect
            </h2>
            <div className="space-y-4 text-gray-700">
              <p>Time Bender Tours collects information to provide you with personalized historical experiences:</p>
              
              <div className="neumorphic-feature-card p-6 rounded-xl">
                <h3 className="font-semibold mb-3">Account Information</h3>
                <ul className="list-disc ml-6 space-y-2">
                  <li>Name and email address (provided during sign-up)</li>
                  <li>Profile preferences and settings</li>
                  <li>Tour history and bookmarks</li>
                </ul>
              </div>

              <div className="neumorphic-feature-card p-6 rounded-xl">
                <h3 className="font-semibold mb-3">Location & Usage Data</h3>
                <ul className="list-disc ml-6 space-y-2">
                  <li>GPS location when using AR camera features (with your permission)</li>
                  <li>Photos you choose to capture and share</li>
                  <li>Tour completion data and preferences</li>
                  <li>App usage analytics for performance improvements</li>
                </ul>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-800 mb-4">How We Use Your Information</h2>
            <div className="neumorphic-feature-card p-6 rounded-xl">
              <ul className="list-disc ml-6 space-y-2 text-gray-700">
                <li>Provide personalized tour recommendations based on your interests</li>
                <li>Enable AR features and location-based historical content</li>
                <li>Allow you to save and share your discoveries</li>
                <li>Improve our services and develop new features</li>
                <li>Send you updates about new tours in your area (with consent)</li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-3">
              <Shield className="w-6 h-6 text-green-500" />
              How We Protect Your Data
            </h2>
            <div className="space-y-4 text-gray-700">
              <div className="neumorphic-feature-card p-6 rounded-xl">
                <ul className="list-disc ml-6 space-y-2">
                  <li>All data encrypted in transit and at rest</li>
                  <li>Secure authentication through industry-standard OAuth 2.0</li>
                  <li>Regular security audits and updates</li>
                  <li>Access controls ensure you only see your own data</li>
                  <li>No selling of personal data to third parties</li>
                </ul>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Data Sharing</h2>
            <div className="neumorphic-feature-card p-6 rounded-xl text-gray-700">
              <p className="mb-4">We do not sell your personal information. We may share data only in these limited circumstances:</p>
              <ul className="list-disc ml-6 space-y-2">
                <li><strong>With your consent:</strong> When you choose to share tours or discoveries publicly</li>
                <li><strong>Service providers:</strong> Trusted partners who help us operate the app (they cannot use data for other purposes)</li>
                <li><strong>Legal requirements:</strong> When required by law or to protect safety</li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-3">
              <Trash2 className="w-6 h-6 text-red-500" />
              Your Rights & Controls
            </h2>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="neumorphic-feature-card p-6 rounded-xl">
                <h3 className="font-semibold mb-3 text-gray-800">Access & Portability</h3>
                <ul className="text-sm text-gray-700 space-y-2">
                  <li>• Request a copy of your data</li>
                  <li>• Export your tour history</li>
                  <li>• View what information we have</li>
                </ul>
              </div>
              <div className="neumorphic-feature-card p-6 rounded-xl">
                <h3 className="font-semibold mb-3 text-gray-800">Control & Deletion</h3>
                <ul className="text-sm text-gray-700 space-y-2">
                  <li>• Correct inaccurate information</li>
                  <li>• Delete your account and data</li>
                  <li>• Opt out of marketing communications</li>
                </ul>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Data Retention</h2>
            <div className="neumorphic-feature-card p-6 rounded-xl text-gray-700">
              <ul className="list-disc ml-6 space-y-2">
                <li><strong>Account data:</strong> Retained while your account is active, deleted within 30 days of account closure</li>
                <li><strong>Tour history:</strong> Kept for 2 years to provide recommendations, then anonymized</li>
                <li><strong>Photos:</strong> Deleted immediately when you remove them, or within 30 days of account closure</li>
                <li><strong>Analytics data:</strong> Anonymized after 12 months, used only for app improvements</li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Contact Us</h2>
            <div className="neumorphic-feature-card p-6 rounded-xl">
              <p className="text-gray-700 mb-4">
                If you have questions about this privacy policy or want to exercise your rights, contact us:
              </p>
              <div className="space-y-2 text-gray-700">
                <p><strong>Email:</strong> privacy@timebendertours.com</p>
                <p><strong>Response time:</strong> Within 5 business days</p>
              </div>
            </div>
          </section>

          <section className="border-t pt-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Updates to This Policy</h2>
            <p className="text-gray-700">
              We may update this privacy policy occasionally. We'll notify you of significant changes via email or app notification. 
              Your continued use of Time Bender Tours after changes take effect constitutes acceptance of the new policy.
            </p>
          </section>

        </div>
      </div>
    </div>
  );
}