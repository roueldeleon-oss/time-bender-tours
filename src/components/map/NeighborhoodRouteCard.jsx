import { Badge } from '@/components/ui/badge';
import { Clock, MapPin, ChevronRight, Utensils, Landmark, Moon } from 'lucide-react';

const typeConfig = {
  food:      { label: 'Food',     color: 'bg-orange-500', icon: Utensils },
  history:   { label: 'History',  color: 'bg-amber-700',  icon: Landmark },
  nightlife: { label: 'Nightlife',color: 'bg-purple-600', icon: Moon },
};

export default function NeighborhoodRouteCard({ route, isSelected, onClick }) {
  const config = typeConfig[route.route_type] || typeConfig.history;
  const Icon = config.icon;

  return (
    <div
      onClick={onClick}
      className={`flex-shrink-0 w-56 rounded-xl overflow-hidden cursor-pointer transition-all shadow-md hover:shadow-lg ${
        isSelected ? 'ring-2 ring-indigo-500 scale-[1.02]' : 'bg-white'
      }`}
    >
      {route.hero_image_url ? (
        <img
          src={route.hero_image_url}
          alt={route.title}
          className="w-full h-28 object-cover"
          onError={e => { e.target.style.display = 'none'; }}
        />
      ) : (
        <div className={`w-full h-28 ${config.color} flex items-center justify-center`}>
          <Icon className="w-10 h-10 text-white opacity-60" />
        </div>
      )}
      <div className="p-3">
        <div className="flex items-center gap-2 mb-1">
          <Badge className={`${config.color} text-white text-xs`}>{config.label}</Badge>
        </div>
        <h4 className="font-bold text-gray-900 text-sm leading-tight mb-1">{route.title}</h4>
        {route.summary && (
          <p className="text-xs text-gray-500 line-clamp-2 mb-2">{route.summary}</p>
        )}
        <div className="flex items-center gap-3 text-xs text-gray-500">
          {route.est_duration_text && (
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" /> {route.est_duration_text}
            </span>
          )}
          {route.est_distance_text && (
            <span className="flex items-center gap-1">
              <MapPin className="w-3 h-3" /> {route.est_distance_text}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}