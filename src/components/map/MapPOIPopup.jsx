import { Badge } from '@/components/ui/badge';
import { ExternalLink, MapPin } from 'lucide-react';

const filterColors = {
  food:      'bg-orange-100 text-orange-800',
  history:   'bg-amber-100 text-amber-800',
  nightlife: 'bg-purple-100 text-purple-800',
};

export default function MapPOIPopup({ poi }) {
  if (!poi) return null;

  const blurb = poi.short_blurb || poi.description || '';
  const filter = poi.primary_filter || (poi.filter_tags?.[0]);
  const ctaLabel = poi.popup_cta_label || (poi.map_url ? 'Open in Maps' : null);
  const ctaUrl = poi.popup_cta_url || poi.map_url;

  return (
    <div className="w-60 font-sans">
      {poi.image_url && (
        <img
          src={poi.image_url}
          alt={poi.name}
          className="w-full h-32 object-cover rounded-t-lg mb-2"
          onError={e => { e.target.style.display = 'none'; }}
        />
      )}
      <div className="px-1 py-1">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="font-bold text-gray-900 text-sm leading-tight">{poi.name}</h3>
          {filter && (
            <Badge className={`text-xs flex-shrink-0 ${filterColors[filter] || 'bg-gray-100 text-gray-700'}`}>
              {filter}
            </Badge>
          )}
        </div>

        {blurb && (
          <p className="text-xs text-gray-600 leading-relaxed mb-2 line-clamp-3">{blurb}</p>
        )}

        {poi.story_bites?.one_liner && (
          <p className="text-xs italic text-indigo-600 mb-2">"{poi.story_bites.one_liner}"</p>
        )}

        {ctaLabel && ctaUrl && (
          <a
            href={ctaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 font-medium mt-1"
          >
            <ExternalLink className="w-3 h-3" />
            {ctaLabel}
          </a>
        )}
      </div>
    </div>
  );
}