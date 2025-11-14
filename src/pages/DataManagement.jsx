import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Download, Trash2, Shield, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { User } from '@/entities/User';
import { AuditEvent } from '@/entities/AuditEvent';

export default function DataManagementPage() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exportLoading, setExportLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const currentUser = await User.me();
        setUser(currentUser);
        AuditEvent.create({
          event_name: 'data_management_page_view',
          user_email: currentUser.email,
          properties: { page: 'DataManagement' }
        });
      } catch (error) {
        console.log("User not logged in");
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, []);

  const handleExportData = async () => {
    setExportLoading(true);
    try {
      // Create audit event
      AuditEvent.create({
        event_name: 'data_export_requested',
        user_email: user.email,
        properties: { export_type: 'full_account' }
      });

      // Simulate export process
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      alert('Your data export has been requested. You will receive an email with download instructions within 24 hours.');
    } catch (error) {
      alert('Export failed. Please try again.');
    } finally {
      setExportLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    const confirmation = prompt(
      'This action cannot be undone. All your tours, photos, and account data will be permanently deleted.\n\nType "DELETE MY ACCOUNT" to confirm:'
    );

    if (confirmation !== 'DELETE MY ACCOUNT') {
      return;
    }

    setDeleteLoading(true);
    try {
      AuditEvent.create({
        event_name: 'account_deletion_requested',
        user_email: user.email,
        properties: { deletion_reason: 'user_requested' }
      });

      // Simulate deletion process
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      alert('Account deletion has been initiated. Your data will be completely removed within 30 days. You will receive a confirmation email.');
      
      // Logout user
      await User.logout();
      window.location.href = createPageUrl('Home');
      
    } catch (error) {
      alert('Deletion request failed. Please contact support.');
    } finally {
      setDeleteLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#e0e0e0] flex items-center justify-center">
        <div className="animate-spin w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#e0e0e0] p-6 flex items-center justify-center">
        <div className="neumorphic-card p-8 rounded-2xl text-center max-w-md">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Login Required</h2>
          <p className="text-gray-600 mb-6">Please log in to manage your data.</p>
          <Link to={createPageUrl('Home')}>
            <Button className="neumorphic-button bg-blue-500 text-white px-6 py-3 rounded-xl">
              Go to Home
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#e0e0e0] p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Link to={createPageUrl('Profile')}>
            <Button className="neumorphic-button-secondary bg-[#e0e0e0] text-gray-700 rounded-xl px-4 py-2">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Data Management</h1>
            <p className="text-gray-600">Control your personal information and account</p>
          </div>
        </div>

        <div className="space-y-6">
          
          {/* Data Export */}
          <Card className="neumorphic-feature-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <Download className="w-6 h-6 text-blue-500" />
                Export Your Data
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">
                Download a complete copy of your account data, including tour history, saved locations, and preferences.
              </p>
              <div className="neumorphic-feature-card p-4 rounded-xl mb-4">
                <h4 className="font-semibold text-gray-800 mb-2">Export includes:</h4>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• Account information and preferences</li>
                  <li>• Tour history and completion records</li>
                  <li>• Saved locations and bookmarks</li>
                  <li>• Photos and content you've shared</li>
                  <li>• Usage analytics (anonymized)</li>
                </ul>
              </div>
              <Button
                onClick={handleExportData}
                disabled={exportLoading}
                className="neumorphic-button bg-blue-500 text-white px-6 py-3 rounded-xl hover:bg-blue-600"
              >
                {exportLoading ? (
                  <>
                    <div className="animate-spin w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full"></div>
                    Preparing Export...
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4 mr-2" />
                    Request Data Export
                  </>
                )}
              </Button>
              <p className="text-xs text-gray-500 mt-2">
                Export will be emailed to you within 24 hours
              </p>
            </CardContent>
          </Card>

          {/* Data Retention */}
          <Card className="neumorphic-feature-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <Shield className="w-6 h-6 text-green-500" />
                Data Retention Policy
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">Here's how long we keep different types of your data:</p>
              <div className="space-y-3">
                <div className="neumorphic-feature-card p-4 rounded-xl">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold text-gray-800">Account & Profile Data</h4>
                      <p className="text-sm text-gray-600">Name, email, preferences</p>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium text-gray-800">While active</div>
                      <div className="text-xs text-gray-500">Deleted 30 days after closure</div>
                    </div>
                  </div>
                </div>
                
                <div className="neumorphic-feature-card p-4 rounded-xl">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold text-gray-800">Tour History</h4>
                      <p className="text-sm text-gray-600">Completed tours, bookmarks</p>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium text-gray-800">2 years</div>
                      <div className="text-xs text-gray-500">Then anonymized</div>
                    </div>
                  </div>
                </div>
                
                <div className="neumorphic-feature-card p-4 rounded-xl">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold text-gray-800">Photos & Content</h4>
                      <p className="text-sm text-gray-600">Images you've captured/shared</p>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium text-gray-800">Until removed</div>
                      <div className="text-xs text-gray-500">Or 30 days after closure</div>
                    </div>
                  </div>
                </div>
                
                <div className="neumorphic-feature-card p-4 rounded-xl">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold text-gray-800">Analytics Data</h4>
                      <p className="text-sm text-gray-600">Usage patterns, performance</p>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium text-gray-800">12 months</div>
                      <div className="text-xs text-gray-500">Then anonymized</div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Account Deletion */}
          <Card className="neumorphic-feature-card border-2 border-red-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <Trash2 className="w-6 h-6 text-red-500" />
                Delete Account
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="neumorphic-feature-card p-4 rounded-xl mb-4 bg-red-50 border border-red-200">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold text-red-800 mb-2">This action cannot be undone</h4>
                    <ul className="text-sm text-red-700 space-y-1">
                      <li>• All tour history and saved locations will be deleted</li>
                      <li>• Photos and content you've shared will be removed</li>
                      <li>• Your account will be permanently closed</li>
                      <li>• You will lose access to any premium features</li>
                    </ul>
                  </div>
                </div>
              </div>
              
              <p className="text-gray-600 mb-4">
                Account deletion is permanent and will remove all your data within 30 days. You will receive an email confirmation once the process is complete.
              </p>
              
              <Button
                onClick={handleDeleteAccount}
                disabled={deleteLoading}
                className="neumorphic-button bg-red-500 text-white px-6 py-3 rounded-xl hover:bg-red-600"
              >
                {deleteLoading ? (
                  <>
                    <div className="animate-spin w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full"></div>
                    Processing Deletion...
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete My Account
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

        </div>
      </div>
    </div>
  );
}