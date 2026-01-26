import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Star, User, ThumbsUp } from 'lucide-react';
import { format } from 'date-fns';

const availableTags = {
  great_spot: { label: 'Great Spot', emoji: '📍' },
  photogenic: { label: 'Photogenic', emoji: '📸' },
  hidden_gem: { label: 'Hidden Gem', emoji: '💎' },
  accessible: { label: 'Accessible', emoji: '♿' },
  family_friendly: { label: 'Family Friendly', emoji: '👨‍👩‍👧‍👦' },
  romantic: { label: 'Romantic', emoji: '💕' },
  good_food: { label: 'Good Food', emoji: '🍽️' },
  crowded: { label: 'Crowded', emoji: '👥' },
  peaceful: { label: 'Peaceful', emoji: '🧘' },
  must_visit: { label: 'Must Visit', emoji: '⭐' }
};

export default function POIReviews({ poiId, compact = false }) {
  const [helpfulReviews, setHelpfulReviews] = useState({});

  const { data: reviews = [], isLoading } = useQuery({
    queryKey: ['poiRatings', poiId],
    queryFn: async () => {
      const allReviews = await base44.entities.POIRating.filter({ poi_id: poiId });
      return allReviews.sort((a, b) => new Date(b.created_date) - new Date(a.created_date));
    },
    enabled: !!poiId,
    initialData: []
  });

  const markHelpful = (reviewId) => {
    setHelpfulReviews(prev => ({
      ...prev,
      [reviewId]: (prev[reviewId] || 0) + 1
    }));
  };

  if (isLoading) return null;

  if (reviews.length === 0) {
    return (
      <p className="text-sm text-gray-500 text-center py-2">No reviews yet. Be the first!</p>
    );
  }

  const avgRating = reviews.reduce((sum, r) => sum + r.overall_rating, 0) / reviews.length;
  const displayReviews = compact ? reviews.slice(0, 2) : reviews;

  return (
    <div className="space-y-3">
      {/* Rating Summary */}
      <div className="flex items-center gap-2 text-sm">
        <div className="flex items-center gap-1">
          <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
          <span className="font-semibold">{avgRating.toFixed(1)}</span>
        </div>
        <span className="text-gray-500">({reviews.length} {reviews.length === 1 ? 'review' : 'reviews'})</span>
      </div>

      {/* Individual Reviews */}
      <div className="space-y-2">
        {displayReviews.map((review) => (
          <div key={review.id} className="bg-gray-50 rounded-lg p-3 text-sm">
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 bg-indigo-100 rounded-full flex items-center justify-center">
                  <User className="w-3 h-3 text-indigo-600" />
                </div>
                <div>
                  <p className="font-semibold text-xs text-gray-900">
                    {review.user_email.split('@')[0]}
                  </p>
                  <p className="text-xs text-gray-500">
                    {format(new Date(review.created_date), 'MMM d, yyyy')}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`w-3 h-3 ${
                      star <= review.overall_rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
                    }`}
                  />
                ))}
              </div>
            </div>

            {review.tags && review.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mb-2">
                {review.tags.map((tag) => {
                  const tagInfo = availableTags[tag];
                  return tagInfo ? (
                    <Badge key={tag} variant="outline" className="text-xs">
                      {tagInfo.emoji} {tagInfo.label}
                    </Badge>
                  ) : null;
                })}
              </div>
            )}

            {review.review_text && (
              <p className="text-xs text-gray-700 mb-2">{review.review_text}</p>
            )}

            <Button
              size="sm"
              variant="ghost"
              onClick={() => markHelpful(review.id)}
              className="text-xs h-6 px-2"
            >
              <ThumbsUp className="w-3 h-3 mr-1" />
              Helpful {helpfulReviews[review.id] ? `(${helpfulReviews[review.id]})` : ''}
            </Button>
          </div>
        ))}
      </div>

      {compact && reviews.length > 2 && (
        <p className="text-xs text-gray-500 text-center">+ {reviews.length - 2} more reviews</p>
      )}
    </div>
  );
}