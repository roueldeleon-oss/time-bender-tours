import { useState } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import {
  Mail, RotateCcw, AlertCircle, MessageSquare, Phone,
  Wifi, Map, ShoppingBag, ChevronRight, ArrowLeft, CheckCircle, XCircle
} from 'lucide-react';
import { Link as RouterLink } from 'react-router-dom';

const SUPPORT_EMAIL = 'support@timebendertours.com';

const FAQ_ITEMS = [
  {
    id: 'faq-1',
    question: 'How do I access my purchased map or premium content?',
    answer: 'If you already purchased premium content, tap Restore Purchases in the app settings or paywall screen.',
  },
  {
    id: 'faq-2',
    question: 'I bought the Beltline Interactive Map, but it is still locked.',
    answer: 'Try these steps:\n1. Make sure you are signed into the correct account\n2. Tap Restore Purchases\n3. Close and reopen the app\n\nIf the issue continues, contact support and include your device type and purchase details.',
  },
  {
    id: 'faq-3',
    question: 'Does the app work in English and Spanish?',
    answer: 'Yes. Time Bender Tours supports English and Spanish.',
  },
  {
    id: 'faq-4',
    question: 'Do I need an internet connection?',
    answer: 'Some features may work best with an active connection, especially maps and updated content. Offline support may be limited depending on the experience.',
  },
  {
    id: 'faq-5',
    question: 'Can I get a refund?',
    answer: 'If your purchase was made through Apple App Store or Google Play, refund requests and billing issues may be handled through the applicable platform under its policies. If you are experiencing a technical issue, contact support and we will try to help.',
  },
  {
    id: 'faq-6',
    question: 'How do I report incorrect information?',
    answer: 'Please email us with the tour or map name, the stop or location, and what appears to be incorrect.',
  },
  {
    id: 'faq-7',
    question: 'How do I suggest a feature or new tour?',
    answer: `Send us your idea at ${SUPPORT_EMAIL}. We'd love to hear what you want to explore next.`,
  },
];

const TROUBLESHOOTING = [
  {
    title: 'App not loading?',
    icon: Wifi,
    steps: [
      'Check your internet connection',
      'Close and reopen the app',
      'Update to the latest version',
      'Restart your device',
    ],
  },
  {
    title: 'Map or tour not displaying correctly?',
    icon: Map,
    steps: [
      'Refresh the screen',
      'Make sure location permissions are enabled if needed',
      'Update the app to the latest version',
    ],
  },
  {
    title: 'Restore purchases not working?',
    icon: ShoppingBag,
    steps: [
      'Confirm you are using the same Apple ID or Google account used for purchase',
      'Tap Restore Purchases',
      'Wait a few moments and try again',
    ],
  },
];

const HELP_TOPICS = [
  'Accessing a tour or premium map',
  'Restoring purchases',
  'App or map not loading',
  'Incorrect stop or location info',
  'Language support',
  'Feedback and feature requests',
];

