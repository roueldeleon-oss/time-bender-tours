import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Mail } from 'lucide-react';

const SUPPORT_EMAIL = 'support@timebendertours.com';

const SECTIONS = [
  {
    number: '1',
    heading: 'Eligibility',
    body: 'You must be at least 18 years old, or the age of majority in your jurisdiction, to use the Services on your own. If you are under that age, you may use the Services only with permission and supervision from a parent or legal guardian.',
  },
  {
    number: '2',
    heading: 'License to Use the Services',
    body: 'Subject to these Terms, Time Bender Tours grants you a limited, non-exclusive, non-transferable, revocable license to access and use the Services for your personal, non-commercial use.',
    list: [
      'copy, modify, distribute, sell, or lease any part of the Services',
      'reverse engineer or attempt to extract source code except where prohibited by law',
      'use the Services for unlawful, harmful, or fraudulent purposes',
      'interfere with the operation or security of the Services',
    ],
    listPrefix: 'You may not:',
  },
  {
    number: '3',
    heading: 'Accounts',
    body: 'Some features may require an account. You are responsible for maintaining the confidentiality of your login credentials and for all activity under your account. You agree to provide accurate information and keep it up to date.',
  },
  {
    number: '4',
    heading: 'Tours, Maps, and Content',
    body: 'Time Bender Tours provides self-guided tours, maps, location-based content, and related experiences for informational and entertainment purposes.',
    listPrefix: 'You understand and agree that:',
    list: [
      'tour content, stop details, hours, access, and business information may change',
      'map accuracy, route conditions, and availability may vary',
      'you are responsible for your own safety, awareness, and judgment while using the Services',
      'the Services are not a substitute for emergency guidance, traffic guidance, or professional advice',
    ],
    footer: 'Always use caution, follow local laws and posted signage, and pay attention to your surroundings.',
  },
  {
    number: '5',
    heading: 'Premium Features and Purchases',
    body: 'Certain features may require payment, including one-time premium unlocks or other paid content.\n\nIf you make a purchase through the Apple App Store or Google Play, the transaction is processed by the applicable platform and may be subject to that platform\'s terms, conditions, and policies in addition to these Terms.\n\nPremium access may be tied to your account, platform, or store purchase record, depending on how the feature is implemented.',
  },
  {
    number: '6',
    heading: 'Refunds',
    body: `Except where required by law, purchases are generally non-refundable through Time Bender Tours. If you made a purchase through Apple App Store or Google Play, refund requests, billing disputes, and related support may be handled by the applicable platform under its policies.\n\nIf you experience a technical issue with a purchase, contact us at ${SUPPORT_EMAIL} and we will try to help.`,
  },
  {
    number: '7',
    heading: 'User Conduct',
    listPrefix: 'You agree not to:',
    list: [
      'use the Services in any way that violates applicable law',
      'upload or transmit malicious code, spam, or harmful material',
      'attempt to access accounts, data, or systems without authorization',
      'misuse location-based features',
      'infringe the intellectual property or other rights of others',
    ],
  },
  {
    number: '8',
    heading: 'Intellectual Property',
    body: 'The Services, including all app content, text, graphics, branding, tour content, maps, design elements, software, and other materials, are owned by or licensed to Time Bender Tours and are protected by applicable intellectual property laws.\n\nThese Terms do not transfer any ownership rights to you.',
  },
  {
    number: '9',
    heading: 'Feedback',
    body: 'If you send us ideas, suggestions, or feedback, you agree that we may use them without restriction or compensation to you.',
  },
  {
    number: '10',
    heading: 'Third-Party Services',
    body: 'The Services may include links to, integrations with, or content from third-party services, such as map providers, app stores, payment platforms, or external businesses and locations. We are not responsible for third-party services or content.',
  },
  {
    number: '11',
    heading: 'Service Availability',
    body: 'We may update, modify, suspend, or discontinue all or part of the Services at any time, with or without notice. We do not guarantee that the Services will always be available, uninterrupted, secure, or error-free.',
  },
  {
    number: '12',
    heading: 'Disclaimer of Warranties',
    body: 'The Services are provided on an "as is" and "as available" basis. To the fullest extent permitted by law, Time Bender Tours disclaims all warranties, express or implied, including warranties of merchantability, fitness for a particular purpose, non-infringement, and availability.',
    listPrefix: 'We do not guarantee that:',
    list: [
      'the Services will be uninterrupted or error-free',
      'tour or map content will always be complete, current, or accurate',
      'any issues will be corrected immediately',
    ],
  },
  {
    number: '13',
    heading: 'Limitation of Liability',
    body: 'To the fullest extent permitted by law, Time Bender Tours and its affiliates, officers, employees, partners, and licensors will not be liable for any indirect, incidental, special, consequential, exemplary, or punitive damages, or for any loss of profits, revenue, data, goodwill, or business opportunity arising out of or related to your use of the Services.\n\nTo the fullest extent permitted by law, our total liability for any claim arising out of or related to the Services will not exceed the greater of:\n• the amount you paid us for the relevant paid feature in the 12 months before the claim',
  },
  {
    number: '14',
    heading: 'Indemnification',
    body: 'You agree to defend, indemnify, and hold harmless Time Bender Tours and its affiliates, officers, employees, partners, and licensors from and against claims, liabilities, damages, losses, and expenses arising from your misuse of the Services, your violation of these Terms, or your violation of any law or third-party rights.',
  },
  {
    number: '15',
    heading: 'Termination',
    body: 'We may suspend or terminate your access to the Services at any time if we believe you violated these Terms, created risk for us or others, or used the Services unlawfully.',
  },
  {
    number: '16',
    heading: 'Changes to These Terms',
    body: 'We may update these Terms from time to time. If we make material changes, we will update the Effective Date and may provide additional notice where appropriate. Your continued use of the Services after updated Terms take effect means you accept the revised Terms.',
  },
  {
    number: '17',
    heading: 'Governing Law',
    body: 'These Terms are governed by the laws of the State of Georgia, without regard to conflict of law principles, except where applicable law requires otherwise.',
  },
  {
    number: '18',
    heading: 'Contact Us',
    body: 'If you have questions about these Terms, contact us at:\n\nTime Bender Tours\n300 Peachtree St NE 8L\nAtlanta, GA 30308\nsupport@timebendertours.com',
  },
];

