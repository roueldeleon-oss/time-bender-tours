import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, XCircle, RefreshCw, Wrench, ArrowLeft, Loader2, Award, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { awardPoints, checkAndAwardBadges } from '../gamification/GamificationUtils';

const testCases = [
  { id: 'landing-1', category: 'Landing Page', description: 'Hero section CTA buttons are visible and have correct colors.' },
  { id: 'landing-2', category: 'Landing Page', description: 'User can open and submit the "Atlanta Pilot" sign-up modal.' },
  { id: 'nav-1', category: 'Navigation', description: 'Header navigation menu opens and links are correct.' },
  { id: 'nav-2', category: 'Navigation', description: 'Footer links are visible and correct.' },
  { id: 'camera-1', category: 'Camera', description: 'User can take a photo and receive an identification.' },
  { id: 'camera-2', category: 'Camera', description: 'Known landmarks are identified correctly with high confidence.' },
  { id: 'camera-3', category: 'Camera', description: 'Unlocking "Pro Photo Pack" enables new camera modes.' },
  { id: 'camera-4', category: 'Camera', description: 'Discovered info-spots are saved and can be viewed in history.' },
  { id: 'tours-1', category: 'Tours', description: 'Tour Discovery page loads and displays tours.' },
  { id: 'tours-2', category: 'Tours', description: 'User can start and navigate through the "Transformation Atlanta" tour experience.' },
  { id: 'access-1', category: 'Accessibility', description: 'App is navigable using only the keyboard (Tab, Shift+Tab, Enter).' },
  { id: 'access-2', category: 'Accessibility', description: 'All interactive elements have descriptive labels for screen readers.' }
];

const statusConfig = {
  passed: { icon: CheckCircle, color: 'bg-green-100 text-green-700', label: 'Passed' },
  failed: { icon: XCircle, color: 'bg-red-100 text-red-700', label: 'Failed' },
  reset: { icon: RefreshCw, color: 'bg-yellow-100 text-yellow-700', label: 'Needs Retest' },
  resolved: { icon: Wrench, color: 'bg-blue-100 text-blue-700', label: 'Resolved' },
  untested: { icon: RefreshCw, color: 'bg-gray-100 text-gray-500', label: 'Untested' },
};

export default function TestingRunbook() {
  const queryClient = useQueryClient();
  const [testResults, setTestResults] = useState({});
  const [user, setUser] = useState(null);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => setUser(null));
  }, []);

  const { data, isLoading } = useQuery({
    queryKey: ['testResults'],
    queryFn: () => base44.entities.TestResult.list('-created_date', 500),
  });

  useEffect(() => {
    if (data) {
      const resultsMap = data.reduce((acc, result) => {
        if (!acc[result.test_id] || new Date(result.created_date) > new Date(acc[result.test_id].created_date)) {
          acc[result.test_id] = result;
        }
        return acc;
      }, {});
      setTestResults(resultsMap);
    }
  }, [data]);

  const mutation = useMutation({
    mutationFn: (newResult) => base44.entities.TestResult.create(newResult),
    onSuccess: async (data, variables) => {
      queryClient.invalidateQueries(['testResults']);
      
      // Award points for gamification
      if (user && (user.role === 'tester' || user.role === 'admin')) {
        if (variables.status === 'passed') {
          await awardPoints(user.id, 'TEST_PASS');
        } else if (variables.status === 'failed') {
          await awardPoints(user.id, 'TEST_FAIL');
        }
        
        // Check for new badges
        const newBadges = await checkAndAwardBadges(user.id);
        if (newBadges.length > 0) {
          alert(`🎉 You earned ${newBadges.length} new badge(s)!`);
          window.location.reload(); // Refresh to show new badges
        }
      }
    },
  });

  const handleUpdate = (testId, status, comments = '') => {
    const existingResult = testResults[testId];
    const payload = {
      test_id: testId,
      status: status,
      comments: comments || existingResult?.comments || ''
    };
    mutation.mutate(payload);
  };
  
  const [comments, setComments] = useState({});

  return (
    <div className="min-h-screen bg-[#e0e0e0] p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Link to={createPageUrl('Home')}>
            <Button className="neumorphic-button-secondary bg-[#e0e0e0] text-gray-700 rounded-xl px-4 py-2">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-gray-800">QA Testing Runbook</h1>
            <p className="text-gray-600">Track status and earn points for testing!</p>
          </div>
          {user && (user.role === 'tester' || user.role === 'admin') && (
            <div className="neumorphic-feature-card p-4 rounded-xl text-center">
              <Award className="w-6 h-6 text-yellow-500 mx-auto mb-1" />
              <p className="text-2xl font-bold text-indigo-600">{user.qa_points || 0}</p>
              <p className="text-xs text-gray-600">Points</p>
            </div>
          )}
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <Loader2 className="w-12 h-12 animate-spin text-blue-500" />
          </div>
        ) : (
          <div className="neumorphic-card p-8 rounded-2xl space-y-6">
            {testCases.map((test) => {
              const result = testResults[test.id];
              const status = result?.status || 'untested';
              const config = statusConfig[status];
              const Icon = config.icon;

              return (
                <div key={test.id} className="neumorphic-feature-card p-6 rounded-xl">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <p className="text-sm text-gray-500">{test.category}</p>
                      <p className="font-semibold text-gray-800">{test.description}</p>
                    </div>
                    <Badge className={`${config.color} px-3 py-1 text-xs font-medium`}>
                      <Icon className="w-3 h-3 mr-1.5" />
                      {config.label}
                    </Badge>
                  </div>
                  <div className="mt-4 space-y-3">
                    <Textarea
                      placeholder="Add comments for failure..."
                      value={comments[test.id] || result?.comments || ''}
                      onChange={(e) => setComments({...comments, [test.id]: e.target.value})}
                      className="neumorphic-input"
                    />
                    <div className="flex gap-3">
                      <Button onClick={() => handleUpdate(test.id, 'passed', comments[test.id])} className="neumorphic-button bg-green-500 text-white flex-1">
                        <CheckCircle className="w-4 h-4 mr-2"/> Pass
                      </Button>
                      <Button onClick={() => handleUpdate(test.id, 'failed', comments[test.id])} className="neumorphic-button bg-red-500 text-white flex-1">
                        <XCircle className="w-4 h-4 mr-2"/> Fail
                      </Button>
                       <Button onClick={() => handleUpdate(test.id, 'reset')} variant="outline" className="neumorphic-button-secondary">
                        <RefreshCw className="w-4 h-4"/>
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}