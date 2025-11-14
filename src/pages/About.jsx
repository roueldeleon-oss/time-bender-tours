import { useState } from 'react';
import WhyDifferentSection from '../components/landing/WhyDifferentSection';
import HowItWorksSection from '../components/landing/HowItWorksSection';
import FeaturesSection from '../components/landing/FeaturesSection';
import PilotSection from '../components/landing/PilotSection';
import SignUpModal from '../components/landing/SignUpModal';
import { User } from '@/entities/User';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function AboutPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [modalConfig, setModalConfig] = useState({
    signupType: 'atlanta_pilot',
    title: 'Join the Atlanta Pilot',
    description: "Sign up to be a founding explorer and help shape the future of Time Bender Tours."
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
    localStorage.setItem('signupIntent', JSON.stringify({ email, signupType, intendedPage: 'welcome' }));
    await User.login();
  };

  return (
    <>
      <div className="bg-[#e0e0e0] py-12 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-4 mb-8">
            <Link to={createPageUrl('Home')}>
              <Button className="neumorphic-button-secondary bg-[#e0e0e0] text-gray-700 rounded-xl px-4 py-2">
                <ArrowLeft className="w-4 h-4" />
              </Button>
            </Link>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-800">
              About The App
            </h1>
          </div>
        </div>
        
        <WhyDifferentSection />
        <HowItWorksSection />
        <FeaturesSection />
        <PilotSection onCTAClick={handleOpenModal} />
      </div>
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