export default function TermsOfUse() {
  base44.analytics.track({ eventName: 'support_terms_opened' });

  const handleEmailSupport = () => {
    base44.analytics.track({ eventName: 'support_email_clicked', properties: { source_surface: 'terms_page' } });
    window.location.href = `mailto:${SUPPORT_EMAIL}?subject=Terms%20of%20Use%20Question`;
  };

  return (
    <div className="min-h-screen bg-[#e0e0e0]">
      <div className="max-w-2xl mx-auto px-4 pb-16 pt-4">

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <Link to="/support">
            <Button variant="ghost" className="neumorphic-button-secondary bg-[#e0e0e0] text-gray-700 rounded-xl p-2">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Terms of Use</h1>
            <p className="text-xs text-gray-500 mt-0.5">Effective Date: April 4, 2026</p>
          </div>
        </div>

        {/* Intro */}
        <div className="neumorphic-card p-5 rounded-2xl mb-6">
          <p className="text-sm text-gray-700 leading-relaxed">
            Welcome to Time Bender Tours. These Terms of Use ("Terms") govern your access to and use of the Time Bender Tours app, website, maps, tours, content, and related services (collectively, the "Services"). By using the Services, you agree to these Terms. If you do not agree, do not use the Services.
          </p>
        </div>

        {/* Sections */}
        <div className="space-y-4 mb-8">
          {SECTIONS.map(section => (
            <div key={section.number} className="neumorphic-card p-5 rounded-2xl">
              <h2 className="text-sm font-bold text-gray-800 mb-2">
                {section.number}. {section.heading}
              </h2>
              {section.body && (
                <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line mb-2">
                  {section.body}
                </p>
              )}
              {section.listPrefix && (
                <p className="text-sm text-gray-600 mb-2">{section.listPrefix}</p>
              )}
              {section.list && (
                <ul className="space-y-1.5 mb-2">
                  {section.list.map(item => (
                    <li key={item} className="flex items-start gap-2 text-sm text-gray-600">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-indigo-400 flex-shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              )}
              {section.footer && (
                <p className="text-sm text-gray-600 leading-relaxed mt-2 italic">{section.footer}</p>
              )}
            </div>
          ))}
        </div>

        {/* Footer Contact */}
        <div className="neumorphic-card p-5 rounded-2xl">
          <h2 className="text-base font-bold text-gray-800 mb-1">Questions?</h2>
          <p className="text-sm text-gray-600 mb-4">
            If you have questions about these Terms, contact us at {SUPPORT_EMAIL}.
          </p>
          <button
            onClick={handleEmailSupport}
            className="neumorphic-button px-5 py-2.5 text-sm font-semibold text-gray-800 rounded-xl flex items-center gap-2"
          >
            <Mail className="w-4 h-4" />
            Email Support
          </button>
        </div>

      </div>
    </div>
  );
}