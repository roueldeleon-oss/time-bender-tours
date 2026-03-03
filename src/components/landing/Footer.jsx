import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { User } from '@/entities/User';
import { getNavLinks } from '../navLinks';
import { useLanguage } from '@/components/context/LanguageContext';
import { getTranslations } from '@/components/translations/translations';

export default function Footer() {
  const [user, setUser] = useState(null);
  const { language } = useLanguage();
  const t = getTranslations(language);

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
  
  const navLinks = getNavLinks(user, t);

  const isLinkVisible = (link) => {
    if (link.public) return true;
    if (link.requiresAuth && user) return true;
    if (link.requiresQAAccess && user && (user.role === 'admin' || user.show_qa_runbook)) return true;
    if (link.requiresAdmin && user && user.role === 'admin') return true;
    return false;
  };

  const linkColors = {
    green: 'bg-green-50 hover:text-green-500',
    purple: 'bg-purple-50 hover:text-purple-500',
    blue: 'bg-blue-100 hover:text-blue-500',
  };

  return (
    <footer className="bg-[#e0e0e0] py-12 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="neumorphic-card-inset p-8 rounded-3xl flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-3">
            <img 
              src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/user_68aa3dfb2f82d754791c6b4b/c779be5f6_TimeBenderTours1.png"
              alt="Time Bender Tours Logo"
              className="w-10 h-10"
            />
            <span className="text-gray-600 font-semibold">Time Bender Tours &copy; 2025</span>
          </div>
          <nav className="flex items-center gap-4 text-gray-600 font-medium flex-wrap justify-center">
            {navLinks.filter(isLinkVisible).map((link) => (
              <Link
                key={link.href}
                to={link.href}
                className={`transition-colors flex items-center gap-2 neumorphic-button-secondary rounded-xl px-4 py-2 ${link.highlighted ? linkColors[link.color] : 'hover:text-blue-500'}`}
              >
                <link.icon className="w-4 h-4" />
                <span>{link.label}</span>
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}