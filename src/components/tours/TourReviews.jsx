import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Star, ThumbsUp, User } from 'lucide-react';
import { format } from 'date-fns';

const availableTags = {
  great_locations: { label: 'Great Locations', emoji: '📍' },
  accessible: { label: 'Accessible', emoji: '♿' },
  unique: { label: 'Unique', emoji: '✨' },
  good_photos: { label: 'Good Photos', emoji: '📸' },
  informative: { label: 'Informative', emoji: '📚' },
  family_friendly: { label: 'Family Friendly', emoji: '👨‍👩‍👧‍👦' },
  romantic: { label: 'Romantic', emoji: '💕' },
  hidden_gems: { label: 'Hidden Gems', emoji: '💎' },
  well_organized: { label: 'Well Organized', emoji: '📋' },
  great_food: { label: 'Great Food', emoji: '🍽️' }
};

export default function TourReviews({ tourId, compact = false }) {
  const [filter, setFilter] = useState('all');
  const [helpfulReviews, setHelpfulReviews] = useState({});

  const { data: reviews = [], isLoading } = useQuery({
    queryKey: ['tourReviews', tourId],
    queryFn: async () => {
      const allReviews = await base44.entities.TourRating.filter({ 
        tour_id: tourId,
        completed: true
      });
      return allReviews.sort((a, b) => new Date(b.created_date) - new Date(a.created_date));
    },
    enabled: !!tourId,
    initialData: []
  });

  const filteredReviews = reviews.filter(review => {
    if (filter === 'all') return true;
    if (filter === '5star') return review.overall_rating === 5;
    if (filter === '4star') return review.overall_rating === 4;
    if (filter === '3below') return review.overall_rating <= 3;
    return true;
  });

  const displayReviews = compact ? filteredReviews.slice(0, 3) : filteredReviews;

  const markHelpful = (reviewId) => {
    setHelpfulReviews(prev => ({
      ...prev,
      [reviewId]: (prev[reviewId] || 0) + 1
    }));
  };

  if (isLoading) {
    return (
      <Card className="neumorphic-card">
        <CardContent className="pt-6 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto"></div>
        </CardContent>
      </Card>
    );
  }

  if (reviews.length === 0) {
    return (
      <Card className="neumorphic-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Star className="w-5 h-5 text-yellow-500" />
            Reviews
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-600 text-center">No reviews yet. Be the first to share your experience!</p>
        </CardContent>
      </Card>
    );
  }

  const avgRating = reviews.reduce((sum, r) => sum + r.overall_rating, 0) / reviews.length;
  const ratingCounts = {
    5: reviews.filter(r => r.overall_rating === 5).length,
    4: reviews.filter(r => r.overall_rating === 4).length,
    3: reviews.filter(r => r.overall_rating === 3).length,
    2: reviews.filter(r => r.overall_rating === 2).length,
    1: reviews.filter(r => r.overall_rating === 1).length
  };

  return (
    <Card className="neumorphic-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Star className="w-5 h-5 text-yellow-500" />
          Reviews ({reviews.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Rating Summary */}
        <div className="bg-gradient-to-r from-yellow-50 to-orange-50 p-4 rounded-lg">
          <div className="flex items-center gap-4">
            <div className="text-center">
              <div className="text-4xl font-bold text-gray-900">{avgRating.toFixed(1)}</div>
              <div className="flex items-center gap-1 mt-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`w-4 h-4 ${
                      star <= Math.round(avgRating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
                    }`}
                  />
                ))}
              </div>
              <p className="text-xs text-gray-600 mt-1">{reviews.length} reviews</p>
            </div>
            
            <div className="flex-1 space-y-1">
              {[5, 4, 3, 2, 1].map((rating) => (
                <div key={rating} className="flex items-center gap-2 text-xs">
                  <span className="w-12">{rating} stars</span>
                  <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-yellow-400"
                      style={{ width: `${(ratingCounts[rating] / reviews.length) * 100}%` }}
                    />
                  </div>
                  <span className="w-8 text-right text-gray-600">{ratingCounts[rating]}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Filters */}
        {!compact && (
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant={filter === 'all' ? 'default' : 'outline'}
              onClick={() => setFilter('all')}
            >
              All Reviews
            </Button>
            <Button
              size="sm"
              variant={filter === '5star' ? 'default' : 'outline'}
              onClick={() => setFilter('5star')}
            >
              5 Stars ({ratingCounts[5]})
            </Button>
            <Button
              size="sm"
              variant={filter === '4star' ? 'default' : 'outline'}
              onClick={() => setFilter('4star')}
            >
              4 Stars ({ratingCounts[4]})
            </Button>
            <Button
              size="sm"
              variant={filter === '3below' ? 'default' : 'outline'}
              onClick={() => setFilter('3below')}
            >
              3 Stars & Below ({ratingCounts[3] + ratingCounts[2] + ratingCounts[1]})
            </Button>
          </div>
        )}

        {/* Individual Reviews */}
        <div className="space-y-3">
          {displayReviews.map((review) => (
            <div key={review.id} className="bg-white border rounded-lg p-4">
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
                    <User className="w-4 h-4 text-indigo-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-gray-900">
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
                      className={`w-4 h-4 ${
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
                <p className="text-sm text-gray-700 mb-2">{review.review_text}</p>
              )}

              <div className="flex items-center gap-2 pt-2 border-t">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => markHelpful(review.id)}
                  className="text-xs"
                >
                  <ThumbsUp className="w-3 h-3 mr-1" />
                  Helpful {helpfulReviews[review.id] ? `(${helpfulReviews[review.id]})` : ''}
                </Button>
              </div>
            </div>
          ))}
        </div>

        {compact && reviews.length > 3 && (
          <p className="text-center text-sm text-gray-600">
            + {reviews.length - 3} more reviews
          </p>
        )}
      </CardContent>
    </Card>
  );
}