import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Download, Trash2, CheckCircle, Loader2, MapPin } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

export default function OfflinePackageCard({ 
  package: pkg, 
  isDownloaded, 
  onDownload, 
  onDelete,
  isDownloading,
  downloadProgress 
}) {
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    setDeleting(true);
    await onDelete(pkg.id);
    setDeleting(false);
  };

  return (
    <Card className="neumorphic-card hover:shadow-xl transition-all">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg flex items-center gap-2">
              <MapPin className="w-5 h-5 text-purple-600" />
              {pkg.name}
            </CardTitle>
            <p className="text-sm text-gray-600 mt-1">{pkg.description}</p>
          </div>
          {isDownloaded && (
            <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0 ml-2" />
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">
              {pkg.type === 'tour' ? 'Tour Package' : 'Neighborhood'} • {pkg.stopCount || 0} stops
            </span>
            <Badge variant="outline" className="neumorphic-badge">
              {pkg.sizeMB} MB
            </Badge>
          </div>

          {isDownloading && (
            <div className="space-y-2">
              <Progress value={downloadProgress} className="h-2" />
              <p className="text-xs text-gray-600 text-center">
                Downloading... {downloadProgress}%
              </p>
            </div>
          )}

          <div className="flex gap-2">
            {!isDownloaded ? (
              <Button
                onClick={() => onDownload(pkg)}
                disabled={isDownloading}
                className="neumorphic-button-purple flex-1"
              >
                {isDownloading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Downloading
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4 mr-2" />
                    Download
                  </>
                )}
              </Button>
            ) : (
              <Button
                onClick={handleDelete}
                disabled={deleting}
                variant="destructive"
                className="flex-1"
              >
                {deleting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Removing
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4 mr-2" />
                    Remove
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}