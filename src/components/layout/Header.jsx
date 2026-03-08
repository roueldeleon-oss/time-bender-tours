import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getNavLinks } from '../navLinks';
import MobileNav from './MobileNav';
import { base44 } from '@/api/base44Client';
import { safeRedirectToLogin } from '../utils/SafeExternalUrl';
import { useLanguage } from '@/components/context/LanguageContext';
import { getTranslations } from '@/components/translations/translations';

export default function Header() {
  const [isNavOpen, setIsNavOpen] = useState(false);
  const [user, setUser] = useState(null);
  const { language } = useLanguage();
  const t = getTranslations(language);

  useEffect(() => {
    base44.auth.me()
      .then((userData) => setUser(userData))
      .catch(() => {});
  }, []);

  const navLinks = getNavLinks(user, t);

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#e0e0e0]/80 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6">
          <div className="neumorphic-card-inset flex items-center justify-between p-2 my-4 rounded-2xl">
            <Link to={createPageUrl('Home')} className="flex items-center gap-3">
              <img 
                src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/user_68aa3dfb2f82d754791c6b4b/c779be5f6_TimeBenderTours1.png"
                alt="Time Bender Tours Logo"
                className="w-10 h-10"
              />
              <span className="text-gray-700 font-bold text-lg">Time Bender Tours <span className="text-[#C5765E]">ATL</span></span>
            </Link>
            <div className="flex items-center gap-2">
              {!user ? (
                <button 
                  onClick={() => base44.auth.redirectToLogin(window.location.href)} 
                  style={{
                    background: '#22c55e',
                    color: 'white',
                    padding: '8px 16px',
                    borderRadius: '12px',
                    border: 'none',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: 'pointer'
                  }}
                >
                  {t.login || 'Login'}
                </button>
              ) : (
                <button 
                  onClick={() => {
                    base44.auth.logout(window.location.origin + createPageUrl('Home'));
                  }} 
                  style={{
                    background: '#ef4444',
                    color: 'white',
                    padding: '8px 16px',
                    borderRadius: '12px',
                    border: 'none',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: 'pointer'
                  }}
                >
                  {t.logout || 'Logout'}
                </button>
              )}
              <Button 
                onClick={() => setIsNavOpen(true)} 
                className="neumorphic-button-coral rounded-xl p-2"
                aria-label="Open navigation menu"
              >
                <Menu className="w-6 h-6" />
              </Button>
            </div>
          </div>
        </div>
      </header>
      <MobileNav 
        isOpen={isNavOpen} 
        onClose={() => setIsNavOpen(false)} 
        navLinks={navLinks}
        user={user}
      />
    </>
  );
}