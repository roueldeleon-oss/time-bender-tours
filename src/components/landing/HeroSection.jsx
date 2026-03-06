import { useState, useEffect } from 'react';
import { ArrowRight, MapPin, Camera, Map, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import HeroCarousel from './HeroCarousel';
import AccessibilityCard from './AccessibilityCard';
import AITourGuideSearch from './AITourGuideSearch';
import LanguageToggle from './LanguageToggle';
import { useLanguage } from '@/components/context/LanguageContext';
import { getTranslations } from '@/components/translations/translations';

export default function HeroSection({ onCTAClick }) {
  const { language } = useLanguage();
  const t = getTranslations(language);
  const [showConsent, setShowConsent] = useState(false);
  const [showPreferences, setShowPreferences] = useState(false);
  const [prefs, setPrefs] = useState({
    personalized_tours: true,
    location_tracking: true,
    push_notifications: true,
    analytics: true,
    marketing_emails: false,
  });

  useEffect(() => {
    const hasConsented = localStorage.getItem('privacy_consent');
    if (!hasConsented) {
      setTimeout(() => setShowConsent(true), 3000);
    }
  }, []);

  const togglePref = (key) => setPrefs(p => ({ ...p, [key]: !p[key] }));

  const handleAcceptConsent = () => {
    localStorage.setItem('privacy_consent', 'true');
    localStorage.setItem('privacy_preferences', JSON.stringify(prefs));
    localStorage.setItem('consent_date', new Date().toISOString());
    setShowConsent(false);
    setShowPreferences(false);
  };

  const handleDeclineConsent = () => {
    localStorage.setItem('privacy_consent', 'declined');
    localStorage.setItem('privacy_preferences', JSON.stringify({ personalized_tours: false, location_tracking: false, push_notifications: false, analytics: false, marketing_emails: false }));
    localStorage.setItem('consent_date', new Date().toISOString());
    setShowConsent(false);
    setShowPreferences(false);
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center bg-[#e0e0e0] py-16 px-6">
      <div className="max-w-4xl mx-auto text-center">
        {/* Logo Container */}
        <div 
          className="neumorphic-card inline-block p-8 md:p-12 rounded-full mb-12 transition-all duration-300"
          style={{ backgroundColor: '#C5765E' }}
        >
          <img 
            src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/user_68aa3dfb2f82d754791c6b4b/c779be5f6_TimeBenderTours1.png"
            alt="Time Bender Tours Logo"
            className="w-20 h-20 md:w-32 md:h-32 lg:w-40 lg:h-40"
          />
        </div>

        {/* Hero Carousel */}
        <HeroCarousel />
        
        {/* Language Toggle - Prominent */}
        <div className="mb-8 flex justify-center">
          <LanguageToggle variant="prominent" />
        </div>

        {/* AI Tour Guide Search */}
        <div className="mb-12">
          <AITourGuideSearch />
        </div>

        {/* Description/Tagline */}
        <div className="mb-16">
          <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-6">
            {t.heroDescription}
          </p>
          
          {/* Accessibility Card */}
          <div className="mb-8">
            <AccessibilityCard />
          </div>
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
          <Link to={createPageUrl('ToursDiscovery')}>
            <Button className="neumorphic-button-green text-white px-8 py-4 text-lg font-semibold transition-all duration-300 flex items-center gap-3">
              <MapPin className="w-5 h-5" />
              {t.tryTourNow}
              <ArrowRight className="w-5 h-5" />
            </Button>
          </Link>
          
          <Link to={createPageUrl('TourCreator')}>
            <Button className="neumorphic-button-teal text-white px-8 py-4 text-lg font-semibold transition-all duration-300 flex items-center gap-3">
              <MapPin className="w-5 h-5" />
              {t.createTour}
              <ArrowRight className="w-5 h-5" />
            </Button>
          </Link>


          <Link to={createPageUrl('Camera')}>
            <Button className="neumorphic-button-purple text-white px-8 py-4 text-lg font-semibold transition-all duration-300 flex items-center gap-3">
              <Camera className="w-5 h-5" />
              {t.tryCamera}
            </Button>
          </Link>

          <Link to={createPageUrl('AtlantaMap')}>
            <Button className="neumorphic-button-blue text-white px-8 py-4 text-lg font-semibold transition-all duration-300 flex items-center gap-3">
              <Map className="w-5 h-5" />
              {t.navBeltline || 'New! Beltline Interactive'}
              <ArrowRight className="w-5 h-5" />
            </Button>
          </Link>
        </div>

        {/* Year Badge */}
        <div className="neumorphic-badge inline-block mt-12 px-6 py-3 rounded-full">
          <span className="text-gray-600 font-semibold">Time Bender Tours <span className="text-[#C5765E] font-bold">ATL</span> • Est. 2025</span>
        </div>
      </div>

      {/* Privacy Consent Modal */}
      {showConsent && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="neumorphic-card-dialog max-w-lg w-full p-8 rounded-2xl">
            <h3 className="text-2xl font-bold text-gray-800 mb-4">Your Privacy Matters</h3>
            <p className="text-gray-600 mb-6">
              We use cookies and collect some data to personalize your tours and improve our service. 
              You can explore the app without sharing data, but some features may be limited.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Button 
                onClick={handleAcceptConsent}
                className="flex-1 neumorphic-button bg-blue-500 text-white py-3 rounded-xl hover:bg-blue-600"
              >
                Accept & Personalize
              </Button>
              <Button 
                onClick={handleDeclineConsent}
                className="flex-1 neumorphic-button-secondary bg-[#e0e0e0] text-gray-700 py-3 rounded-xl"
              >
                Continue Without
              </Button>
            </div>
            <div className="mt-4 text-center">
              <Link to={createPageUrl('PrivacyPolicy')} className="text-sm text-blue-600 hover:underline">
                Read our Privacy Policy
              </Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}