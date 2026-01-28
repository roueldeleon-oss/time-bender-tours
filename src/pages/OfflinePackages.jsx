import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { 
  Download, 
  HardDrive, 
  Trash2, 
  Search,
  Wifi,
  WifiOff,
  AlertCircle,
  CheckCircle2
} from 'lucide-react';
import OfflinePackageCard from '../components/offline/OfflinePackageCard';
import OfflineStorageManager from '../components/offline/OfflineStorageManager';
import toast from 'react-hot-toast';

export default function OfflinePackages() {
  const [searchQuery, setSearchQuery] = useState('');
  const [downloadingPackages, setDownloadingPackages] = useState({});
  const [downloadedPackages, setDownloadedPackages] = useState([]);
  const [storageInfo, setStorageInfo] = useState({ packageCount: 0, totalSizeMB: 0 });
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const queryClient = useQueryClient();

  // Monitor online/offline status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Load downloaded packages
  useEffect(() => {
    loadDownloadedPackages();
    loadStorageInfo();
  }, []);

  const loadDownloadedPackages = async () => {
    const packages = await OfflineStorageManager.getPackageList();
    setDownloadedPackages(packages);
  };

  const loadStorageInfo = async () => {
    const info = await OfflineStorageManager.getStorageInfo();
    setStorageInfo(info);
  };

  // Fetch available tours
  const { data: tours = [], isLoading: toursLoading } = useQuery({
    queryKey: ['tours'],
    queryFn: () => base44.entities.Tour.list(),
    enabled: isOnline
  });

  // Fetch neighborhoods
  const { data: neighborhoods = [], isLoading: neighborhoodsLoading } = useQuery({
    queryKey: ['neighborhoods'],
    queryFn: () => base44.entities.Neighborhood.list(),
    enabled: isOnline
  });

  const handleDownload = async (pkg) => {
    if (!isOnline) {
      toast.error('You must be online to download packages');
      return;
    }

    setDownloadingPackages(prev => ({ ...prev, [pkg.id]: 0 }));
    
    try {
      // Simulate progress for demo
      const progressInterval = setInterval(() => {
        setDownloadingPackages(prev => {
          const current = prev[pkg.id];
          if (current >= 90) return prev;
          return { ...prev, [pkg.id]: current + 10 };
        });
      }, 300);

      // Fetch complete package data
      let packageData;
      if (pkg.type === 'tour') {
        const tourStops = await base44.entities.TourStop.filter({ tour_id: pkg.id });
        packageData = {
          id: pkg.id,
          type: 'tour',
          name: pkg.name,
          description: pkg.description,
          tour: pkg,
          stops: tourStops,
          downloadedAt: new Date().toISOString()
        };
      } else {
        const pois = await base44.entities.NeighborhoodPOI.filter({ neighborhood_id: pkg.id });
        packageData = {
          id: pkg.id,
          type: 'neighborhood',
          name: pkg.name,
          description: pkg.description,
          neighborhood: pkg,
          pois: pois,
          downloadedAt: new Date().toISOString()
        };
      }

      // Save to offline storage
      await OfflineStorageManager.savePackage(pkg.id, packageData);
      
      clearInterval(progressInterval);
      setDownloadingPackages(prev => ({ ...prev, [pkg.id]: 100 }));
      
      setTimeout(() => {
        setDownloadingPackages(prev => {
          const updated = { ...prev };
          delete updated[pkg.id];
          return updated;
        });
        loadDownloadedPackages();
        loadStorageInfo();
        toast.success(`${pkg.name} downloaded successfully!`);
      }, 500);

    } catch (error) {
      console.error('Download error:', error);
      setDownloadingPackages(prev => {
        const updated = { ...prev };
        delete updated[pkg.id];
        return updated;
      });
      toast.error('Failed to download package');
    }
  };

  const handleDelete = async (packageId) => {
    try {
      await OfflineStorageManager.deletePackage(packageId);
      loadDownloadedPackages();
      loadStorageInfo();
      toast.success('Package removed');
    } catch (error) {
      toast.error('Failed to remove package');
    }
  };

  const handleClearAll = async () => {
    if (!confirm('Remove all offline packages? This cannot be undone.')) return;
    
    try {
      await OfflineStorageManager.clearAllPackages();
      loadDownloadedPackages();
      loadStorageInfo();
      toast.success('All packages cleared');
    } catch (error) {
      toast.error('Failed to clear packages');
    }
  };

  // Convert tours and neighborhoods to package format
  const tourPackages = tours.map(tour => ({
    id: tour.id,
    type: 'tour',
    name: tour.title,
    description: tour.description,
    stopCount: tour.clusters?.length || 0,
    sizeMB: (Math.random() * 10 + 5).toFixed(1),
    ...tour
  }));

  const neighborhoodPackages = neighborhoods.map(n => ({
    id: n.neighborhood_id,
    type: 'neighborhood',
    name: n.name,
    description: n.summary,
    stopCount: (n.family_featured_8?.length || 0) + (n.nightlife_featured_8?.length || 0),
    sizeMB: (Math.random() * 15 + 8).toFixed(1),
    ...n
  }));

  // Filter packages
  const filteredTours = tourPackages.filter(pkg => 
    pkg.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    pkg.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredNeighborhoods = neighborhoodPackages.filter(pkg =>
    pkg.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    pkg.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#e0e0e0] p-4 pb-20">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold text-gray-900">Offline Packages</h1>
            <Badge variant="outline" className="neumorphic-badge flex items-center gap-2">
              {isOnline ? (
                <>
                  <Wifi className="w-4 h-4 text-green-600" />
                  Online
                </>
              ) : (
                <>
                  <WifiOff className="w-4 h-4 text-red-600" />
                  Offline
                </>
              )}
            </Badge>
          </div>
          <p className="text-gray-600">
            Download tours and neighborhoods for offline access
          </p>
        </div>

        {/* Storage Info Card */}
        <Card className="neumorphic-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <HardDrive className="w-5 h-5 text-purple-600" />
              Storage Usage
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-1">
                <p className="text-sm text-gray-600">Downloaded</p>
                <p className="text-2xl font-bold text-purple-600">{storageInfo.packageCount}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-gray-600">Total Size</p>
                <p className="text-2xl font-bold text-purple-600">{storageInfo.totalSizeMB} MB</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-gray-600">Status</p>
                <div className="flex items-center gap-2">
                  {downloadedPackages.length > 0 ? (
                    <>
                      <CheckCircle2 className="w-5 h-5 text-green-600" />
                      <span className="text-sm font-medium text-green-600">Ready</span>
                    </>
                  ) : (
                    <>
                      <AlertCircle className="w-5 h-5 text-gray-400" />
                      <span className="text-sm font-medium text-gray-600">No packages</span>
                    </>
                  )}
                </div>
              </div>
              <div className="flex items-end">
                <Button
                  onClick={handleClearAll}
                  disabled={storageInfo.packageCount === 0}
                  variant="destructive"
                  size="sm"
                  className="w-full"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Clear All
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Search Bar */}
        <div className="neumorphic-card p-2 rounded-2xl">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search packages..."
              className="neumorphic-input pl-12 pr-4 py-6 text-lg border-0 focus-visible:ring-0 bg-transparent"
            />
          </div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="tours" className="w-full">
          <TabsList className="neumorphic-card w-full">
            <TabsTrigger value="tours" className="flex-1">
              Tours ({filteredTours.length})
            </TabsTrigger>
            <TabsTrigger value="neighborhoods" className="flex-1">
              Neighborhoods ({filteredNeighborhoods.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="tours" className="space-y-4 mt-6">
            {!isOnline && (
              <Card className="neumorphic-card border-orange-200 bg-orange-50">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3 text-orange-800">
                    <WifiOff className="w-5 h-5" />
                    <p>You're offline. Connect to the internet to download new packages.</p>
                  </div>
                </CardContent>
              </Card>
            )}

            {toursLoading ? (
              <p className="text-center text-gray-600 py-8">Loading tours...</p>
            ) : filteredTours.length === 0 ? (
              <p className="text-center text-gray-600 py-8">No tours found</p>
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {filteredTours.map(pkg => (
                  <OfflinePackageCard
                    key={pkg.id}
                    package={pkg}
                    isDownloaded={downloadedPackages.includes(pkg.id)}
                    onDownload={handleDownload}
                    onDelete={handleDelete}
                    isDownloading={pkg.id in downloadingPackages}
                    downloadProgress={downloadingPackages[pkg.id] || 0}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="neighborhoods" className="space-y-4 mt-6">
            {!isOnline && (
              <Card className="neumorphic-card border-orange-200 bg-orange-50">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3 text-orange-800">
                    <WifiOff className="w-5 h-5" />
                    <p>You're offline. Connect to the internet to download new packages.</p>
                  </div>
                </CardContent>
              </Card>
            )}

            {neighborhoodsLoading ? (
              <p className="text-center text-gray-600 py-8">Loading neighborhoods...</p>
            ) : filteredNeighborhoods.length === 0 ? (
              <p className="text-center text-gray-600 py-8">No neighborhoods found</p>
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {filteredNeighborhoods.map(pkg => (
                  <OfflinePackageCard
                    key={pkg.id}
                    package={pkg}
                    isDownloaded={downloadedPackages.includes(pkg.id)}
                    onDownload={handleDownload}
                    onDelete={handleDelete}
                    isDownloading={pkg.id in downloadingPackages}
                    downloadProgress={downloadingPackages[pkg.id] || 0}
                  />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}