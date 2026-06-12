import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Calendar, Plus, Save, Share2, MapPin, Clock, DollarSign, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import ItineraryDayView from '../components/itinerary/ItineraryDayView';
import AddItineraryItemModal from '../components/itinerary/AddItineraryItemModal';

export default function ItineraryBuilder() {
  const urlParams = new URLSearchParams(window.location.search);
  const itineraryId = urlParams.get('id');
  
  const [user, setUser] = useState(null);
  const [isEditing, setIsEditing] = useState(!itineraryId);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedDay, setSelectedDay] = useState(1);
  const [itineraryData, setItineraryData] = useState({
    title: '',
    description: '',
    start_date: '',
    end_date: '',
    total_days: 1,
    estimated_budget: '',
    notes: '',
    tags: []
  });

  const queryClient = useQueryClient();

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => setUser(null));
  }, []);

  const { data: itinerary, isLoading } = useQuery({
    queryKey: ['itinerary', itineraryId],
    queryFn: async () => {
      const results = await base44.entities.UserItinerary.filter({ id: itineraryId });
      return results[0];
    },
    enabled: !!itineraryId
  });

  const { data: items = [] } = useQuery({
    queryKey: ['itineraryItems', itineraryId],
    queryFn: () => base44.entities.ItineraryItem.filter({ itinerary_id: itineraryId }),
    enabled: !!itineraryId
  });

  useEffect(() => {
    if (itinerary) {
      setItineraryData({
        title: itinerary.title,
        description: itinerary.description || '',
        start_date: itinerary.start_date || '',
        end_date: itinerary.end_date || '',
        total_days: itinerary.total_days || 1,
        estimated_budget: itinerary.estimated_budget || '',
        notes: itinerary.notes || '',
        tags: itinerary.tags || []
      });
    }
  }, [itinerary]);

  const saveItineraryMutation = useMutation({
    mutationFn: async (data) => {
      if (itineraryId) {
        return await base44.entities.UserItinerary.update(itineraryId, data);
      } else {
        return await base44.entities.UserItinerary.create({
          ...data,
          user_email: user.email,
          share_code: Math.random().toString(36).substring(2, 8).toUpperCase()
        });
      }
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['itinerary'] });
      setIsEditing(false);
      if (!itineraryId) {
        window.location.href = createPageUrl(`ItineraryBuilder?id=${data.id}`);
      }
    }
  });

  const handleSave = () => {
    if (!itineraryData.title) {
      alert('Please add a title');
      return;
    }
    saveItineraryMutation.mutate({
      ...itineraryData,
      estimated_budget: itineraryData.estimated_budget === '' ? 0 : Number(itineraryData.estimated_budget)
    });
  };

  const handleDateChange = (field, value) => {
    const newData = { ...itineraryData, [field]: value };
    
    if (newData.start_date && newData.end_date) {
      const start = new Date(newData.start_date);
      const end = new Date(newData.end_date);
      const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
      newData.total_days = Math.max(1, days);
    }
    
    setItineraryData(newData);
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-6">
        <Card>
          <CardContent className="pt-6 text-center">
            <h2 className="text-2xl font-bold mb-4">Login Required</h2>
            <Button onClick={() => base44.auth.redirectToLogin()}>Login</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  const itemsByDay = items.reduce((acc, item) => {
    if (!acc[item.day_number]) acc[item.day_number] = [];
    acc[item.day_number].push(item);
    return acc;
  }, {});

  Object.keys(itemsByDay).forEach(day => {
    itemsByDay[day].sort((a, b) => a.order - b.order);
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {itineraryId ? (isEditing ? 'Edit Itinerary' : itineraryData.title) : 'Create Itinerary'}
            </h1>
            <p className="text-gray-600">Plan your perfect Atlanta trip</p>
          </div>
          {itineraryId && (
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => setIsEditing(!isEditing)}
              >
                {isEditing ? 'Cancel' : 'Edit Details'}
              </Button>
              <Button variant="outline">
                <Share2 className="w-4 h-4 mr-2" />
                Share
              </Button>
            </div>
          )}
        </div>

        {/* Itinerary Details */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Trip Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {isEditing ? (
              <>
                <Input
                  placeholder="Trip Title (e.g., Atlanta Weekend Getaway)"
                  value={itineraryData.title}
                  onChange={(e) => setItineraryData({...itineraryData, title: e.target.value})}
                />
                <Textarea
                  placeholder="Description..."
                  value={itineraryData.description}
                  onChange={(e) => setItineraryData({...itineraryData, description: e.target.value})}
                  rows={2}
                />
                <div className="grid md:grid-cols-3 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-1 block">Start Date</label>
                    <Input
                      type="date"
                      value={itineraryData.start_date}
                      onChange={(e) => handleDateChange('start_date', e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-1 block">End Date</label>
                    <Input
                      type="date"
                      value={itineraryData.end_date}
                      onChange={(e) => handleDateChange('end_date', e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-1 block">Budget ($)</label>
                    <Input
                      type="number"
                      placeholder="0"
                      value={itineraryData.estimated_budget}
                      onChange={(e) => setItineraryData({...itineraryData, estimated_budget: e.target.value})}
                    />
                  </div>
                </div>
                <Button onClick={handleSave} disabled={saveItineraryMutation.isPending}>
                  <Save className="w-4 h-4 mr-2" />
                  {saveItineraryMutation.isPending ? 'Saving...' : 'Save Details'}
                </Button>
              </>
            ) : (
              <>
                <p className="text-gray-700">{itineraryData.description || 'No description'}</p>
                <div className="flex flex-wrap gap-3">
                  {itineraryData.start_date && (
                    <Badge className="bg-blue-100 text-blue-700">
                      <Calendar className="w-3 h-3 mr-1" />
                      {itineraryData.start_date} to {itineraryData.end_date}
                    </Badge>
                  )}
                  <Badge className="bg-green-100 text-green-700">
                    {itineraryData.total_days} {itineraryData.total_days === 1 ? 'day' : 'days'}
                  </Badge>
                  {itineraryData.estimated_budget > 0 && (
                    <Badge className="bg-purple-100 text-purple-700">
                      <DollarSign className="w-3 h-3 mr-1" />
                      ${itineraryData.estimated_budget} budget
                    </Badge>
                  )}
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Day Tabs */}
        {itineraryId && (
          <>
            <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
              {[...Array(itineraryData.total_days)].map((_, idx) => (
                <Button
                  key={idx}
                  variant={selectedDay === idx + 1 ? 'default' : 'outline'}
                  onClick={() => setSelectedDay(idx + 1)}
                  className="whitespace-nowrap"
                >
                  Day {idx + 1}
                </Button>
              ))}
            </div>

            {/* Day Content */}
            <ItineraryDayView
              day={selectedDay}
              items={itemsByDay[selectedDay] || []}
              onAddItem={() => setShowAddModal(true)}
              itineraryId={itineraryId}
            />
          </>
        )}

        {/* Add Item Modal */}
        {showAddModal && (
          <AddItineraryItemModal
            itineraryId={itineraryId}
            day={selectedDay}
            onClose={() => setShowAddModal(false)}
          />
        )}

        {/* Quick Actions */}
        {!itineraryId && (
          <Card className="bg-blue-50">
            <CardContent className="pt-6 text-center">
              <p className="text-gray-700 mb-4">
                Create your itinerary to start adding tours, activities, and custom stops
              </p>
              <Button onClick={handleSave} disabled={!itineraryData.title}>
                Create Itinerary
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}