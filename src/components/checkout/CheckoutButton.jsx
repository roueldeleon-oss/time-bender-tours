import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Loader2, ShoppingCart } from 'lucide-react';
import { base44 } from '@/api/base44Client';

export default function CheckoutButton({ sku, productName, price, className, children }) {
  const [loading, setLoading] = useState(false);

  const handleCheckout = async () => {
    // Check if running in iframe (preview mode)
    if (window !== window.top) {
      alert('⚠️ Checkout is disabled in preview mode.\n\nPlease use the published app URL to complete purchases.');
      return;
    }

    setLoading(true);

    try {
      const successUrl = `${window.location.origin}/Success?sku=${sku}`;
      const cancelUrl = window.location.href;

      const response = await base44.functions.invoke('createCheckout', {
        sku,
        successUrl,
        cancelUrl,
      });

      if (response.data.url) {
        window.location.href = response.data.url;
      } else {
        alert('Failed to create checkout session');
        setLoading(false);
      }
    } catch (error) {
      console.error('[CheckoutButton] Error:', error);
      alert('Failed to start checkout: ' + error.message);
      setLoading(false);
    }
  };

  return (
    <Button
      onClick={handleCheckout}
      disabled={loading}
      className={className || 'neumorphic-button-green w-full'}
    >
      {loading ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin" />
          <span className="ml-2">Processing...</span>
        </>
      ) : (
        children || (
          <>
            <ShoppingCart className="w-4 h-4" />
            <span className="ml-2">Buy {productName} - ${price}</span>
          </>
        )
      )}
    </Button>
  );
}