import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { ArrowRight, Mail, Loader2 } from 'lucide-react';

export default function SignUpModal({ open, onOpenChange, signupType, title, description, onSubmit }) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
      setError('Please enter a valid email address.');
      setStatus('error');
      return;
    }
    setStatus('loading');
    setError('');
    
    // Pass the data to the parent handler (waits for redirect delay)
    setStatus('success');
    await onSubmit(email, signupType);
  };

  const handleModalChange = (isOpen) => {
    if (!isOpen) {
      setTimeout(() => {
        setEmail('');
        setStatus('idle');
        setError('');
      }, 300);
    }
    onOpenChange(isOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleModalChange}>
      <DialogContent className="neumorphic-card-dialog p-8 rounded-3xl border-none">
        <DialogHeader className="text-center mb-6">
          <div className="neumorphic-icon-container w-16 h-16 rounded-full mx-auto mb-6 flex items-center justify-center">
            <Mail className="w-8 h-8 text-blue-500" />
          </div>
          <DialogTitle className="text-3xl font-bold text-gray-800">{title}</DialogTitle>
          <p className="text-gray-600 mt-2">{description}</p>
        </DialogHeader>

        {status === 'success' ? (
          <div className="text-center py-4">
            <div className="text-5xl mb-4">🎉</div>
            <p className="text-lg font-semibold text-gray-800 mb-1">You're in!</p>
            <p className="text-gray-500 text-sm">Redirecting you to sign in...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="relative mb-4">
              <Input
                type="email"
                placeholder="Enter your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="neumorphic-input h-14 pl-4 pr-12 text-lg rounded-2xl"
                aria-label="Email Address"
              />
            </div>

            {status === 'error' && <p className="text-red-500 text-sm mb-4 text-center">{error}</p>}
            
            <Button 
              type="submit" 
              className="w-full neumorphic-button bg-blue-500 text-white h-14 rounded-2xl text-lg font-semibold flex items-center justify-center gap-3"
              disabled={status === 'loading'}
            >
              {status === 'loading' ? (
                <Loader2 className="animate-spin w-6 h-6" />
              ) : (
                <>
                  Sign Up & Continue
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </Button>
            <p className="text-xs text-center text-gray-500 mt-3">You will be asked to sign in with Google.</p>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}