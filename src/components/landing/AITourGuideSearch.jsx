import { useState, useEffect } from 'react';
import { useMutation } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, Loader2, Sparkles, Send, X } from 'lucide-react';
import { useLanguage } from '@/components/context/LanguageContext';
import { getTranslations } from '@/components/translations/translations';

export default function AITourGuideSearch() {
  const { language } = useLanguage();
  const t = getTranslations(language);
  const [query, setQuery] = useState('');
  const [response, setResponse] = useState('');
  const [userLocation, setUserLocation] = useState(null);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => setUserLocation({ lat: 33.749, lng: -84.388 })
      );
    }
  }, []);

  const searchMutation = useMutation({
    mutationFn: async (userQuery) => {
      const langInstruction = language === 'es'
        ? 'IMPORTANT: Always respond in Spanish, regardless of the language of the question.'
        : 'Respond in English.';

      const context = `You are "My Tour Guide" - the Time Bender Tours AI assistant for Atlanta, Georgia. ${langInstruction}
User location: ${userLocation ? `${userLocation.lat}, ${userLocation.lng}` : 'Atlanta, GA'}

The user is asking: "${userQuery}"

You help with:
- Finding nearby POIs, restaurants, attractions in Atlanta
- Tour recommendations based on interests and time
- Historical stories and hidden gems
- Family-friendly, nightlife, food & beverage options
- Navigation tips (MARTA, walking directions)

Be concise (2-3 sentences max), helpful, and friendly. Use emoji occasionally. If suggesting tours, mention Time Bender Tours has themed tours for the area.`;

      const result = await base44.integrations.Core.InvokeLLM({
        prompt: context,
        add_context_from_internet: true
      });

      return result;
    },
    onSuccess: (result) => {
      setResponse(result);
    }
  });

  const handleSearch = () => {
    if (!query.trim()) return;
    searchMutation.mutate(query);
  };

  const handleClear = () => {
    setQuery('');
    setResponse('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Caption */}
      <div className="flex items-center justify-center gap-2 mb-4">
        <Sparkles className="w-5 h-5 text-purple-600" />
        <p className="text-lg font-medium text-gray-700">
          {t.whereDoYouWantToGo}
        </p>
      </div>

      {/* Search Bar */}
      <div className="neumorphic-card p-2 rounded-2xl">
        <div className="flex gap-2 items-center">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={t.tourGuidePlaceholder}
              className="neumorphic-input pl-12 pr-12 py-6 text-lg border-0 focus-visible:ring-0 bg-transparent"
            />
            {(query || response) && (
              <button
                onClick={handleClear}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
          <Button
            onClick={handleSearch}
            disabled={!query.trim() || searchMutation.isPending}
            className="neumorphic-button-coral h-12 w-12 rounded-xl p-0"
          >
            {searchMutation.isPending ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Send className="w-5 h-5" />
            )}
          </Button>
        </div>
      </div>

      {/* Response Area */}
      {(response || searchMutation.isPending) && (
        <div className="mt-4 neumorphic-card-inset p-4 rounded-xl">
          {searchMutation.isPending ? (
            <div className="flex items-center gap-3 text-gray-600">
              <Loader2 className="w-5 h-5 animate-spin text-purple-600" />
              <span>{t.tourGuideThinking}</span>
            </div>
          ) : (
            <div className="text-gray-700 leading-relaxed">
              <div className="flex items-start gap-2">
                <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Sparkles className="w-4 h-4 text-purple-600" />
                </div>
                <p>{response}</p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}