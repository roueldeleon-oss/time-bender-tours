import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { AlertTriangle, Loader2, X, Trash2 } from 'lucide-react';
import { deleteAccount } from '@/functions/deleteAccount';
import { base44 } from '@/api/base44Client';

const CONFIRM_WORD = 'DELETE';

export default function DeleteAccountModal({ onClose, onSuccess }) {
  const [step, setStep] = useState('warning'); // 'warning' | 'confirm' | 'success'
  const [confirmText, setConfirmText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const canSubmit = confirmText === CONFIRM_WORD && !loading;

  const handleDelete = async () => {
    if (!canSubmit) return;
    setLoading(true);
    setError('');
    try {
      await deleteAccount({});
      await base44.auth.logout();
      setStep('success');
      await new Promise(resolve => setTimeout(resolve, 3000));
      onSuccess();
    } catch (e) {
      console.error('Account deletion failed:', e);
      setError('Something went wrong. Your account was not deleted. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="neumorphic-card-dialog bg-[#e0e0e0] rounded-2xl w-full max-w-md p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
          disabled={loading}
        >
          <X className="w-5 h-5" />
        </button>

        {step === 'warning' && (
          <>
            <div className="flex flex-col items-center text-center mb-6">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
                <AlertTriangle className="w-8 h-8 text-red-500" />
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Delete Account</h2>
              <p className="text-gray-600 text-sm leading-relaxed">
                This will <strong>permanently delete</strong> your Time Bender Tours account and all associated data including your tours, discoveries, achievements, and purchases.
              </p>
            </div>

            <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6 space-y-2">
              <p className="text-sm font-semibold text-red-700">What will be deleted:</p>
              <ul className="text-sm text-red-600 space-y-1 list-disc list-inside">
                <li>Your account and profile</li>
                <li>All saved tours and discoveries</li>
                <li>Achievements and progress</li>
                <li>Purchase history and entitlements</li>
              </ul>
              <p className="text-xs text-red-500 font-semibold mt-2">This action cannot be undone.</p>
            </div>

            <div className="flex gap-3">
              <Button
                onClick={onClose}
                className="flex-1 neumorphic-button bg-[#e0e0e0] text-gray-700 font-semibold py-3 rounded-xl"
              >
                Cancel
              </Button>
              <Button
                onClick={() => setStep('confirm')}
                className="flex-1 bg-red-500 hover:bg-red-600 text-white font-semibold py-3 rounded-xl"
              >
                Continue
              </Button>
            </div>
          </>
        )}

        {step === 'success' && (
          <div className="flex flex-col items-center text-center py-6">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
              <span className="text-3xl">✓</span>
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Account Deleted</h2>
            <p className="text-gray-500 text-sm">Your account and all associated data have been permanently removed.</p>
            <p className="text-gray-400 text-xs mt-3">Redirecting you home...</p>
          </div>
        )}

        {step === 'confirm' && (
          <>
            <div className="flex flex-col items-center text-center mb-6">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
                <Trash2 className="w-8 h-8 text-red-500" />
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Are you sure?</h2>
              <p className="text-gray-600 text-sm">
                Type <strong className="text-red-600 font-mono">{CONFIRM_WORD}</strong> below to confirm permanent deletion.
              </p>
            </div>

            <input
              type="text"
              value={confirmText}
              onChange={e => setConfirmText(e.target.value.toUpperCase())}
              placeholder="Type DELETE to confirm"
              className="neumorphic-input w-full px-4 py-3 rounded-xl text-center text-gray-800 font-mono font-bold text-lg mb-4 focus:outline-none"
              disabled={loading}
              autoFocus
            />

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-3 mb-4">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            <div className="flex gap-3">
              <Button
                onClick={() => { setStep('warning'); setConfirmText(''); setError(''); }}
                className="flex-1 neumorphic-button bg-[#e0e0e0] text-gray-700 font-semibold py-3 rounded-xl"
                disabled={loading}
              >
                Back
              </Button>
              <Button
                onClick={handleDelete}
                disabled={!canSubmit}
                className="flex-1 bg-red-500 hover:bg-red-600 disabled:opacity-40 text-white font-semibold py-3 rounded-xl flex items-center justify-center gap-2"
              >
                {loading ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Deleting...</>
                ) : (
                  <><Trash2 className="w-4 h-4" /> Delete Account</>
                )}
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}