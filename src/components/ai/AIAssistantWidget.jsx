import { useState, useEffect } from 'react';
import { MessageCircle, X, Minimize2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import AIChat from './AIChat';
import { useLanguage } from '@/components/context/LanguageContext';
import { getTranslations } from '@/components/translations/translations';

export default function AIAssistantWidget({ user }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [hasNewMessage, setHasNewMessage] = useState(false);
  const { language } = useLanguage();
  const t = getTranslations(language);

  // Get user location for context
  const [userLocation, setUserLocation] = useState(null);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        () => {
          // Fallback to Atlanta downtown if location not available
          setUserLocation({ lat: 33.7490, lng: -84.3880 });
        }
      );
    }
  }, []);

  return (
    <>
      {/* Floating Chat Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          style={{ bottom: 'calc(1.5rem + env(safe-area-inset-bottom, 48px))' }}
          className="fixed left-6 z-50 bg-purple-600 hover:bg-purple-700 text-white rounded-full px-4 py-2.5 shadow-xl transition-all hover:scale-105 flex items-center gap-2"
        >
          <MessageCircle className="w-5 h-5" />
          <span className="font-medium text-sm">{t.chatAssistant || 'Chat Assistant'}</span>
          {hasNewMessage && (
            <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 bg-red-500 text-white rounded-full">
              !
            </Badge>
          )}
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div
          style={{ bottom: 'calc(1.5rem + env(safe-area-inset-bottom, 48px))' }}
          className={`fixed z-50 bg-white rounded-xl shadow-2xl flex flex-col transition-all ${
            isMinimized
              ? 'right-4 w-72 h-16'
              : 'left-4 right-4 sm:right-auto sm:w-[420px] h-[600px]'
          }`}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-t-xl">
            <div className="flex items-center gap-2">
              <MessageCircle className="w-5 h-5" />
              <span className="font-semibold">Time Bender AI</span>
            </div>
            <div className="flex gap-1">
              <button
                onClick={() => setIsMinimized(!isMinimized)}
                className="hover:bg-white/20 p-1 rounded"
              >
                <Minimize2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="hover:bg-white/20 p-1 rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Chat Content */}
          {!isMinimized && (
            <AIChat
              user={user}
              userLocation={userLocation}
              onNewMessage={() => setHasNewMessage(true)}
            />
          )}
        </div>
      )}
    </>
  );
}