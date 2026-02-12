import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import HeroSection from '../components/landing/HeroSection';
import WhatItIsSection from '../components/landing/WhatItIsSection';
import SignUpModal from '../components/landing/SignUpModal';
import { safeRedirectToLogin } from '../components/utils/SafeExternalUrl';

export default function Home() {
  const [modalOpen, setModalOpen] = useState(false);
  
  useEffect(() => {
    // Check auth and redirect if not logged in
    base44.auth.me().catch(() => {
      console.log('[Home] No user, redirecting to login');
      window.location.href = base44.auth.redirectToLogin(window.location.href);
    });
  }, []);
  const [modalConfig, setModalConfig] = useState({
    signupType: 'early_access',
    title: 'Get Early Access',
    description: "Be the first to know when we launch in new cities."
  });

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