import { useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function SuccessPage() {
  const urlParams = new URLSearchParams(window.location.search);
  const productName = urlParams.get('product') || 'Your purchase';

  useEffect(() => {
    // Optional: Track purchase completion
    console.log('Purchase completed:', productName);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-6">
      <Card className="max-w-md w-full">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
          <CardTitle className="text-2xl">Payment Successful!</CardTitle>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <p className="text-gray-600">
            Thank you for your purchase of <strong>{productName}</strong>
          </p>
          <p className="text-sm text-gray-500">
            Your content is now unlocked and ready to explore.
          </p>
          <div className="pt-4">
            <Link to={createPageUrl('ToursDiscovery')}>
              <Button className="w-full bg-indigo-600 hover:bg-indigo-700">
                Start Exploring Tours
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}