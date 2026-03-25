import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Share2, Copy, QrCode, Mail, MessageCircle, Check, Twitter, Facebook, Linkedin } from 'lucide-react';
import QRCode from 'qrcode';
import { createPageUrl } from '@/utils';
import { useLanguage } from '@/components/context/LanguageContext';
import { getTranslations } from '@/components/translations/translations';

export default function TourSharing({ tourId, tourTitle, tourDescription, compact = false }) {
  const { language } = useLanguage();
  const t = getTranslations(language);
  const [copied, setCopied] = useState(false);
  const [qrCodeUrl, setQrCodeUrl] = useState(null);
  const [showQR, setShowQR] = useState(false);
  const [shareCount, setShareCount] = useState(0);

  const tourUrl = `${window.location.origin}${createPageUrl(`TourExperience?tour_id=${tourId}`)}`;

  useEffect(() => {
    if (showQR && !qrCodeUrl) {
      generateQRCode();
    }
  }, [showQR]);

  const generateQRCode = async () => {
    try {
      const qrDataUrl = await QRCode.toDataURL(tourUrl, {
        width: 300,
        margin: 2,
        color: {
          dark: '#4F46E5',
          light: '#FFFFFF'
        }
      });
      setQrCodeUrl(qrDataUrl);
    } catch (error) {
      console.error('Failed to generate QR code:', error);
    }
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(tourUrl);
      setCopied(true);
      setShareCount(prev => prev + 1);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  const shareViaEmail = () => {
    const subject = encodeURIComponent(`Check out this tour: ${tourTitle}`);
    const body = encodeURIComponent(`I found this amazing tour and thought you'd love it!\n\n${tourTitle}\n${tourDescription || ''}\n\nExplore it here: ${tourUrl}`);
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
    setShareCount(prev => prev + 1);
  };

  const shareViaSMS = () => {
    const text = encodeURIComponent(`Check out this tour: ${tourTitle}\n${tourUrl}`);
    window.location.href = `sms:?body=${text}`;
    setShareCount(prev => prev + 1);
  };

  const shareToTwitter = () => {
    const text = encodeURIComponent(`Just discovered an amazing tour: ${tourTitle}`);
    const url = encodeURIComponent(tourUrl);
    window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, '_blank', 'width=600,height=400');
    setShareCount(prev => prev + 1);
  };

  const shareToFacebook = () => {
    const url = encodeURIComponent(tourUrl);
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`, '_blank', 'width=600,height=400');
    setShareCount(prev => prev + 1);
  };

  const shareToLinkedIn = () => {
    const url = encodeURIComponent(tourUrl);
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${url}`, '_blank', 'width=600,height=400');
    setShareCount(prev => prev + 1);
  };

  const useWebShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: tourTitle,
          text: tourDescription || `Check out this amazing tour: ${tourTitle}`,
          url: tourUrl
        });
        setShareCount(prev => prev + 1);
      } catch (error) {
        if (error.name !== 'AbortError') {
          console.error('Share failed:', error);
        }
      }
    }
  };

  if (compact) {
    return (
      <div className="flex gap-2">
        {navigator.share && (
          <Button size="sm" variant="outline" onClick={useWebShare}>
            <Share2 className="w-4 h-4 mr-1" />
            {t.share}
          </Button>
        )}
        <Button size="sm" className="border-2 border-indigo-600 text-indigo-700 bg-white hover:bg-indigo-50 font-semibold" onClick={copyToClipboard}>
          {copied ? <Check className="w-4 h-4 mr-1" /> : <Copy className="w-4 h-4 mr-1" />}
          {copied ? (language === 'es' ? '¡Copiado!' : 'Copied!') : t.copyLink}
        </Button>
      </div>
    );
  }

  return (
    <Card className="neumorphic-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Share2 className="w-5 h-5 text-indigo-600" />
          Share This Tour
          {shareCount > 0 && (
            <Badge className="bg-green-500 text-white ml-2">
              {shareCount} {shareCount === 1 ? 'share' : 'shares'}
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Copy Link */}
        <div className="space-y-2">
          <label className="text-sm font-semibold text-gray-700">Tour Link</label>
          <div className="flex gap-2">
            <Input 
              value={tourUrl} 
              readOnly 
              className="text-sm"
            />
            <Button onClick={copyToClipboard} className="border-2 border-indigo-600 text-indigo-700 bg-white hover:bg-indigo-50 font-semibold">
              {copied ? (
                <>
                  <Check className="w-4 h-4 mr-2" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 mr-2" />
                  Copy
                </>
              )}
            </Button>
          </div>
        </div>

        {/* QR Code */}
        <div className="space-y-2">
          <label className="text-sm font-semibold text-gray-700">QR Code</label>
          <div className="space-y-3">
            <Button 
              onClick={() => setShowQR(!showQR)} 
              className="w-full border-2 border-indigo-600 text-indigo-700 bg-white hover:bg-indigo-50 font-semibold"
            >
              <QrCode className="w-4 h-4 mr-2" />
              {showQR ? 'Hide QR Code' : 'Generate QR Code'}
            </Button>
            
            {showQR && qrCodeUrl && (
              <div className="bg-white p-4 rounded-lg border text-center">
                <img 
                  src={qrCodeUrl} 
                  alt="Tour QR Code" 
                  className="mx-auto mb-2"
                />
                <p className="text-xs text-gray-600 mb-2">Scan to view tour</p>
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => {
                    const link = document.createElement('a');
                    link.download = `${tourTitle.replace(/[^a-z0-9]/gi, '_')}_QR.png`;
                    link.href = qrCodeUrl;
                    link.click();
                  }}
                >
                  Download QR Code
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Direct Share Methods */}
        <div className="space-y-2">
          <label className="text-sm font-semibold text-gray-700">Share Via</label>
          <div className="grid grid-cols-2 gap-2">
            {navigator.share && (
              <Button onClick={useWebShare} className="border-2 border-indigo-600 text-indigo-700 bg-white hover:bg-indigo-50 font-semibold" size="sm">
                <Share2 className="w-4 h-4 mr-2" />
                Share Menu
              </Button>
            )}
            <Button onClick={shareViaEmail} className="border-2 border-indigo-600 text-indigo-700 bg-white hover:bg-indigo-50 font-semibold" size="sm">
              <Mail className="w-4 h-4 mr-2" />
              Email
            </Button>
            <Button onClick={shareViaSMS} className="border-2 border-indigo-600 text-indigo-700 bg-white hover:bg-indigo-50 font-semibold" size="sm">
              <MessageCircle className="w-4 h-4 mr-2" />
              SMS
            </Button>
          </div>
        </div>

        {/* Social Media */}
        <div className="space-y-2">
          <label className="text-sm font-semibold text-gray-700">Social Media</label>
          <div className="grid grid-cols-3 gap-2">
            <Button onClick={shareToTwitter} variant="outline" size="sm" className="bg-sky-50 hover:bg-sky-100">
              <Twitter className="w-4 h-4 mr-1 text-sky-500" />
              Twitter
            </Button>
            <Button onClick={shareToFacebook} variant="outline" size="sm" className="bg-blue-50 hover:bg-blue-100">
              <Facebook className="w-4 h-4 mr-1 text-blue-600" />
              Facebook
            </Button>
            <Button onClick={shareToLinkedIn} variant="outline" size="sm" className="bg-blue-50 hover:bg-blue-100">
              <Linkedin className="w-4 h-4 mr-1 text-blue-700" />
              LinkedIn
            </Button>
          </div>
        </div>

        {/* Share Tips */}
        <div className="bg-gradient-to-r from-purple-50 to-indigo-50 p-3 rounded-lg">
          <p className="text-xs text-gray-700">
            💡 <span className="font-semibold">Pro Tip:</span> Share tours with friends to plan group outings or recommend local experiences!
          </p>
        </div>
      </CardContent>
    </Card>
  );
}