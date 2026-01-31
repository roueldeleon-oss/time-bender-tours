import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { ArrowLeft, TrendingUp, TrendingDown, AlertTriangle, CheckCircle, Clock, Users, FileText, Download } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

const COLORS = ['#3b82f6', '#ef4444', '#f59e0b', '#10b981', '#8b5cf6'];

export default function QAAnalyticsPage() {
  const [user, setUser] = useState(null);
  const [timeRange, setTimeRange] = useState('30d');

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => setUser(null));
  }, []);

  const { data: testRuns = [] } = useQuery({
    queryKey: ['testRuns'],
    queryFn: () => base44.entities.TestRun.list('-created_date', 200),
  });

  const { data: issues = [] } = useQuery({
    queryKey: ['qaIssues'],
    queryFn: () => base44.entities.QAIssue.list('-created_date', 200),
  });

  const { data: testResults = [] } = useQuery({
    queryKey: ['allTestResults'],
    queryFn: () => base44.entities.TestResult.list('-created_date', 500),
  });

  const { data: runbooks = [] } = useQuery({
    queryKey: ['qaRunbooks'],
    queryFn: () => base44.entities.QARunbook.list('-created_date', 100),
  });

  // Filter by time range
  const getDateFilter = () => {
    const now = new Date();
    const days = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : 90;
    const cutoff = new Date(now.setDate(now.getDate() - days));
    return cutoff;
  };

  const filteredRuns = testRuns.filter(r => new Date(r.created_date) >= getDateFilter());
  const filteredIssues = issues.filter(i => new Date(i.created_date) >= getDateFilter());

  // Calculate metrics
  const totalTests = testResults.length;
  const passedTests = testResults.filter(r => r.status === 'pass').length;
  const failedTests = testResults.filter(r => r.status === 'fail').length;
  const passRate = totalTests > 0 ? ((passedTests / totalTests) * 100).toFixed(1) : 0;

  const openIssues = issues.filter(i => i.status === 'open').length;
  const fixedIssues = issues.filter(i => i.status === 'fixed').length;

  // Test runs over time
  const runsOverTime = filteredRuns.reduce((acc, run) => {
    const date = new Date(run.created_date).toLocaleDateString();
    const existing = acc.find(item => item.date === date);
    if (existing) {
      existing.runs++;
    } else {
      acc.push({ date, runs: 1 });
    }
    return acc;
  }, []).slice(-14);

  // Issues by priority
  const issuesByPriority = ['P0', 'P1', 'P2', 'P3'].map(priority => ({
    priority,
    count: issues.filter(i => i.test_case_priority === priority).length
  }));

  // Issues by status
  const issuesByStatus = [
    { name: 'Open', value: issues.filter(i => i.status === 'open').length },
    { name: 'In Progress', value: issues.filter(i => i.status === 'in_progress').length },
    { name: 'Fixed', value: issues.filter(i => i.status === 'fixed').length },
    { name: 'Accepted Risk', value: issues.filter(i => i.status === 'accepted_risk').length },
  ].filter(item => item.value > 0);

  // Most tested runbooks
  const runbookTestCounts = filteredRuns.reduce((acc, run) => {
    const runbook = runbooks.find(rb => rb.id === run.runbook_id);
    const title = runbook?.title || 'Unknown';
    acc[title] = (acc[title] || 0) + 1;
    return acc;
  }, {});

  const topRunbooks = Object.entries(runbookTestCounts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  // Tester performance
  const testerStats = filteredRuns.reduce((acc, run) => {
    const email = run.created_by;
    if (!acc[email]) {
      acc[email] = { runs: 0, results: 0 };
    }
    acc[email].runs++;
    return acc;
  }, {});

  testResults.forEach(result => {
    const email = result.created_by;
    if (testerStats[email]) {
      testerStats[email].results++;
    }
  });

  const topTesters = Object.entries(testerStats)
    .map(([email, stats]) => ({ 
      email: email.split('@')[0], 
      runs: stats.runs,
      results: stats.results 
    }))
    .sort((a, b) => b.runs - a.count)
    .slice(0, 5);

  // Common failure patterns
  const failuresByRunbook = filteredIssues.reduce((acc, issue) => {
    const title = issue.runbook_title || 'Unknown';
    acc[title] = (acc[title] || 0) + 1;
    return acc;
  }, {});

  const topFailurePoints = Object.entries(failuresByRunbook)
    .map(([name, count]) => ({ name, failures: count }))
    .sort((a, b) => b.failures - a.failures)
    .slice(0, 5);

  // Average resolution time
  const resolvedIssues = issues.filter(i => i.status === 'fixed' && i.resolution_notes);
  const avgResolutionDays = resolvedIssues.length > 0 
    ? (resolvedIssues.reduce((sum, issue) => {
        const created = new Date(issue.created_date);
        const updated = new Date(issue.updated_date);
        const days = (updated - created) / (1000 * 60 * 60 * 24);
        return sum + days;
      }, 0) / resolvedIssues.length).toFixed(1)
    : 0;

  const exportReport = () => {
    const report = `QA Analytics Report
Generated: ${new Date().toLocaleDateString()}
Time Range: ${timeRange}

=== SUMMARY ===
Total Test Runs: ${filteredRuns.length}
Total Test Results: ${totalTests}
Pass Rate: ${passRate}%
Open Issues: ${openIssues}
Fixed Issues: ${fixedIssues}
Avg Resolution Time: ${avgResolutionDays} days

=== TOP RUNBOOKS ===
${topRunbooks.map(rb => `${rb.name}: ${rb.count} runs`).join('\n')}

=== TOP FAILURE POINTS ===
${topFailurePoints.map(fp => `${fp.name}: ${fp.failures} failures`).join('\n')}

=== ISSUES BY PRIORITY ===
${issuesByPriority.map(p => `${p.priority}: ${p.count}`).join('\n')}
`;

    const blob = new Blob([report], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `qa-analytics-${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (user.role !== 'admin' && user.role !== 'tester') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-6">
        <Card className="max-w-md">
          <CardContent className="pt-6 text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Restricted</h2>
            <p className="text-gray-600">QA Analytics requires tester or admin role.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <Link to={createPageUrl('AdminQA')}>
              <Button variant="ghost">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
            </Link>
            <h1 className="text-3xl font-bold text-gray-900">QA Analytics</h1>
          </div>
          <div className="flex items-center gap-3">
            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7d">Last 7 days</SelectItem>
                <SelectItem value="30d">Last 30 days</SelectItem>
                <SelectItem value="90d">Last 90 days</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={exportReport} variant="outline">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Test Runs</p>
                  <p className="text-3xl font-bold text-gray-900">{filteredRuns.length}</p>
                </div>
                <FileText className="w-8 h-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Pass Rate</p>
                  <p className="text-3xl font-bold text-green-600">{passRate}%</p>
                </div>
                <CheckCircle className="w-8 h-8 text-green-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Open Issues</p>
                  <p className="text-3xl font-bold text-red-600">{openIssues}</p>
                </div>
                <AlertTriangle className="w-8 h-8 text-red-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Avg Resolution</p>
                  <p className="text-3xl font-bold text-gray-900">{avgResolutionDays}d</p>
                </div>
                <Clock className="w-8 h-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Test Runs Over Time */}
          <Card>
            <CardHeader>
              <CardTitle>Test Runs Over Time</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={runsOverTime}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="runs" stroke="#3b82f6" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Issues by Status */}
          <Card>
            <CardHeader>
              <CardTitle>Issues by Status</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie data={issuesByStatus} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                    {issuesByStatus.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Issues by Priority */}
          <Card>
            <CardHeader>
              <CardTitle>Issues by Priority</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={issuesByPriority}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="priority" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#8b5cf6" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Top Failure Points */}
          <Card>
            <CardHeader>
              <CardTitle>Common Failure Points</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={topFailurePoints} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis dataKey="name" type="category" width={100} />
                  <Tooltip />
                  <Bar dataKey="failures" fill="#ef4444" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Most Tested Runbooks */}
          <Card>
            <CardHeader>
              <CardTitle>Most Tested Runbooks</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {topRunbooks.map((runbook, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="font-medium text-gray-900">{runbook.name}</span>
                    <Badge>{runbook.count} runs</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Top Testers */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                Top Testers
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {topTesters.map((tester, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="font-medium text-gray-900">{tester.email}</span>
                    <div className="flex gap-2">
                      <Badge variant="outline">{tester.runs} runs</Badge>
                      <Badge>{tester.results} results</Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}