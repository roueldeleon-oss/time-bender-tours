import { useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Trash2, MapPin, Clock, DollarSign, CheckCircle, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function ItineraryDayView({ day, items, onAddItem, itineraryId }) {
  const queryClient = useQueryClient();

  const deleteItemMutation = useMutation({
    mutationFn: (itemId) => base44.entities.ItineraryItem.delete(itemId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['itineraryItems'] });
    }
  });

  const toggleCompletedMutation = useMutation({
    mutationFn: ({ itemId, completed }) => 
      base44.entities.ItineraryItem.update(itemId, { completed }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['itineraryItems'] });
    }
  });

  const itemTypeIcons = {
    tour: '🎯',
    custom_stop: '📍',
    meal: '🍽️',
    accommodation: '🏨',
    note: '📝'
  };

  const itemTypeColors = {
    tour: 'bg-indigo-100 text-indigo-700',
    custom_stop: 'bg-blue-100 text-blue-700',
    meal: 'bg-orange-100 text-orange-700',
    accommodation: 'bg-purple-100 text-purple-700',
    note: 'bg-gray-100 text-gray-700'
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Day {day}</h2>
        <Button onClick={onAddItem}>
          <Plus className="w-4 h-4 mr-2" />
          Add Item
        </Button>
      </div>

      {items.length === 0 ? (
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-gray-600 mb-4">No activities planned for this day yet</p>
            <Button onClick={onAddItem} variant="outline">
              <Plus className="w-4 h-4 mr-2" />
              Add First Item
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {items.map((item, idx) => (
            <Card 
              key={item.id}
              className={`${item.completed ? 'opacity-60 bg-green-50' : ''} hover:shadow-md transition-shadow`}
            >
              <CardContent className="pt-4">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg ${
                      item.completed ? 'bg-green-100' : 'bg-gray-100'
                    }`}>
                      {item.completed ? '✓' : idx + 1}
                    </div>
                  </div>

                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className={`text-lg font-bold ${item.completed ? 'line-through' : ''}`}>
                            {item.title}
                          </h3>
                          <Badge className={itemTypeColors[item.item_type]}>
                            {itemTypeIcons[item.item_type]} {item.item_type.replace('_', ' ')}
                          </Badge>
                        </div>
                        {item.description && (
                          <p className="text-sm text-gray-600">{item.description}</p>
                        )}
                      </div>
                      <div className="flex gap-1">
                        <button
                          onClick={() => toggleCompletedMutation.mutate({
                            itemId: item.id,
                            completed: !item.completed
                          })}
                          className="text-green-600 hover:text-green-700 p-2"
                        >
                          <CheckCircle className={`w-5 h-5 ${item.completed ? 'fill-green-600' : ''}`} />
                        </button>
                        <button
                          onClick={() => deleteItemMutation.mutate(item.id)}
                          className="text-red-600 hover:text-red-700 p-2"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-3 text-sm text-gray-600">
                      {item.start_time && (
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {item.start_time}
                        </div>
                      )}
                      {item.duration_minutes && (
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {item.duration_minutes} min
                        </div>
                      )}
                      {item.location && (
                        <div className="flex items-center gap-1">
                          <MapPin className="w-4 h-4" />
                          {item.location}
                        </div>
                      )}
                      {item.cost > 0 && (
                        <div className="flex items-center gap-1">
                          <DollarSign className="w-4 h-4" />
                          ${item.cost}
                        </div>
                      )}
                    </div>

                    {item.notes && (
                      <p className="text-xs text-gray-500 mt-2 italic">{item.notes}</p>
                    )}

                    {item.tour_id && (
                      <Link to={createPageUrl(`TourExperience?tour_id=${item.tour_id}`)}>
                        <Button size="sm" variant="outline" className="mt-2">
                          <ExternalLink className="w-3 h-3 mr-1" />
                          View Tour
                        </Button>
                      </Link>
                    )}

                    {item.booking_url && (
                      <a href={item.booking_url} target="_blank" rel="noopener noreferrer">
                        <Button size="sm" variant="outline" className="mt-2 ml-2">
                          <ExternalLink className="w-3 h-3 mr-1" />
                          Booking Link
                        </Button>
                      </a>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}