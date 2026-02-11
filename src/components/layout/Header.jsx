import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getNavLinks } from '../navLinks';
import MobileNav from './MobileNav';
import NotificationBell from '../notifications/NotificationBell';
import { base44 } from '@/api/base44Client';
import { safeRedirectToLogin } from '../utils/SafeExternalUrl';

export default function Header() {
  const [isNavOpen, setIsNavOpen] = useState(false);
  const [user, setUser] = useState(undefined);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const userData = await base44.auth.me();
        console.log('[Header] User authenticated:', userData);
        setUser(userData);
      } catch (error) {
        console.log('[Header] No user authenticated:', error);
        setUser(null);
      } finally {
        console.log('[Header] Auth check complete, loading false');
        setLoading(false);
      }
    };
    checkAuth();
  }, []);

  const navLinks = getNavLinks(user);
  const showLogin = !loading && !user;
  console.log('[Header] Render - loading:', loading, 'user:', user, 'showLogin:', showLogin);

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
              {user && <NotificationBell userEmail={user.email} />}
              <Button 
                onClick={() => safeRedirectToLogin(base44.auth, window.location.href)} 
                className="neumorphic-button-green text-sm px-4 py-2 rounded-xl"
                style={{ display: showLogin ? 'inline-flex' : 'none' }}
              >
                Login
              </Button>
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