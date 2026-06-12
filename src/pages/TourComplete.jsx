import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { CheckCircle, Star, Share2, ArrowLeft, Video, Trophy } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { motion } from 'framer-motion';
import AISocialPostGenerator from '../components/social/AISocialPostGenerator';
import AchievementUnlockModal from '../components/gamification/AchievementUnlockModal';
import { awardTourCompletion, awardPoints } from '../components/utils/gamification';

const availableTags = [
  { id: 'great_locations', label: 'Great Locations', emoji: '📍' },
  { id: 'accessible', label: 'Accessible', emoji: '♿' },
  { id: 'unique', label: 'Unique', emoji: '✨' },
  { id: 'good_photos', label: 'Good Photos', emoji: '📸' },
  { id: 'informative', label: 'Informative', emoji: '📚' },
  { id: 'family_friendly', label: 'Family Friendly', emoji: '👨‍👩‍👧‍👦' },
  { id: 'romantic', label: 'Romantic', emoji: '💕' },
  { id: 'hidden_gems', label: 'Hidden Gems', emoji: '💎' },
  { id: 'well_organized', label: 'Well Organized', emoji: '📋' },
  { id: 'great_food', label: 'Great Food', emoji: '🍽️' }
];

export default function TourCompletePage() {
  const urlParams = new URLSearchParams(window.location.search);
  const tourId = urlParams.get('tour_id');
  
  const [user, setUser] = useState(null);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [selectedTags, setSelectedTags] = useState([]);
  const [reviewText, setReviewText] = useState('');
  const [hasRated, setHasRated] = useState(false);
  const [unlockedAchievements, setUnlockedAchievements] = useState([]);
  const [currentAchievement, setCurrentAchievement] = useState(null);
  const [completionAwarded, setCompletionAwarded] = useState(false);
  const queryClient = useQueryClient();

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => setUser(null));
  }, []);

  // Award tour completion once when the page loads with a valid tour
  useEffect(() => {
    if (user?.email && tourId && !completionAwarded) {
      setCompletionAwarded(true);
      awardTourCompletion(user.email, { distance: 0 }).then((achievements) => {
        if (achievements && achievements.length > 0) {
          setUnlockedAchievements(achievements);
          setCurrentAchievement(achievements[0]);
        }
        queryClient.invalidateQueries({ queryKey: ['userProgress', user.email] });
      });
    }
  }, [user, tourId, completionAwarded]);

  const { data: tour, isLoading } = useQuery({
    queryKey: ['tour', tourId],
    queryFn: async () => {
      const tours = await base44.entities.Tour.filter({ id: tourId });
      return tours[0];
    },
    enabled: !!tourId
  });

  const { data: existingRating } = useQuery({
    queryKey: ['userTourRating', tourId, user?.email],
    queryFn: async () => {
      const ratings = await base44.entities.TourRating.filter({
        tour_id: tourId,
        user_email: user.email
      });
      return ratings[0];
    },
    enabled: !!tourId && !!user
  });

  useEffect(() => {
    if (existingRating) {
      setRating(existingRating.overall_rating);
      setSelectedTags(existingRating.tags || []);
      setReviewText(existingRating.review_text || '');
      setHasRated(true);
    }
  }, [existingRating]);

  const submitRatingMutation = useMutation({
    mutationFn: async (ratingData) => {
      // Create or update rating
      if (existingRating) {
        await base44.entities.TourRating.update(existingRating.id, ratingData);
      } else {
        await base44.entities.TourRating.create(ratingData);
      }

      // Recalculate tour's average rating and tags
      const allRatings = await base44.entities.TourRating.filter({ tour_id: tourId });
      const avgRating = allRatings.reduce((sum, r) => sum + r.overall_rating, 0) / allRatings.length;
      
      // Count tag occurrences
      const tagCounts = {};
      allRatings.forEach(r => {
        (r.tags || []).forEach(tag => {
          tagCounts[tag] = (tagCounts[tag] || 0) + 1;
        });
      });

      // Update tour with aggregate data
      await base44.entities.Tour.update(tourId, {
        average_rating: Math.round(avgRating * 10) / 10,
        total_ratings: allRatings.length,
        popular_tags: tagCounts
      });

      // Audit event
      await base44.entities.AuditEvent.create({
        event_name: 'tour_rated',
        user_email: user.email,
        properties: {
          tour_id: tourId,
          rating: ratingData.overall_rating,
          tags: ratingData.tags
        }
      });

      // Award review points
      if (user?.email) {
        await awardPoints(user.email, 25, 'review_written');
        queryClient.invalidateQueries({ queryKey: ['userProgress', user.email] });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tour', tourId] });
      queryClient.invalidateQueries({ queryKey: ['userTourRating'] });
      setHasRated(true);
    }
  });

  const handleSubmitRating = () => {
    if (rating === 0) {
      alert('Please select a star rating');
      return;
    }

    submitRatingMutation.mutate({
      tour_id: tourId,
      user_email: user.email,
      overall_rating: rating,
      tags: selectedTags,
      review_text: reviewText,
      completed: true
    });
  };

  const toggleTag = (tagId) => {
    setSelectedTags(prev =>
      prev.includes(tagId)
        ? prev.filter(t => t !== tagId)
        : [...prev, tagId]
    );
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: tour.title,
        text: `Check out this tour on Time Bender Tours: ${tour.title}`,
        url: window.location.href
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Link copied to clipboard!');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!tour) {
    // For tours that don't have a Tour entity record yet (like neighborhoods), create a lightweight experience
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
        <div className="max-w-3xl mx-auto">
          {/* Success Header */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center mb-8"
          >
            <div className="inline-block mb-4 p-6 bg-green-100 rounded-full">
              <CheckCircle className="w-16 h-16 text-green-600" />
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Tour Complete!</h1>
            <p className="text-xl text-gray-600">Thanks for exploring Atlanta with us!</p>
          </motion.div>

          <Card className="mb-6">
            <CardContent className="pt-6 text-center">
              <p className="text-gray-700 mb-6">
                We're still building out our rating system for all tours. For now, we'd love to hear your feedback!
              </p>
              <div className="grid md:grid-cols-2 gap-4">
                <Link to={createPageUrl('ToursDiscovery')}>
                  <Button className="w-full py-6 border-2 border-indigo-600 text-indigo-700 bg-white hover:bg-indigo-50 font-semibold">
                    <ArrowLeft className="w-5 h-5 mr-2" />
                    Explore More Tours
                  </Button>
                </Link>
                <Button 
                  onClick={() => {
                    if (navigator.share) {
                      navigator.share({
                        title: 'Time Bender Tours',
                        text: 'Check out Time Bender Tours - discover Atlanta through AR-powered historical tours!',
                        url: window.location.origin
                      });
                    } else {
                      navigator.clipboard.writeText(window.location.origin);
                      alert('Link copied to clipboard!');
                    }
                  }}
                  className="w-full py-6 border-2 border-indigo-600 text-indigo-700 bg-white hover:bg-indigo-50 font-semibold"
                >
                  <Share2 className="w-5 h-5 mr-2" />
                  Share Time Bender Tours
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-3xl mx-auto">
        {/* Success Header */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center mb-8"
        >
          <div className="flex justify-center gap-4 mb-4">
            <div className="p-4 bg-green-100 rounded-full">
              <CheckCircle className="w-12 h-12 text-green-600" />
            </div>
            <div className="p-4 bg-yellow-100 rounded-full">
              <Trophy className="w-12 h-12 text-yellow-600" />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Tour Complete!</h1>
          <p className="text-xl text-gray-600">Great job exploring {tour.title}</p>
          <p className="text-lg text-indigo-600 font-semibold mt-2">+100 XP Earned!</p>
        </motion.div>

        {/* Rating Card */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-2xl">
              {hasRated ? 'Your Rating' : 'Rate Your Experience'}
            </CardTitle>
            <p className="text-gray-600">Help others discover great tours</p>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Star Rating */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">Overall Rating</label>
              <div className="flex gap-2 justify-center">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    className="transition-transform hover:scale-110"
                  >
                    <Star
                      className={`w-12 h-12 ${
                        star <= (hoverRating || rating)
                          ? 'fill-yellow-400 text-yellow-400'
                          : 'text-gray-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <p className="text-center text-gray-600 mt-2">
                {rating > 0 && (
                  <span className="font-semibold">
                    {rating === 1 && 'Poor'}
                    {rating === 2 && 'Fair'}
                    {rating === 3 && 'Good'}
                    {rating === 4 && 'Very Good'}
                    {rating === 5 && 'Excellent'}
                  </span>
                )}
              </p>
            </div>

            {/* Tags */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                What did you like? (Select all that apply)
              </label>
              <div className="flex flex-wrap gap-2">
                {availableTags.map((tag) => (
                  <button
                    key={tag.id}
                    onClick={() => toggleTag(tag.id)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                      selectedTags.includes(tag.id)
                        ? 'bg-indigo-600 text-white shadow-md'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    <span className="mr-1">{tag.emoji}</span>
                    {tag.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Review Text */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Share Your Experience (Optional)
              </label>
              <Textarea
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder="Tell others what made this tour special..."
                className="h-24"
                maxLength={500}
              />
              <p className="text-xs text-gray-500 mt-1">{reviewText.length}/500 characters</p>
            </div>

            {/* Submit and Keepsake Buttons */}
            <div className="space-y-3">
              <Link to={createPageUrl(`KeepsakeGenerator?tour_id=${tourId}`)}>
                <Button
                  variant="outline"
                  className="w-full py-6 text-lg border-2 border-indigo-600 text-indigo-600 hover:bg-indigo-50"
                >
                  <Video className="w-5 h-5 mr-2" />
                  Create Time-Capsule Keepsake
                </Button>
              </Link>
              
              <Button
                onClick={handleSubmitRating}
                disabled={rating === 0 || submitRatingMutation.isPending}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-6 text-lg"
              >
                {submitRatingMutation.isPending ? (
                  <>
                    <div className="animate-spin w-5 h-5 mr-2 border-2 border-white border-t-transparent rounded-full"></div>
                    Submitting...
                  </>
                ) : hasRated ? (
                  'Update Rating'
                ) : (
                  'Submit Rating'
                )}
              </Button>
            </div>

            {hasRated && (
              <p className="text-center text-sm text-green-600">
                ✓ Thank you for your feedback!
              </p>
            )}
          </CardContent>
        </Card>

        {/* AI Social Post Generator */}
        {hasRated && (
          <AISocialPostGenerator 
            tourData={{
              title: tour.title,
              description: tour.description,
              location: 'Atlanta, GA'
            }}
            userExperience={reviewText}
          />
        )}

        {/* Actions */}
        <div className="grid md:grid-cols-2 gap-4">
          <Link to={createPageUrl('ToursDiscovery')}>
            <Button className="w-full py-6 border-2 border-indigo-600 text-indigo-700 bg-white hover:bg-indigo-50 font-semibold">
              <ArrowLeft className="w-5 h-5 mr-2" />
              Explore More Tours
            </Button>
          </Link>
          <Button onClick={handleShare} className="w-full py-6">
            <Share2 className="w-5 h-5 mr-2" />
            Share This Tour
          </Button>
        </div>

        {/* Tour Creator Credit */}
        {tour.tour_type === 'user_created' && tour.creator_name && (
          <Card className="mt-6 bg-gradient-to-r from-purple-50 to-pink-50">
            <CardContent className="pt-6 text-center">
              <p className="text-gray-700">
                This tour was created by <strong>{tour.creator_name}</strong>
              </p>
              <p className="text-sm text-gray-600 mt-2">
                Community-created tours help everyone discover Atlanta
              </p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Achievement Unlock Modal */}
      {currentAchievement && (
        <AchievementUnlockModal
          achievement={currentAchievement}
          onClose={() => {
            const nextIndex = unlockedAchievements.indexOf(currentAchievement) + 1;
            if (nextIndex < unlockedAchievements.length) {
              setCurrentAchievement(unlockedAchievements[nextIndex]);
            } else {
              setCurrentAchievement(null);
            }
          }}
        />
      )}
    </div>
  );
}