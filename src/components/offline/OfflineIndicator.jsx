import React from 'react';
import { Badge } from '@/components/ui/badge';
import { WifiOff, Database } from 'lucide-react';

export default function OfflineIndicator({ isOfflineMode }) {
  if (!isOfflineMode) return null;

  return (
    <Badge 
      variant="outline" 
      className="neumorphic-badge bg-blue-50 text-blue-700 border-blue-200 flex items-center gap-2"
    >
      <Database className="w-3 h-3" />
      Offline Mode
    </Badge>
  );
}