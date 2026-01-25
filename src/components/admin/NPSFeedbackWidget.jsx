import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { MessageSquare, ThumbsUp, ThumbsDown } from 'lucide-react';

export default function NPSFeedbackWidget() {
  const [showForm, setShowForm] = useState(false);
  const [score, setScore] = useState(null);
  const [comment, setComment] = useState('');
  const queryClient = useQueryClient();

  const { data: feedbacks = [] } = useQuery({
    queryKey: ['nps_feedback'],
    queryFn: async () => {
      const events = await base44.entities.AuditEvent.filter({ event_name: 'nps_feedback' });
      return events;
    },
    initialData: []
  });

  const submitFeedback = useMutation({
    mutationFn: async () => {
      await base44.entities.AuditEvent.create({
        event_name: 'nps_feedback',
        user_email: 'current_user@example.com',
        properties: { score, comment, timestamp: new Date().toISOString() }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['nps_feedback'] });
      setShowForm(false);
      setScore(null);
      setComment('');
      alert('Thank you for your feedback!');
    }
  });

  const avgScore = feedbacks.length > 0 
    ? (feedbacks.reduce((sum, f) => sum + (f.properties?.score || 0), 0) / feedbacks.length).toFixed(1)
    : 0;

  const promoters = feedbacks.filter(f => f.properties?.score >= 9).length;
  const detractors = feedbacks.filter(f => f.properties?.score <= 6).length;
  const nps = feedbacks.length > 0 ? (((promoters - detractors) / feedbacks.length) * 100).toFixed(0) : 0;

  return (
    <Card className="neumorphic-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5" />
          NPS & User Feedback
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid md:grid-cols-3 gap-4 mb-6">
          <div className="bg-indigo-50 p-4 rounded-lg text-center">
            <p className="text-sm text-gray-600">NPS Score</p>
            <p className="text-3xl font-bold text-indigo-600">{nps}</p>
          </div>
          <div className="bg-green-50 p-4 rounded-lg text-center">
            <p className="text-sm text-gray-600">Promoters</p>
            <p className="text-3xl font-bold text-green-600">{promoters}</p>
          </div>
          <div className="bg-red-50 p-4 rounded-lg text-center">
            <p className="text-sm text-gray-600">Detractors</p>
            <p className="text-3xl font-bold text-red-600">{detractors}</p>
          </div>
        </div>

        {!showForm && (
          <Button onClick={() => setShowForm(true)} className="w-full bg-indigo-600">
            Collect Feedback
          </Button>
        )}

        {showForm && (
          <div className="space-y-4">
            <div>
              <p className="text-sm font-semibold mb-2">How likely are you to recommend us? (0-10)</p>
              <div className="grid grid-cols-11 gap-1">
                {[...Array(11)].map((_, i) => (
                  <Button
                    key={i}
                    variant={score === i ? 'default' : 'outline'}
                    onClick={() => setScore(i)}
                    size="sm"
                  >
                    {i}
                  </Button>
                ))}
              </div>
            </div>
            <Textarea
              placeholder="Tell us more..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
            <div className="flex gap-2">
              <Button onClick={() => submitFeedback.mutate()} disabled={score === null}>
                Submit
              </Button>
              <Button variant="outline" onClick={() => setShowForm(false)}>
                Cancel
              </Button>
            </div>
          </div>
        )}

        <div className="mt-6 space-y-2 max-h-64 overflow-y-auto">
          {feedbacks.map((fb, idx) => (
            <div key={idx} className="p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <Badge className={fb.properties?.score >= 9 ? 'bg-green-500' : fb.properties?.score <= 6 ? 'bg-red-500' : 'bg-yellow-500'}>
                  Score: {fb.properties?.score}
                </Badge>
                <span className="text-xs text-gray-600">{fb.user_email}</span>
              </div>
              {fb.properties?.comment && (
                <p className="text-sm text-gray-700">{fb.properties.comment}</p>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}