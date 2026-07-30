import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Loader2, Shield, BarChart2, Map, Users, FileText, ShieldAlert, FlaskConical, ScanSearch } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import AnalyticsDashboard from '../components/admin/AnalyticsDashboard';
import RoadmapSection from '../components/landing/RoadmapSection';
import UserManagement from '../components/admin/UserManagement';
import TestUserCleanup from '../components/admin/TestUserCleanup';

export default function AdminConsolePage() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('analytics');

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const currentUser = await base44.auth.me();
                setUser(currentUser);
            } catch (error) {
                // Not logged in or not an admin
            } finally {
                setLoading(false);
            }
        };
        fetchUser();
    }, []);

    if (loading) {
        return <div className="min-h-screen bg-[#e0e0e0] flex items-center justify-center"><Loader2 className="w-12 h-12 animate-spin text-blue-500" /></div>;
    }

    if (user?.role !== 'admin') {
        return (
            <div className="min-h-screen bg-[#e0e0e0] p-6 text-center">
                <div className="max-w-md mx-auto neumorphic-card p-8 rounded-2xl">
                    <Shield className="w-12 h-12 text-red-500 mx-auto mb-4" />
                    <h2 className="text-2xl font-bold text-gray-800 mb-4">Access Denied</h2>
                    <p className="text-gray-600 mb-6">You must be an administrator to view this page.</p>
                    <Link to={createPageUrl('Home')}><Button className="neumorphic-button bg-blue-500 text-white px-6 py-3 rounded-xl">Go to Home</Button></Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#e0e0e0] p-6">
            <div className="max-w-7xl mx-auto">
                <h1 className="text-4xl font-bold text-gray-800 mb-2">Admin Console</h1>
                <p className="text-gray-600 mb-8">App management, analytics, and user settings.</p>

                <div className="neumorphic-card p-2 rounded-2xl mb-8 inline-flex gap-2 flex-wrap">
                    <Button onClick={() => setActiveTab('analytics')} className={activeTab === 'analytics' ? 'neumorphic-button bg-blue-500 text-white' : 'neumorphic-button-secondary'}>
                        <BarChart2 className="w-4 h-4 mr-2"/>Analytics
                    </Button>
                    <Button onClick={() => setActiveTab('users')} className={activeTab === 'users' ? 'neumorphic-button bg-blue-500 text-white' : 'neumorphic-button-secondary'}>
                        <Users className="w-4 h-4 mr-2"/>User Management
                    </Button>
                    <Link to={createPageUrl('AdminQA')}>
                        <Button className="neumorphic-button-secondary">
                            <FileText className="w-4 h-4 mr-2"/>QA Dashboard
                        </Button>
                    </Link>
                    <Button onClick={() => setActiveTab('roadmap')} className={activeTab === 'roadmap' ? 'neumorphic-button bg-blue-500 text-white' : 'neumorphic-button-secondary'}>
                        <Map className="w-4 h-4 mr-2"/>Roadmap
                    </Button>
                    <Link to={createPageUrl('SecurityReview')}>
                        <Button className="neumorphic-button-secondary">
                            <ShieldAlert className="w-4 h-4 mr-2"/>Security Review
                        </Button>
                    </Link>
                    <Link to="/lint-scanner">
                        <Button className="neumorphic-button-secondary">
                            <ScanSearch className="w-4 h-4 mr-2"/>Lint Scanner
                        </Button>
                    </Link>
                    <Button onClick={() => setActiveTab('testcleanup')} className={activeTab === 'testcleanup' ? 'neumorphic-button bg-blue-500 text-white' : 'neumorphic-button-secondary'}>
                        <FlaskConical className="w-4 h-4 mr-2"/>Test Cleanup
                    </Button>
                </div>

                <div>
                    {activeTab === 'analytics' && <AnalyticsDashboard />}
                    {activeTab === 'users' && <UserManagement />}
                    {activeTab === 'roadmap' && <RoadmapSection />}
                    {activeTab === 'testcleanup' && <TestUserCleanup />}
                </div>
            </div>
        </div>
    );
}