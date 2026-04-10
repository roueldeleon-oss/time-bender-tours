import { Download, CheckCircle, Loader2, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTourCache } from '@/hooks/useTourCache';

export default function DownloadTourButton({ tour, className = '' }) {
  const { status, download, remove } = useTourCache(tour.id);

  const handleClick = async (e) => {
    e.preventDefault(); // don't navigate on card click
    e.stopPropagation();
    if (status === 'cached') {
      remove();
    } else if (status === 'idle') {
      await download(tour);
    }
  };

  return (
    <Button
      size="sm"
      variant="ghost"
      onClick={handleClick}
      disabled={status === 'downloading'}
      className={`flex items-center gap-1 text-xs px-2 h-7 ${
        status === 'cached' ? 'text-green-600 hover:text-red-500' : 'text-gray-500 hover:text-indigo-600'
      } ${className}`}
      title={status === 'cached' ? 'Remove offline copy' : 'Save for offline'}
    >
      {status === 'downloading' && <Loader2 className="w-3 h-3 animate-spin" />}
      {status === 'cached' && <CheckCircle className="w-3 h-3" />}
      {status === 'idle' && <Download className="w-3 h-3" />}
      <span>
        {status === 'downloading' ? 'Saving…' : status === 'cached' ? 'Saved' : 'Save offline'}
      </span>
    </Button>
  );
}