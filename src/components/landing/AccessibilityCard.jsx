import { Accessibility, Route, Contrast, Volume2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/components/context/LanguageContext';
import { getTranslations } from '@/components/translations/translations';

export default function AccessibilityCard() {
  const { language } = useLanguage();
  const t = getTranslations(language);
  
  const features = [
    { icon: Contrast, text: t.highContrast },
    { icon: Volume2, text: t.screenReaders },
    { icon: Route, text: t.stepFreeRoutes },
  ];

  return (
    <div className="neumorphic-card p-6 md:p-8 rounded-3xl">
      <div className="flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="neumorphic-icon-container w-16 h-16 rounded-full flex items-center justify-center flex-shrink-0">
            <Accessibility className="w-8 h-8 text-blue-500" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-800">{t.designedForEveryone}</h3>
            <p className="text-gray-600">{t.builtWithInclusivity}</p>
          </div>
        </div>

        <div className="flex items-center gap-4 flex-wrap justify-center">
          {features.map((feature, index) => (
            <div key={index} className="flex items-center gap-2 neumorphic-badge px-4 py-2 rounded-full">
              <feature.icon className="w-5 h-5 text-gray-600" />
              <span className="font-medium text-gray-700">{feature.text}</span>
            </div>
          ))}
        </div>
        
        <Link to={createPageUrl('Accessibility')}>
          <Button className="neumorphic-button-secondary bg-[#e0e0e0] text-gray-700 px-6 py-3 rounded-xl font-semibold hover:text-gray-800">
            {t.learnMore}
          </Button>
        </Link>
      </div>
    </div>
  );
}