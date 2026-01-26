import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Star, X } from 'lucide-react';

const availableTags = [
  { id: 'great_spot', label: '📍 Great Spot', emoji: '📍' },
  { id: 'photogenic', label: '📸 Photogenic', emoji: '📸' },
  { id: 'hidden_gem', label: '💎 Hidden Gem', emoji: '💎' },
  { id: 'accessible', label: '♿ Accessible', emoji: '♿' },
  { id: 'family_friendly', label: '👨‍👩‍👧‍👦 Family Friendly', emoji: '👨‍👩‍👧‍👦' },
  { id: 'romantic', label: '💕 Romantic', emoji: '💕' },
  { id: 'good_food', label: '🍽️ Good Food', emoji: '🍽️' },
  { id: 'crowded', label: '👥 Crowded', emoji: '👥' },
  { id: 'peaceful', label: '🧘 Peaceful', emoji: '🧘' },
  { id: 'must_visit', label: '⭐ Must Visit', emoji: '⭐' }
];

export default function POIReviewModal({ poi, onClose, existingRating }) {
  const [rating, setRating] = useState(existingRating?.overall_rating || 0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [selectedTags, setSelectedTags] = useState(existingRating?.tags || []);
  const [reviewText, setReviewText] = useState(existingRating?.review_text || '');
  const [user, setUser] = useState(null);

  const queryClient = useQueryClient();

  useState(() => {
    base44.auth.me().then(setUser).catch(() => setUser(null));
  }, []);

  const submitRating = useMutation({
    mutationFn: async () => {
      if (!user) {
        await base44.auth.redirectToLogin();
        return;
      }

      const ratingData = {
        poi_id: poi.poi_id,
        user_email: user.email,
        overall_rating: rating,
        tags: selectedTags,
        review_text: reviewText,
        visited_date: new Date().toISOString().split('T')[0]
      };

      if (existingRating) {
        return await base44.entities.POIRating.update(existingRating.id, ratingData);
      } else {
        return await base44.entities.POIRating.create(ratingData);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['poiRatings', poi.poi_id]);
      onClose();
    }
  });

  const toggleTag = (tagId) => {
    setSelectedTags(prev =>
      prev.includes(tagId) ? prev.filter(t => t !== tagId) : [...prev, tagId]
    );
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <div className="flex items-start justify-between">
            <CardTitle>Rate {poi.name}</CardTitle>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Star Rating */}
          <div className="text-center">
            <p className="text-sm text-gray-600 mb-2">Tap to rate</p>
            <div className="flex justify-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onMouseEnter={() => setHoveredRating(star)}
                  onMouseLeave={() => setHoveredRating(0)}
                  onClick={() => setRating(star)}
                  className="transition-transform hover:scale-110"
                >
                  <Star
                    className={`w-10 h-10 ${
                      star <= (hoveredRating || rating)
                        ? 'fill-yellow-400 text-yellow-400'
                        : 'text-gray-300'
                    }`}
                  />
                </button>
              ))}
            </div>
            {rating > 0 && (
              <p className="text-sm text-gray-600 mt-2">
                {rating === 5 ? 'Amazing!' : rating === 4 ? 'Great!' : rating === 3 ? 'Good' : rating === 2 ? 'Okay' : 'Not great'}
              </p>
            )}
          </div>

          {/* Tags */}
          <div>
            <label className="text-sm font-semibold text-gray-700 mb-2 block">
              What did you think? (select all that apply)
            </label>
            <div className="flex flex-wrap gap-2">
              {availableTags.map((tag) => (
                <button
                  key={tag.id}
                  onClick={() => toggleTag(tag.id)}
                  className={`px-3 py-1.5 rounded-full text-sm transition-all ${
                    selectedTags.includes(tag.id)
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {tag.label}
                </button>
              ))}
            </div>
          </div>

          {/* Review Text */}
          <div>
            <label className="text-sm font-semibold text-gray-700 mb-2 block">
              Share your experience (optional)
            </label>
            <Textarea
              placeholder="What made this spot special? Any tips for others?"
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              rows={4}
            />
          </div>

          {/* Submit */}
          <div className="flex gap-2">
            <Button
              onClick={onClose}
              variant="outline"
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={() => submitRating.mutate()}
              disabled={rating === 0 || submitRating.isPending}
              className="flex-1 bg-indigo-600"
            >
              {submitRating.isPending ? 'Submitting...' : existingRating ? 'Update Review' : 'Submit Review'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}