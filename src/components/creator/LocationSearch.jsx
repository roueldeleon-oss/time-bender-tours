import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Search, MapPin, Loader2 } from 'lucide-react';

export default function LocationSearch({ onLocationSelected, placeholder = "Search for a place..." }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState(null);

  const search = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setResults([]);
    try {
      const url = 'https://nominatim.openstreetmap.org/search?format=json&limit=5&q=' + encodeURIComponent(query + ' Atlanta');
      const res = await fetch(url, { headers: { 'Accept-Language': 'en' } });
      const data = await res.json();
      setResults(data);
    } catch (e) {
      console.error('Geocode error', e);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') search();
  };

  const selectResult = (result) => {
    const loc = {
      name: result.display_name.split(',').slice(0, 2).join(',').trim(),
      latitude: parseFloat(result.lat),
      longitude: parseFloat(result.lon),
      display_name: result.display_name
    };
    setSelected(loc);
    setResults([]);
    setQuery(loc.name);
    onLocationSelected(loc);
  };

  return (
    <div className="relative">
      <div className="flex gap-2">
        <Input
          value={query}
          onChange={(e) => { setQuery(e.target.value); setSelected(null); }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="neumorphic-input flex-1"
        />
        <button
          onClick={search}
          type="button"
          className="neumorphic-button bg-blue-500 text-white px-4 py-2 rounded-xl flex items-center gap-1 text-sm font-medium"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
          Search
        </button>
      </div>

      {results.length > 0 && (
        <div className="absolute z-50 w-full mt-1 bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
          {results.map((r, i) => (
            <button
              key={i}
              type="button"
              onClick={() => selectResult(r)}
              className="w-full text-left px-4 py-3 hover:bg-blue-50 transition-colors flex items-start gap-2 border-b border-gray-100 last:border-0"
            >
              <MapPin className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
              <span className="text-sm text-gray-700 leading-tight">{r.display_name}</span>
            </button>
          ))}
        </div>
      )}

      {selected && (
        <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
          <MapPin className="w-3 h-3" />
          Location set: {selected.latitude.toFixed(5)}, {selected.longitude.toFixed(5)}
        </p>
      )}
    </div>
  );
}