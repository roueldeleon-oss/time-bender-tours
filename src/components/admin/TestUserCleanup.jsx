import { useState } from 'react';
import { adminDeleteUser } from '@/functions/adminDeleteUser';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Trash2, Loader2, CheckCircle, AlertCircle } from 'lucide-react';

export default function TestUserCleanup() {
    const [email, setEmail] = useState('rouel@blendd.me');
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);

    const handleDelete = async () => {
        if (!email.trim()) return;
        setLoading(true);
        setResult(null);
        try {
            const res = await adminDeleteUser({ email: email.trim() });
            setResult({ success: true, message: res.data?.message || 'User deleted successfully.' });
        } catch (err) {
            setResult({ success: false, message: err?.response?.data?.error || err.message || 'Failed to delete user.' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="neumorphic-card p-6 rounded-2xl max-w-lg">
            <h2 className="text-xl font-bold text-gray-800 mb-1">Test User Cleanup</h2>
            <p className="text-gray-500 text-sm mb-6">
                Permanently deletes a user record by email so the address can be re-registered. Use for Apple/Google review account testing.
            </p>

            <div className="flex gap-3 mb-4">
                <Input
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="user@example.com"
                    className="neumorphic-input flex-1"
                />
                <Button
                    onClick={handleDelete}
                    disabled={loading || !email.trim()}
                    className="neumorphic-button-coral px-4"
                >
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                    {loading ? 'Deleting…' : 'Delete'}
                </Button>
            </div>

            {result && (
                <div className={`flex items-center gap-2 text-sm rounded-xl px-4 py-3 ${result.success ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                    {result.success
                        ? <CheckCircle className="w-4 h-4 shrink-0" />
                        : <AlertCircle className="w-4 h-4 shrink-0" />}
                    {result.message}
                </div>
            )}
        </div>
    );
}