import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';
import { createPageUrl } from '@/utils';
import { safeRedirectToLogin } from '../utils/SafeExternalUrl';
import { useLanguage } from '@/components/context/LanguageContext';
import { getTranslations } from '@/components/translations/translations';

export default function MobileNav({ isOpen, onClose, navLinks, user }) {
  const { language } = useLanguage();
  const t = getTranslations(language);

  const isLinkVisible = (link) => {
    if (link.public) return true;
    if (link.requiresAuth && user) return true;
    if (link.requiresQAAccess && user && (user.role === 'admin' || user.show_qa_runbook)) return true;
    if (link.requiresAdmin && user && user.role === 'admin') return true;
    return false;
  };

  return (
    <>
      {/* Overlay */}
      <div 
        className={`fixed inset-0 bg-black/50 z-[9998] transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />
      
      {/* Drawer */}
      <div 
        className={`fixed top-0 right-0 h-full w-full max-w-sm bg-[#e0e0e0] z-[9999] transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
      >
        <div className="neumorphic-card h-full p-6 flex flex-col" style={{ paddingBottom: 'calc(1.5rem + env(safe-area-inset-bottom))' }}>
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-bold text-gray-800">{t.menu || 'Menu'}</h2>
            <Button 
              onClick={onClose} 
              className="neumorphic-button-coral rounded-xl p-2"
              aria-label="Close navigation menu"
            >
              <X className="w-6 h-6" />
            </Button>
          </div>
          
          <nav className="flex-grow overflow-y-auto">
            <ul className="space-y-2">
              {!user && (
                <li>
                  <button
                    onClick={() => safeRedirectToLogin(base44.auth, window.location.href)}
                    className="flex items-center gap-4 p-4 rounded-xl text-white bg-green-500 font-medium hover:bg-green-600 transition-all duration-200 w-full text-left"
                  >
                    <span className="text-lg">🔐</span>
                    <span>{t.loginSignUp || 'Login / Sign Up'}</span>
                  </button>
                </li>
              )}
              {navLinks.filter(isLinkVisible).map(link => (
                <li key={link.href}>
                  {link.action === 'logout' ? (
                    <button
                      onClick={async () => {
                        await base44.auth.logout();
                      }}
                      className="flex items-center gap-4 p-4 rounded-xl text-gray-700 font-medium hover:bg-gray-200/50 hover:shadow-inner transition-all duration-200 w-full text-left"
                    >
                      <link.icon className="w-5 h-5" />
                      <span>{link.label}</span>
                    </button>
                  ) : (
                    <Link 
                      to={link.href} 
                      onClick={onClose}
                      className="flex items-center gap-4 p-4 rounded-xl text-gray-700 font-medium hover:bg-gray-200/50 hover:shadow-inner transition-all duration-200"
                    >
                      <link.icon className="w-5 h-5" />
                      <span>{link.label}</span>
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </>
  );
}