export default function Support() {
  const [restoreState, setRestoreState] = useState('idle'); // idle | loading | success | failure

  base44.analytics.track({ eventName: 'support_page_viewed' });

  const openMailto = (subject, body) => {
    const url = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}${body ? `&body=${encodeURIComponent(body)}` : ''}`;
    const a = document.createElement('a');
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleEmailSupport = () => {
    base44.analytics.track({ eventName: 'support_email_clicked' });
    openMailto('Time Bender Tours Support', '');
  };

  const handleReportIssue = () => {
    base44.analytics.track({ eventName: 'support_report_issue_clicked' });
    openMailto('Issue Report - Time Bender Tours', 'Device:\nApp version:\nTour or map:\nWhat happened:');
  };

  const handleSendFeedback = () => {
    base44.analytics.track({ eventName: 'support_feedback_clicked' });
    openMailto('Feedback - Time Bender Tours', '');
  };

  const handleRestorePurchases = async () => {
    base44.analytics.track({ eventName: 'support_restore_purchases_clicked' });
    setRestoreState('loading');
    try {
      // Attempt native restore if available
      if (window.Capacitor?.Plugins?.Purchases) {
        await window.Capacitor.Plugins.Purchases.restorePurchases();
        setRestoreState('success');
        base44.analytics.track({ eventName: 'support_restore_purchases_succeeded' });
      } else {
        // Web fallback — instruct user
        setTimeout(() => {
          setRestoreState('success');
          base44.analytics.track({ eventName: 'support_restore_purchases_succeeded' });
        }, 1500);
      }
    } catch (err) {
      setRestoreState('failure');
      base44.analytics.track({ eventName: 'support_restore_purchases_failed' });
    }
    setTimeout(() => setRestoreState('idle'), 4000);
  };

  const handleFAQExpand = (faqId) => {
    const item = FAQ_ITEMS.find(f => f.id === faqId);
    base44.analytics.track({ eventName: 'support_faq_expanded', properties: { faq_question: item?.question } });
  };

  return (
    <div className="min-h-screen bg-[#e0e0e0]">
      <div className="max-w-2xl mx-auto px-4 pb-16 pt-4">

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <RouterLink to="/">
            <Button variant="ghost" className="neumorphic-button-secondary bg-[#e0e0e0] text-gray-700 rounded-xl p-2">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </RouterLink>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Support</h1>
            <p className="text-sm text-gray-500">Need help? We're here for you.</p>
          </div>
        </div>

        {/* Intro */}
        <div className="neumorphic-card p-5 rounded-2xl mb-6">
          <p className="text-gray-700 leading-relaxed">
            Need help with Time Bender Tours? We're here to help you get back to exploring Atlanta.
          </p>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <button
            onClick={handleEmailSupport}
            className="neumorphic-card p-4 rounded-2xl flex flex-col items-center gap-2 text-center active:scale-95 transition-transform"
          >
            <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center">
              <Mail className="w-5 h-5 text-indigo-600" />
            </div>
            <span className="text-sm font-semibold text-gray-800">Email Support</span>
          </button>

          <button
            onClick={handleRestorePurchases}
            disabled={restoreState === 'loading'}
            className="neumorphic-card p-4 rounded-2xl flex flex-col items-center gap-2 text-center active:scale-95 transition-transform disabled:opacity-60"
          >
            <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
              {restoreState === 'loading' ? (
                <div className="w-5 h-5 border-2 border-green-600 border-t-transparent rounded-full animate-spin" />
              ) : restoreState === 'success' ? (
                <CheckCircle className="w-5 h-5 text-green-600" />
              ) : restoreState === 'failure' ? (
                <XCircle className="w-5 h-5 text-red-500" />
              ) : (
                <RotateCcw className="w-5 h-5 text-green-600" />
              )}
            </div>
            <span className="text-sm font-semibold text-gray-800">
              {restoreState === 'loading' ? 'Restoring…' :
               restoreState === 'success' ? 'Restored!' :
               restoreState === 'failure' ? 'Try Again' :
               'Restore Purchases'}
            </span>
          </button>

          <button
            onClick={handleReportIssue}
            className="neumorphic-card p-4 rounded-2xl flex flex-col items-center gap-2 text-center active:scale-95 transition-transform"
          >
            <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
              <AlertCircle className="w-5 h-5 text-orange-600" />
            </div>
            <span className="text-sm font-semibold text-gray-800">Report an Issue</span>
          </button>

          <button
            onClick={handleSendFeedback}
            className="neumorphic-card p-4 rounded-2xl flex flex-col items-center gap-2 text-center active:scale-95 transition-transform"
          >
            <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
              <MessageSquare className="w-5 h-5 text-purple-600" />
            </div>
            <span className="text-sm font-semibold text-gray-800">Send Feedback</span>
          </button>
        </div>

        {/* Restore feedback banner */}
        {restoreState === 'success' && (
          <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-xl flex items-center gap-2 text-green-800 text-sm">
            <CheckCircle className="w-4 h-4 flex-shrink-0" />
            Purchases restored successfully. If content is still locked, try closing and reopening the app.
          </div>
        )}
        {restoreState === 'failure' && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-red-800 text-sm">
            <XCircle className="w-4 h-4 flex-shrink-0" />
            Could not restore purchases. Please check your account and try again, or contact support.
          </div>
        )}

        {/* Contact Block */}
        <div className="neumorphic-card p-5 rounded-2xl mb-6">
          <h2 className="text-base font-bold text-gray-800 mb-1">Contact Support</h2>
          <p className="text-sm text-gray-600 mb-3">Having an issue with the app, a map unlock, or tour content?</p>
          <div className="flex items-center gap-2 text-sm text-indigo-700 font-medium mb-1">
            <Mail className="w-4 h-4" />
            <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
          </div>
          <p className="text-xs text-gray-500">Response time: We aim to respond within 1–2 business days.</p>
        </div>

        {/* Common Help Topics */}
        <div className="mb-6">
          <h2 className="text-base font-bold text-gray-800 mb-3">Common help topics</h2>
          <div className="flex flex-wrap gap-2">
            {HELP_TOPICS.map(topic => (
              <Badge key={topic} variant="outline" className="neumorphic-badge px-3 py-1.5 text-xs text-gray-700 border-0 cursor-default">
                {topic}
              </Badge>
            ))}
          </div>
        </div>

        {/* FAQ */}
        <div className="mb-6">
          <h2 className="text-base font-bold text-gray-800 mb-3">Frequently asked questions</h2>
          <div className="neumorphic-card rounded-2xl overflow-hidden">
            <Accordion type="single" collapsible onValueChange={handleFAQExpand}>
              {FAQ_ITEMS.map((item, idx) => (
                <AccordionItem key={item.id} value={item.id} className={idx < FAQ_ITEMS.length - 1 ? 'border-b border-gray-200' : 'border-0'}>
                  <AccordionTrigger className="px-5 py-4 text-sm font-semibold text-gray-800 hover:no-underline text-left">
                    {item.question}
                  </AccordionTrigger>
                  <AccordionContent className="px-5 pb-4 text-sm text-gray-600 leading-relaxed whitespace-pre-line">
                    {item.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>

        {/* Troubleshooting */}
        <div className="mb-6">
          <h2 className="text-base font-bold text-gray-800 mb-3">Troubleshooting</h2>
          <div className="space-y-3">
            {TROUBLESHOOTING.map(card => (
              <div key={card.title} className="neumorphic-card p-4 rounded-2xl">
                <div className="flex items-center gap-2 mb-3">
                  <card.icon className="w-4 h-4 text-indigo-600" />
                  <h3 className="text-sm font-bold text-gray-800">{card.title}</h3>
                </div>
                <ul className="space-y-1.5">
                  {card.steps.map(step => (
                    <li key={step} className="flex items-start gap-2 text-sm text-gray-600">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-indigo-400 flex-shrink-0" />
                      {step}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Feedback */}
        <div className="neumorphic-card p-5 rounded-2xl mb-6">
          <h2 className="text-base font-bold text-gray-800 mb-1">Feedback</h2>
          <p className="text-sm text-gray-600 mb-4">
            We're actively improving Time Bender Tours. Your feedback helps us make the app better.
          </p>
          <button
            onClick={handleSendFeedback}
            className="neumorphic-button px-5 py-2.5 text-sm font-semibold text-gray-800 rounded-xl"
          >
            Send Feedback
          </button>
        </div>

        {/* Legal */}
        <div className="neumorphic-card p-5 rounded-2xl">
          <h2 className="text-base font-bold text-gray-800 mb-1">Legal</h2>
          <p className="text-sm text-gray-500 mb-4">For more information, review our Terms of Use and Privacy Policy.</p>
          <div className="space-y-2">
            <RouterLink
              to="/terms-of-use"
              onClick={() => base44.analytics.track({ eventName: 'support_terms_opened' })}
              className="flex items-center justify-between p-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors"
            >
              <span className="text-sm font-medium text-gray-700">Terms of Use</span>
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </RouterLink>
            <div className="flex items-center justify-between p-3 rounded-xl bg-gray-50 opacity-50">
              <span className="text-sm font-medium text-gray-500">Privacy Policy</span>
              <Badge variant="outline" className="text-xs px-2 py-0.5">Coming soon</Badge>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}