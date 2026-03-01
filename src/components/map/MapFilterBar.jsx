import { Button } from '@/components/ui/button';
import { Utensils, Landmark, Moon, LayoutGrid } from 'lucide-react';

const FILTERS = [
  { id: 'all',      label: 'All',      icon: LayoutGrid, color: 'bg-gray-600' },
  { id: 'food',     label: 'Food',     icon: Utensils,   color: 'bg-orange-500' },
  { id: 'history',  label: 'History',  icon: Landmark,   color: 'bg-amber-700' },
  { id: 'nightlife',label: 'Nightlife',icon: Moon,       color: 'bg-purple-600' },
];

export default function MapFilterBar({ activeFilter, onFilterChange }) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
      {FILTERS.map(f => {
        const Icon = f.icon;
        const isActive = activeFilter === f.id;
        return (
          <Button
            key={f.id}
            onClick={() => onFilterChange(f.id)}
            className={`flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all ${
              isActive
                ? `${f.color} text-white shadow-md`
                : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            <Icon className="w-4 h-4" />
            {f.label}
          </Button>
        );
      })}
    </div>
  );
}