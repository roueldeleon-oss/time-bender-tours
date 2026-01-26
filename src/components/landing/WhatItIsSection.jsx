import { Camera, Map, Users } from 'lucide-react';
import { useLanguage } from '@/components/context/LanguageContext';
import { getTranslations } from '@/components/translations/translations';

export default function WhatItIsSection() {
  const { language } = useLanguage();
  const t = getTranslations(language);
  return (
    <section className="py-20 bg-[#e0e0e0] px-6">
      <div className="max-w-6xl mx-auto">
        <div className="neumorphic-card p-12 rounded-3xl">
          <h2 className="text-4xl md:text-5xl font-bold text-center text-gray-800 mb-8">
            {t.whatItIs}
          </h2>
          
          <div className="max-w-4xl mx-auto text-center mb-12">
            <p className="text-xl text-gray-600 leading-relaxed">
              {t.whatItIsDescription}
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="neumorphic-feature-card p-8 rounded-2xl text-center">
              <div className="neumorphic-icon-container w-16 h-16 rounded-full mx-auto mb-6 flex items-center justify-center">
                <Camera className="w-8 h-8 text-blue-500" />
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-3">{t.arCamera}</h3>
              <p className="text-gray-600">{t.arCameraDesc}</p>
            </div>

            <div className="neumorphic-feature-card p-8 rounded-2xl text-center">
              <div className="neumorphic-icon-container w-16 h-16 rounded-full mx-auto mb-6 flex items-center justify-center">
                <Map className="w-8 h-8 text-green-500" />
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-3">{t.customTours}</h3>
              <p className="text-gray-600">{t.customToursDesc}</p>
            </div>

            <div className="neumorphic-feature-card p-8 rounded-2xl text-center">
              <div className="neumorphic-icon-container w-16 h-16 rounded-full mx-auto mb-6 flex items-center justify-center">
                <Users className="w-8 h-8 text-purple-500" />
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-3">{t.community}</h3>
              <p className="text-gray-600">{t.communityDesc}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}