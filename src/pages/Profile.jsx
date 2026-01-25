import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Loader2, ArrowLeft, UserCircle, LogOut, Eye, Settings } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function ProfilePage() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const currentUser = await base44.auth.me();
                setUser(currentUser);
            } catch (error) {
                console.error("User not logged in", error);
            } finally {
                setLoading(false);
            }
        };
        fetchUser();
    }, []);

    const handleToggleQA = async (checked) => {
        setUser({ ...user, show_qa_runbook: checked }); // Optimistic update
        try {
            await base44.auth.updateMe({ show_qa_runbook: checked });
        } catch (error) {
            console.error("Failed to update user preferences", error);
            setUser({ ...user, show_qa_runbook: !checked }); // Revert
        }
    };

    const handleLogout = async () => {
        await base44.auth.logout();
        window.location.href = createPageUrl('Home');
    }

    if (loading) {
        return <div className="min-h-screen bg-[#e0e0e0] flex items-center justify-center"><Loader2 className="w-12 h-12 animate-spin text-blue-500" /></div>;
    }

    if (!user) {
        // Redirect or show login message
        return <div className="min-h-screen bg-[#e0e0e0] p-6 text-center">...</div>;
    }

    return (
        <div className="min-h-screen bg-[#e0e0e0] p-6">
            <div className="max-w-md mx-auto">
                <div className="flex items-center gap-4 mb-8">
                    <Link to={createPageUrl('Home')}><Button className="neumorphic-button-secondary"><ArrowLeft className="w-4 h-4" /></Button></Link>
                    <h1 className="text-3xl font-bold text-gray-800">My Profile</h1>
                </div>

                <div className="neumorphic-card p-8 rounded-2xl text-center mb-8">
                    <UserCircle className="w-20 h-20 text-gray-500 mx-auto mb-4"/>
                    <h2 className="text-2xl font-bold text-gray-800">{user.full_name}</h2>
                    <p className="text-gray-600">{user.email}</p>
                </div>

                <div className="neumorphic-card p-8 rounded-2xl space-y-6">
                    <h3 className="text-xl font-bold text-gray-800">Settings</h3>
                    <div className="flex items-center justify-between neumorphic-feature-card p-4 rounded-xl">
                        <div>
                            <label htmlFor="qa-toggle" className="font-medium text-gray-800">Enable QA Tools</label>
                            <p className="text-sm text-gray-600">Show the QA Runbook in the footer.</p>
                        </div>
                        <Switch id="qa-toggle" checked={user.show_qa_runbook} onCheckedChange={handleToggleQA} />
                    </div>
                </div>

                <div className="neumorphic-card p-8 rounded-2xl mt-6">
                    <h3 className="text-xl font-bold text-gray-800 mb-4">Quick Access</h3>
                    <Link to={createPageUrl('AccessibilitySettings')}>
                        <Button className="w-full neumorphic-button py-4 mb-3">
                            <Eye className="w-5 h-5 mr-2" />
                            Accessibility Settings
                        </Button>
                    </Link>

                    {(user.role === 'admin' || user.role === 'tester') && (
                      <Link to={createPageUrl('QARunbooks')}>
                        <Button className="w-full neumorphic-button py-4 mb-3">
                          <Settings className="w-5 h-5 mr-2" />
                          QA Runbooks
                        </Button>
                      </Link>
                    )}

                    {user.role === 'admin' && (
                      <Link to={createPageUrl('AdminQA')}>
                        <Button className="w-full neumorphic-button py-4 mb-3">
                          <Settings className="w-5 h-5 mr-2" />
                          Admin QA Dashboard
                        </Button>
                      </Link>
                    )}
                </div>

                <div className="text-center mt-8">
                    <Button onClick={handleLogout} className="neumorphic-button-secondary text-red-500">
                        <LogOut className="w-4 h-4 mr-2"/>Logout
                    </Button>
                </div>
            </div>
        </div>
    );
}