import { ExternalLink, MapPin } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const NEIGHBORHOOD_ORDER = [
  'downtown', 'sweet_auburn', 'old_fourth_ward', 'cabbagetown', 'reynoldstown',
  'inman_park', 'poncey_highland', 'virginia_highland', 'ansley_park',
  'west_side', 'west_end', 'atl_summerhill', 'ormewood'
];

const NEIGHBORHOOD_LABELS = {
  downtown: 'Downtown / Oakland Cemetery',
  sweet_auburn: 'Sweet Auburn / Streetcar',
  old_fourth_ward: 'Old Fourth Ward',
  cabbagetown: 'Cabbagetown',
  reynoldstown: 'Reynoldstown',
  inman_park: 'Inman Park',
  poncey_highland: 'Poncey-Highland',
  virginia_highland: 'Virginia-Highland',
  ansley_park: 'Ansley Park',
  west_side: 'West Side',
  west_end: 'West End',
  atl_summerhill: 'Summerhill',
  ormewood: 'Ormewood Park',
};

const FILTER_COLORS = {
  food: { dot: 'bg-orange-500', badge: 'bg-orange-100 text-orange-800' },
  history: { dot: 'bg-amber-700', badge: 'bg-amber-100 text-amber-800' },
  nightlife: { dot: 'bg-purple-600', badge: 'bg-purple-100 text-purple-800' },
};

export default function BeltlineNeighborhoodList({ pois, activeFilter, onPOIClick }) {
  if (!pois || pois.length === 0) return null;

  // Group POIs by neighborhood, ordered by NEIGHBORHOOD_ORDER
  const grouped = {};
  pois.forEach(poi => {
    const nid = poi.neighborhood_id || 'other';
    if (!grouped[nid]) grouped[nid] = [];
    grouped[nid].push(poi);
  });

  const orderedNeighborhoods = NEIGHBORHOOD_ORDER.filter(nid => grouped[nid]);
  // Add any neighborhoods not in the order list at the end
  Object.keys(grouped).forEach(nid => {
    if (!orderedNeighborhoods.includes(nid)) orderedNeighborhoods.push(nid);
  });

  const filterLabel = activeFilter === 'all' ? null : activeFilter.charAt(0).toUpperCase() + activeFilter.slice(1);
  const colors = FILTER_COLORS[activeFilter] || FILTER_COLORS.food;

  return (
    <div className="mb-4">
      <h2 className="text-lg font-bold text-gray-800 mb-3">
        {filterLabel ? `${filterLabel} Spots by Neighborhood` : 'POIs by Neighborhood'}
      </h2>
      <div className="space-y-3">
        {orderedNeighborhoods.map(nid => {
          const neighborhoodPOIs = grouped[nid];
          const label = NEIGHBORHOOD_LABELS[nid] || nid;
          return (
            <div key={nid} className="neumorphic-card rounded-xl p-4">
              <h3 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-indigo-500" />
                {label}
              </h3>
              <div className="grid gap-2">
                {neighborhoodPOIs.map(poi => (
                  <div
                    key={poi.poi_id || poi.id}
                    className="flex items-start justify-between gap-2 p-2 rounded-lg bg-white/50 hover:bg-white/80 transition-colors cursor-pointer"
                    onClick={() => onPOIClick && onPOIClick(poi)}
                  >
                    <div className="flex items-start gap-2 flex-1 min-w-0">
                      <span className={`w-2.5 h-2.5 rounded-full mt-1.5 flex-shrink-0 ${colors.dot}`} />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-gray-800 leading-tight">{poi.name}</p>
                        {poi.short_blurb && (
                          <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{poi.short_blurb}</p>
                        )}
                      </div>
                    </div>
                    {poi.map_url && (
                      <a
                        href={poi.map_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={e => e.stopPropagation()}
                        className="flex-shrink-0 flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 font-medium mt-0.5"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Maps</span>
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}