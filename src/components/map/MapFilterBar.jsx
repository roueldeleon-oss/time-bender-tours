import { Button } from '@/components/ui/button';
import { Utensils, Landmark, Moon, LayoutGrid } from 'lucide-react';
import { useLanguage } from '@/components/context/LanguageContext';
import { getTranslations } from '@/components/translations/translations';

export default function MapFilterBar({ activeFilter, onFilterChange }) {
  const { language } = useLanguage();
  const t = getTranslations(language);

  const FILTERS = [
    { id: 'all',       label: t.filterAll || 'All',       icon: LayoutGrid, color: 'bg-gray-600' },
    { id: 'food',      label: t.filterFood || 'Food',      icon: Utensils,   color: 'bg-orange-500' },
    { id: 'history',   label: t.filterHistory || 'History', icon: Landmark,  color: 'bg-amber-700' },
    { id: 'nightlife', label: t.filterNightlife || 'Nightlife', icon: Moon,  color: 'bg-purple-600' },
  ];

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