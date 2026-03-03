import { Button } from '@/components/ui/button';
import { Utensils, Landmark, Moon, LayoutGrid, Home } from 'lucide-react';
import { useLanguage } from '@/components/context/LanguageContext';
import { getTranslations } from '@/components/translations/translations';

export default function MapFilterBar({ activeFilters, onFilterChange }) {
  const { language } = useLanguage();
  const t = getTranslations(language);

  const FILTERS = [
    { id: 'all',          label: t.filterAll || 'All',           icon: LayoutGrid, color: 'bg-gray-600' },
    { id: 'food',         label: t.filterFood || 'Food',          icon: Utensils,   color: 'bg-orange-500' },
    { id: 'history',      label: t.filterHistory || 'History',    icon: Landmark,   color: 'bg-amber-700' },
    { id: 'nightlife',    label: t.filterNightlife || 'Nightlife', icon: Moon,       color: 'bg-purple-600' },
    { id: 'neighborhood', label: t.filterNeighborhood || 'Neighborhoods', icon: Home, color: 'bg-indigo-500' },
  ];

  const handleClick = (id) => {
    if (id === 'all') {
      onFilterChange(['all']);
      return;
    }

    // Remove 'all' when selecting a specific filter
    let current = activeFilters.filter(f => f !== 'all');

    if (current.includes(id)) {
      // Deselect — if nothing left, go back to 'all'
      current = current.filter(f => f !== id);
      onFilterChange(current.length === 0 ? ['all'] : current);
    } else {
      onFilterChange([...current, id]);
    }
  };

  return (
    <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
      {FILTERS.map(f => {
        const Icon = f.icon;
        const isActive = activeFilters.includes(f.id) || (f.id === 'all' && activeFilters.includes('all'));
        return (
          <Button
            key={f.id}
            onClick={() => handleClick(f.id)}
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