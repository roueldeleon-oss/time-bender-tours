import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Search, Loader2, MapPin, ExternalLink, Star } from 'lucide-react';
import { useLanguage } from '@/components/context/LanguageContext';

export default function BeltlineAISearch({ allPOIs = [] }) {
  const { language } = useLanguage();
  const isSpanish = language === 'es';
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSearch = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setResults(null);

    const poiContext = allPOIs.slice(0, 120).map(p => ({
      name: p.name,
      category: p.primary_filter,
      blurb: p.short_blurb || '',
      neighborhood: p.neighborhood_id,
      map_url: p.map_url || '',
      entry_fee: p.entry_fee?.type || '',
      family_friendly: p.family_friendly,
    }));

    const langInstruction = isSpanish
      ? 'IMPORTANT: Respond entirely in Spanish. All "reason" and "tip" fields must be in Spanish. The "summary" must also be in Spanish.'
      : '';

    const prompt = `You are a helpful Atlanta Beltline local guide. ${langInstruction}
A user is asking: "${query}"

Here are the available points of interest on the Atlanta Beltline map:
${JSON.stringify(poiContext, null, 2)}

Based on the user's query, recommend the 3-5 most relevant POIs. For each result include:
- name: the POI name (keep original name)
- reason: 1 short sentence why it matches their request
- map_url: the map_url from the data (use empty string if none)
- category: food, history, or nightlife
- tip: one practical tip (hours, cost, best time to visit, etc.)

Only recommend POIs that are actually in the data above. Return valid JSON only.`;

    const response = await base44.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema: {
        type: 'object',
        properties: {
          suggestions: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                name: { type: 'string' },
                reason: { type: 'string' },
                map_url: { type: 'string' },
                category: { type: 'string' },
                tip: { type: 'string' },
              },
            },
          },
          summary: { type: 'string' },
        },
      },
    });

    setResults(response);
    setLoading(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleSearch();
  };

  const categoryColor = {
    food: 'bg-orange-100 text-orange-700',
    history: 'bg-amber-100 text-amber-800',
    nightlife: 'bg-purple-100 text-purple-700',
  };

  return (
    <div className="neumorphic-card p-5 rounded-2xl mt-4">
      {/* Header */}
      <div className="mb-3">
        <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
          <Search className="w-5 h-5 text-indigo-500" />
          {isSpanish ? '¿A dónde quieres ir?' : 'Where do you want to go?'}
        </h3>
        <p className="text-sm text-gray-500 mt-1">
          {isSpanish
            ? 'Cuéntanos dónde estás y qué quieres hacer — te daremos las mejores recomendaciones.'
            : "Let us know where you are and what you want to do — we'll give you highly rated suggestions to check out!"}
        </p>
      </div>

      {/* Search Input */}
      <div className="flex gap-2">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={isSpanish ? 'Ej. "Cerca de Ponce City Market, quiero comer al aire libre"' : 'e.g. "Near Ponce City Market, want outdoor food spots"'}
          className="neumorphic-input flex-1 px-4 py-2 text-sm text-gray-800 placeholder-gray-400 outline-none rounded-xl"
        />
        <Button
          onClick={handleSearch}
          disabled={loading || !query.trim()}
          className="neumorphic-button-blue px-4 py-2 rounded-xl flex items-center gap-2 text-sm font-medium"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
          <span className="hidden sm:inline">{isSpanish ? 'Buscar' : 'Search'}</span>
        </Button>
      </div>

      {/* Results */}
      {loading && (
        <div className="mt-4 flex items-center gap-2 text-sm text-gray-500">
          <Loader2 className="w-4 h-4 animate-spin text-indigo-400" />
          {isSpanish ? 'Buscando los mejores lugares para ti…' : 'Finding the best spots for you…'}
        </div>
      )}

      {results && (
        <div className="mt-4">
          {results.summary && (
            <p className="text-sm text-gray-600 mb-3 italic">{results.summary}</p>
          )}
          <div className="flex flex-col gap-3">
            {results.suggestions?.map((s, i) => (
              <div key={i} className="neumorphic-card-inset p-3 rounded-xl">
                <div className="flex items-start justify-between gap-2 flex-wrap">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="font-semibold text-gray-800 text-sm">{s.name}</span>
                      {s.category && (
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${categoryColor[s.category] || 'bg-gray-100 text-gray-600'}`}>
                          {s.category}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-600 mb-1">{s.reason}</p>
                    {s.tip && (
                      <p className="text-xs text-indigo-600 flex items-start gap-1">
                        <Star className="w-3 h-3 mt-0.5 flex-shrink-0" />
                        {s.tip}
                      </p>
                    )}
                  </div>
                  {s.map_url && (
                    <a
                      href={s.map_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 font-medium whitespace-nowrap neumorphic-button px-3 py-1.5 rounded-lg"
                    >
                      <MapPin className="w-3 h-3" />
                      {isSpanish ? 'Ver en Mapa' : 'View Map'}
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}