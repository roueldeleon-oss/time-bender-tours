import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import HeroSection from '../components/landing/HeroSection';
import WhatItIsSection from '../components/landing/WhatItIsSection';
import SignUpModal from '../components/landing/SignUpModal';
import { safeRedirectToLogin } from '../components/utils/SafeExternalUrl';

export default function Home() {
  const [modalOpen, setModalOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  
  useEffect(() => {
    // Check auth and redirect if not logged in
    base44.auth.me()
      .then(() => {
        console.log('[Home] User authenticated');
        setIsAuthenticated(true);
        setCheckingAuth(false);
      })
      .catch(() => {
        console.log('[Home] No user, redirecting to login');
        base44.auth.redirectToLogin(window.location.href);
      });
  }, []);

  const [modalConfig, setModalConfig] = useState({
    signupType: 'early_access',
    title: 'Get Early Access',
    description: "Be the first to know when we launch in new cities."
  });

  // Show loading while checking auth
  if (checkingAuth || !isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#e0e0e0] flex items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </div>
    );
  }

  const handleOpenModal = (type) => {
    if (type === 'atlanta_pilot') {
      setModalConfig({
        signupType: 'atlanta_pilot',
        title: 'Join the Atlanta Pilot',
        description: "Sign up to be a founding explorer and help shape the future of Time Bender Tours."
      });
    } else {
      setModalConfig({
        signupType: 'early_access',
        title: 'Get Early Access',
        description: "Be the first to know when we launch in new cities."
      });
    }
    setModalOpen(true);
  };

  const handleSignUp = async (email, signupType) => {
    // Store signup intent in localStorage
    localStorage.setItem('signupIntent', JSON.stringify({ email, signupType, intendedPage: 'welcome' }));

    // Redirect to login — uses system browser on native to avoid WebView trap
    safeRedirectToLogin(base44.auth);
  };

  return (
    <>
      <HeroSection onCTAClick={handleOpenModal} />
      <WhatItIsSection />
      <SignUpModal 
        open={modalOpen} 
        onOpenChange={setModalOpen}
        signupType={modalConfig.signupType}
        title={modalConfig.title}
        description={modalConfig.description}
        onSubmit={handleSignUp}
      />
    </>
  );
}