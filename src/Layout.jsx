import { useState, useEffect } from 'react';
import Footer from './components/landing/Footer';
import Header from './components/layout/Header';
import AIAssistantWidget from './components/ai/AIAssistantWidget';
import OfflineDetector from './components/utils/OfflineDetector';
import AndroidBackHandler from './components/utils/AndroidBackHandler';
import AppResumeHandler from './components/utils/AppResumeHandler';
import { base44 } from '@/api/base44Client';
import { LanguageProvider } from './components/context/LanguageContext';

export default function Layout({ children, currentPageName }) {
  const [user, setUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    base44.auth.me()
      .then((userData) => {
        console.log('[Layout] User found:', userData);
        setUser(userData);
        setAuthChecked(true);
      })
      .catch((error) => {
        console.log('[Layout] No user, redirecting to login');
        setUser(null);
        setAuthChecked(true);
        
        // Allow these pages without login
        const publicPages = ['PrivacyPolicy', 'About'];
        if (!publicPages.includes(currentPageName)) {
          // Redirect to login
          const currentUrl = window.location.href;
          setTimeout(() => {
            base44.auth.redirectToLogin(currentUrl);
          }, 100);
        }
      });
  }, [currentPageName]);

  // Show nothing while checking auth (prevents flash of content)
  if (!authChecked) {
    return (
      <div className="min-h-screen bg-[#e0e0e0] flex items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </div>
    );
  }

  return (
    <LanguageProvider>
      <div className="min-h-screen bg-[#e0e0e0] neumorphic-page">
        <AndroidBackHandler />
        <AppResumeHandler onAuthChange={setUser} />
        <OfflineDetector />
      <style>{`
        .neumorphic-page {
          background-color: #e0e0e0;
        }

        /* Safe area support for notch/home indicator */
        body {
          padding-top: env(safe-area-inset-top);
          padding-bottom: env(safe-area-inset-bottom);
          padding-left: env(safe-area-inset-left);
          padding-right: env(safe-area-inset-right);
        }

        /* Keyboard handling for mobile */
        input:focus, textarea:focus {
          scroll-margin-bottom: 120px;
        }

        .neumorphic-card {
          border-radius: 24px;
          background: #e0e0e0;
          box-shadow: 9px 9px 18px #bebebe, -9px -9px 18px #ffffff;
        }
        
        .neumorphic-card-inset {
          border-radius: 24px;
          background: #e0e0e0;
          box-shadow: inset 7px 7px 14px #bebebe, inset -7px -7px 14px #ffffff;
        }
        
        .neumorphic-card-dialog {
          border-radius: 24px;
          background: #e0e0e0;
          box-shadow: 12px 12px 24px rgba(174, 174, 192, 0.4), -12px -12px 24px #ffffff;
        }

        .neumorphic-feature-card {
          border-radius: 20px;
          background: #e0e0e0;
          box-shadow: 8px 8px 16px #bebebe, -8px -8px 16px #ffffff;
        }

        .neumorphic-button {
          border-radius: 16px;
          background: #e0e0e0;
          box-shadow: 6px 6px 12px #bebebe, -6px -6px 12px #ffffff;
          transition: all 0.2s ease-in-out;
        }
        .neumorphic-button:hover {
          box-shadow: 4px 4px 8px #bebebe, -4px -4px 8px #ffffff;
        }
        .neumorphic-button:active {
          box-shadow: inset 4px 4px 8px #bebebe, inset -4px -4px 8px #ffffff;
        }
        
        .neumorphic-button-secondary {
          border-radius: 12px;
          background: #e0e0e0;
          box-shadow: inset 4px 4px 8px #bebebe, inset -4px -4px 8px #ffffff;
          transition: all 0.2s ease-in-out;
        }
        .neumorphic-button-secondary:hover {
          box-shadow: inset 2px 2px 4px #bebebe, inset -2px -2px 4px #ffffff;
        }

        .neumorphic-input {
          border-radius: 12px;
          background: #e0e0e0 !important;
          border: none !important;
          box-shadow: inset 4px 4px 8px #bebebe, inset -4px -4px 8px #ffffff !important;
        }

        .neumorphic-icon-container {
          background: #e0e0e0;
          box-shadow: 6px 6px 12px #bebebe, -6px -6px 12px #ffffff;
        }

        .neumorphic-badge {
          border-radius: 9999px;
          background: #e0e0e0;
          box-shadow: 3px 3px 6px #bebebe, -3px -3px 6px #ffffff;
        }
        
        .neumorphic-step-number {
           box-shadow: 4px 4px 8px #bebebe, -4px -4px 8px #ffffff;
        }

        * {
          scroll-behavior: smooth;
        }
        
        h1, h2, h3, h4, h5, h6 {
          text-shadow: 1px 1px 2px rgba(255, 255, 255, 0.5);
        }

        .neumorphic-button-coral {
          background: #C5765E !important;
          color: white !important;
          border: none;
          border-radius: 12px;
          box-shadow: 4px 4px 8px #a95f48, -4px -4px 8px #e18d74;
          transition: all 0.2s ease-in-out;
        }
        .neumorphic-button-coral:hover {
          box-shadow: inset 2px 2px 5px #a95f48, inset -2px -2px 5px #e18d74;
        }
        
        .neumorphic-button-green {
          background: #22c55e !important; color: white !important; border-radius: 22px;
          box-shadow: 6px 6px 12px #1eab53, -6px -6px 12px #26df69;
        }
        .neumorphic-button-green:hover { box-shadow: 4px 4px 8px #1eab53, -4px -4px 8px #26df69; }
        .neumorphic-button-green:active { box-shadow: inset 4px 4px 8px #1eab53, inset -4px -4px 8px #26df69; }

        .neumorphic-button-teal {
          background: #14b8a6 !important; color: white !important; border-radius: 22px;
          box-shadow: 6px 6px 12px #11a092, -6px -6px 12px #17d0ba;
        }
        .neumorphic-button-teal:hover { box-shadow: 4px 4px 8px #11a092, -4px -4px 8px #17d0ba; }
        .neumorphic-button-teal:active { box-shadow: inset 4px 4px 8px #11a092, inset -4px -4px 8px #17d0ba; }

        .neumorphic-button-blue {
          background: #3b82f6 !important; color: white !important; border-radius: 22px;
          box-shadow: 6px 6px 12px #3471d8, -6px -6px 12px #4293ff;
        }
        .neumorphic-button-blue:hover { box-shadow: 4px 4px 8px #3471d8, -4px -4px 8px #4293ff; }
        .neumorphic-button-blue:active { box-shadow: inset 4px 4px 8px #3471d8, inset -4px -4px 8px #4293ff; }

        .neumorphic-button-purple {
          background: #8b5cf6 !important; color: white !important; border-radius: 22px;
          box-shadow: 6px 6px 12px #7b4fe8, -6px -6px 12px #9c69ff;
        }
        .neumorphic-button-purple:hover { box-shadow: 4px 4px 8px #7b4fe8, -4px -4px 8px #9c69ff; }
        .neumorphic-button-purple:active { box-shadow: inset 4px 4px 8px #7b4fe8, inset -4px -4px 8px #9c69ff; }
      `}</style>
        <Header />
        <main>{children}</main>
        <Footer />
        <AIAssistantWidget user={user} />
      </div>
    </LanguageProvider>
  );
}