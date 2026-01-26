import { Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/components/context/LanguageContext';

export default function LanguageToggle({ variant = 'default' }) {
  const { language, toggleLanguage } = useLanguage();

  if (variant === 'prominent') {
    return (
      <div className="neumorphic-card p-4 rounded-2xl inline-flex items-center gap-4">
        <Globe className="w-5 h-5 text-gray-600" />
        <div className="flex items-center gap-2">
          <button
            onClick={() => language !== 'en' && toggleLanguage()}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
              language === 'en'
                ? 'neumorphic-button-coral text-white'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            English
          </button>
          <span className="text-gray-400">|</span>
          <button
            onClick={() => language !== 'es' && toggleLanguage()}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
              language === 'es'
                ? 'neumorphic-button-coral text-white'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            Español
          </button>
        </div>
      </div>
    );
  }

  return (
    <Button
      onClick={toggleLanguage}
      variant="ghost"
      className="neumorphic-button px-4 py-2 text-sm font-medium"
    >
      <Globe className="w-4 h-4 mr-2" />
      {language === 'en' ? 'ES' : 'EN'}
    </Button>
  );
}