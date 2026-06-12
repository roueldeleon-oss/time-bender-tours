import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { X } from 'lucide-react';

export default function AddItineraryItemModal({ itineraryId, day, onClose }) {
  const [itemType, setItemType] = useState('custom_stop');
  const [selectedTourId, setSelectedTourId] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    location: '',
    start_time: '',
    duration_minutes: 60,
    cost: '',
    notes: '',
    booking_url: ''
  });

  const queryClient = useQueryClient();

  const { data: tours = [] } = useQuery({
    queryKey: ['tours'],
    queryFn: () => base44.entities.Tour.list(),
    initialData: []
  });

  const { data: existingItems = [] } = useQuery({
    queryKey: ['itineraryItems', itineraryId],
    queryFn: () => base44.entities.ItineraryItem.filter({ itinerary_id: itineraryId }),
    enabled: !!itineraryId
  });

  const addItemMutation = useMutation({
    mutationFn: async (data) => {
      const itemsOnDay = existingItems.filter(i => i.day_number === day);
      const nextOrder = itemsOnDay.length > 0 
        ? Math.max(...itemsOnDay.map(i => i.order)) + 1 
        : 1;

      return await base44.entities.ItineraryItem.create({
        ...data,
        itinerary_id: itineraryId,
        day_number: day,
        order: nextOrder
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['itineraryItems'] });
      onClose();
    }
  });

  useEffect(() => {
    if (itemType === 'tour' && selectedTourId) {
      const tour = tours.find(t => t.id === selectedTourId);
      if (tour) {
        setFormData(prev => ({
          ...prev,
          title: tour.title,
          description: tour.description,
          duration_minutes: 120
        }));
      }
    }
  }, [selectedTourId, itemType, tours]);

  const handleSubmit = () => {
    if (!formData.title) {
      alert('Please add a title');
      return;
    }

    addItemMutation.mutate({
      item_type: itemType,
      tour_id: itemType === 'tour' ? selectedTourId : null,
      ...formData,
      cost: formData.cost === '' ? 0 : Number(formData.cost)
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <Card className="max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Add Item to Day {day}</CardTitle>
            <button onClick={onClose}>
              <X className="w-5 h-5" />
            </button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-2 block">Item Type</label>
            <Select value={itemType} onValueChange={setItemType}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="tour">🎯 Tour</SelectItem>
                <SelectItem value="custom_stop">📍 Custom Stop</SelectItem>
                <SelectItem value="meal">🍽️ Meal</SelectItem>
                <SelectItem value="accommodation">🏨 Accommodation</SelectItem>
                <SelectItem value="note">📝 Note</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {itemType === 'tour' && (
            <div>
              <label className="text-sm font-medium mb-2 block">Select Tour</label>
              <Select value={selectedTourId} onValueChange={setSelectedTourId}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a tour" />
                </SelectTrigger>
                <SelectContent>
                  {tours.map(tour => (
                    <SelectItem key={tour.id} value={tour.id}>
                      {tour.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <Input
            placeholder="Title"
            value={formData.title}
            onChange={(e) => setFormData({...formData, title: e.target.value})}
          />

          <Textarea
            placeholder="Description"
            value={formData.description}
            onChange={(e) => setFormData({...formData, description: e.target.value})}
            rows={2}
          />

          <div className="grid md:grid-cols-2 gap-4">
            <Input
              placeholder="Location"
              value={formData.location}
              onChange={(e) => setFormData({...formData, location: e.target.value})}
            />
            <Input
              type="time"
              placeholder="Start time"
              value={formData.start_time}
              onChange={(e) => setFormData({...formData, start_time: e.target.value})}
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-gray-600 mb-1 block">Duration (min)</label>
              <Input
                type="number"
                value={formData.duration_minutes}
                onChange={(e) => setFormData({...formData, duration_minutes: Number(e.target.value)})}
              />
            </div>
            <div>
              <label className="text-sm text-gray-600 mb-1 block">Cost ($)</label>
              <Input
                type="number"
                placeholder="0"
                value={formData.cost}
                onChange={(e) => setFormData({...formData, cost: e.target.value})}
              />
            </div>
          </div>

          <Input
            placeholder="Booking URL (optional)"
            value={formData.booking_url}
            onChange={(e) => setFormData({...formData, booking_url: e.target.value})}
          />

          <Textarea
            placeholder="Additional notes..."
            value={formData.notes}
            onChange={(e) => setFormData({...formData, notes: e.target.value})}
            rows={2}
          />

          <div className="flex gap-2">
            <Button onClick={onClose} variant="outline" className="flex-1">
              Cancel
            </Button>
            <Button 
              onClick={handleSubmit} 
              disabled={addItemMutation.isPending}
              className="flex-1"
            >
              {addItemMutation.isPending ? 'Adding...' : 'Add Item'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}