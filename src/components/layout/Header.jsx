import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Menu, Languages } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { User } from '@/entities/User';
import { getNavLinks } from '../navLinks';
import MobileNav from './MobileNav';
import NotificationBell from '../notifications/NotificationBell';
import { useLanguage } from '../context/LanguageContext';

export default function Header() {
  const [isNavOpen, setIsNavOpen] = useState(false);
  const [user, setUser] = useState(null);
  const { language, toggleLanguage } = useLanguage();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const currentUser = await User.me();
        setUser(currentUser);
      } catch (e) {
        // user not logged in
      }
    };
    fetchUser();
  }, []);

  const navLinks = getNavLinks(user);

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
              <Button
                onClick={toggleLanguage}
                className="neumorphic-button text-gray-700 rounded-xl p-2"
                aria-label="Toggle language"
                title={language === 'en' ? 'Cambiar a Español' : 'Switch to English'}
              >
                <Languages className="w-5 h-5" />
                <span className="ml-1 text-xs font-semibold">{language === 'en' ? 'ES' : 'EN'}</span>
              </Button>
              {user && <NotificationBell userEmail={user.email} />}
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