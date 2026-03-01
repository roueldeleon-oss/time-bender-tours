import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';

export default function MapLayerToggle({ layers, onToggle }) {
  return (
    <div className="bg-white rounded-xl shadow-md p-3 space-y-2 min-w-[180px]">
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Map Layers</p>
      {layers.map(layer => (
        <div key={layer.id} className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div
              className="w-3 h-3 rounded-full flex-shrink-0"
              style={{ backgroundColor: layer.color }}
            />
            <Label className="text-sm text-gray-700 cursor-pointer">{layer.label}</Label>
          </div>
          <Switch
            checked={layer.visible}
            onCheckedChange={() => onToggle(layer.id)}
          />
        </div>
      ))}
    </div>
  );
}