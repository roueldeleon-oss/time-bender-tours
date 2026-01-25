import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, Building, Palette, CreditCard, Shield, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function OrgAdminPage() {
  const urlParams = new URLSearchParams(window.location.search);
  const orgId = urlParams.get('org_id');
  
  const [user, setUser] = useState(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => setUser(null));
  }, []);

  const { data: org, isLoading } = useQuery({
    queryKey: ['organization', orgId],
    queryFn: async () => {
      if (!orgId) return null;
      const orgs = await base44.entities.Organization.filter({ id: orgId });
      return orgs[0];
    },
    enabled: !!orgId
  });

  const { data: events = [] } = useQuery({
    queryKey: ['events', orgId],
    queryFn: async () => {
      if (!orgId) return [];
      return await base44.entities.Event.filter({ org_id: orgId });
    },
    enabled: !!orgId
  });

  const updateOrgMutation = useMutation({
    mutationFn: async (updates) => {
      return await base44.entities.Organization.update(orgId, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['organization', orgId] });
      alert('Organization updated successfully');
    }
  });

  const handleBrandingUpdate = () => {
    const brandName = document.getElementById('brand_name').value;
    const logoUrl = document.getElementById('logo_url').value;
    const primaryColor = document.getElementById('primary_color').value;
    const accentColor = document.getElementById('accent_color').value;
    const heroUrl = document.getElementById('hero_url').value;

    updateOrgMutation.mutate({
      brand_name: brandName,
      logo_url: logoUrl,
      primary_color: primaryColor,
      accent_color: accentColor,
      hero_image_url: heroUrl
    });
  };

  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-6">
        <Card className="max-w-md">
          <CardContent className="pt-6 text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Admin Access Required</h2>
            <p className="text-gray-600 mb-4">This page is only accessible to administrators.</p>
            <Button onClick={() => window.history.back()}>Go Back</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isLoading || !org) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-6xl mx-auto">
        <Link to={createPageUrl('AdminConsole')}>
          <Button variant="ghost" className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Admin Console
          </Button>
        </Link>

        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center">
                  <Building className="w-6 h-6 text-indigo-600" />
                </div>
                <div>
                  <CardTitle className="text-2xl font-bold text-gray-900">{org.name}</CardTitle>
                  <Badge className={org.status === 'active' ? 'bg-green-500' : 'bg-yellow-500'}>
                    {org.status}
                  </Badge>
                </div>
              </div>
              <Link to={createPageUrl(`EventBuilder?org_id=${org.id}`)}>
                <Button className="bg-indigo-600 hover:bg-indigo-700 text-white">
                  <Plus className="w-4 h-4 mr-2" />
                  Create Event
                </Button>
              </Link>
            </div>
          </CardHeader>

          <CardContent>
            <Tabs defaultValue="overview">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="branding">Branding</TabsTrigger>
                <TabsTrigger value="events">Events</TabsTrigger>
                <TabsTrigger value="billing">Billing</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-4">
                <div className="grid md:grid-cols-3 gap-4">
                  <Card>
                    <CardContent className="pt-6">
                      <p className="text-gray-600 text-sm">License Status</p>
                      <p className="text-2xl font-bold text-gray-900">{org.status}</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-6">
                      <p className="text-gray-600 text-sm">Max Events</p>
                      <p className="text-2xl font-bold text-gray-900">{org.max_events}</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-6">
                      <p className="text-gray-600 text-sm">Active Events</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {events.filter(e => e.status === 'active' || e.status === 'published').length}
                      </p>
                    </CardContent>
                  </Card>
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle>Features Enabled</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {(org.features_enabled || []).map(feature => (
                        <Badge key={feature} variant="outline">{feature}</Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="branding" className="space-y-4">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Brand Name</label>
                    <Input id="brand_name" defaultValue={org.brand_name} placeholder="Acme Corp" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Logo URL</label>
                    <Input id="logo_url" defaultValue={org.logo_url} placeholder="https://..." />
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Primary Color</label>
                      <Input id="primary_color" type="color" defaultValue={org.primary_color || '#003366'} />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Accent Color</label>
                      <Input id="accent_color" type="color" defaultValue={org.accent_color || '#991933'} />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Hero Image URL</label>
                    <Input id="hero_url" defaultValue={org.hero_image_url} placeholder="https://..." />
                  </div>
                  <Button onClick={handleBrandingUpdate} className="bg-indigo-600 hover:bg-indigo-700 text-white">
                    <Palette className="w-4 h-4 mr-2" />
                    Save Branding
                  </Button>
                </div>
              </TabsContent>

              <TabsContent value="events" className="space-y-4">
                {events.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-gray-600 mb-4">No events created yet</p>
                    <Link to={createPageUrl(`EventBuilder?org_id=${org.id}`)}>
                      <Button className="bg-indigo-600 hover:bg-indigo-700 text-white">
                        <Plus className="w-4 h-4 mr-2" />
                        Create First Event
                      </Button>
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {events.map(event => (
                      <Card key={event.id}>
                        <CardContent className="pt-6">
                          <div className="flex items-center justify-between">
                            <div>
                              <h3 className="font-semibold text-gray-900">{event.name}</h3>
                              <p className="text-sm text-gray-600">{event.city} • {event.status}</p>
                            </div>
                            <Link to={createPageUrl(`EventDashboard?event_id=${event.id}`)}>
                              <Button variant="outline">View Dashboard</Button>
                            </Link>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="billing" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Plan Details</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Pricing Model</span>
                      <Badge>{org.pricing_model}</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Max Events</span>
                      <span className="font-semibold">{org.max_events}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Max Participants</span>
                      <span className="font-semibold">{org.max_participants_per_event}</span>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}