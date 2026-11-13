import { ArrowRight, MapPin, Camera, Map } from 'lucide-react';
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
        <div className="mb-6">
          <AITourGuideSearch />
        </div>

        {/* Discovery Map CTA */}
        <div className="mb-12">
          <Link to="/map">
            <Button className="neumorphic-button bg-[#e0e0e0] text-gray-700 px-6 py-3 text-base font-semibold flex items-center gap-2 mx-auto">
              <Map className="w-5 h-5 text-blue-500" />
              View My Discovery Map
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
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


    </section>
  );
}