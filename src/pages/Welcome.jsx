import { useEffect, useState } from 'react';
import { EarlyAccessLead } from '@/entities/EarlyAccessLead';
import { User } from '@/entities/User';
import { CheckCircle, Loader2, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from '@/components/ui/button';

export default function WelcomePage() {
  const [status, setStatus] = useState('loading');
  const [user, setUser] = useState(null);

  useEffect(() => {
    const processSignup = async () => {
      try {
        const currentUser = await User.me();
        setUser(currentUser);

        const signupIntentRaw = localStorage.getItem('signupIntent');
        if (!signupIntentRaw) {
          setStatus('no_intent');
          return;
        }

        const signupIntent = JSON.parse(signupIntentRaw);
        
        // The email from the intent might differ from the logged-in user's email.
        // We prioritize the logged-in user's identity.
        await EarlyAccessLead.create({
          email: currentUser.email, // Use the authenticated user's email
          signup_type: signupIntent.signupType
        });

        localStorage.removeItem('signupIntent');
        setStatus('success');
      } catch (error) {
        console.error("Error processing signup intent:", error);
        setStatus('error');
      }
    };

    processSignup();
  }, []);

  const renderContent = () => {
    switch (status) {
      case 'loading':
        return (
          <>
            <Loader2 className="w-16 h-16 text-blue-500 animate-spin" />
            <h2 className="text-3xl font-bold mt-6">Finalizing your sign-up...</h2>
            <p className="text-gray-600 mt-2">Please wait a moment.</p>
          </>
        );
      case 'success':
        return (
          <>
            <CheckCircle className="w-16 h-16 text-green-500" />
            <h2 className="text-3xl font-bold mt-6">Welcome, {user?.full_name || 'Explorer'}!</h2>
            <p className="text-gray-600 mt-2">You're on the list. Thank you for joining Time Bender Tours.</p>
          </>
        );
      case 'no_intent':
         return (
          <>
            <CheckCircle className="w-16 h-16 text-green-500" />
            <h2 className="text-3xl font-bold mt-6">Welcome, {user?.full_name || 'Explorer'}!</h2>
            <p className="text-gray-600 mt-2">You are now logged in.</p>
          </>
        );
      case 'error':
        return (
          <>
            <AlertCircle className="w-16 h-16 text-red-500" />
            <h2 className="text-3xl font-bold mt-6">Something went wrong</h2>
            <p className="text-gray-600 mt-2">We couldn't process your early access request. Please try again later.</p>
          </>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#e0e0e0] p-6">
      <div className="neumorphic-card p-12 rounded-3xl text-center max-w-lg mx-auto">
        {renderContent()}
        <Link to={createPageUrl('Home')} className="mt-8 inline-block">
            <Button className="neumorphic-button-secondary bg-[#e0e0e0] text-gray-700 px-8 py-4 rounded-2xl text-lg font-semibold hover:text-gray-800 transition-all duration-300">
                Go to Homepage
            </Button>
        </Link>
      </div>
    </div>
  );
}