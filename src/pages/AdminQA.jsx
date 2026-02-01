import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Download, AlertTriangle, CheckCircle, Clock, Sparkles, BarChart3 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import TesterLeaderboard from '../components/gamification/TesterLeaderboard';
import AITestScriptGenerator from '../components/qa/AITestScriptGenerator';
import AIBugTriageAssistant from '../components/qa/AIBugTriageAssistant';
import AIPerformanceAnalyzer from '../components/admin/AIPerformanceAnalyzer';
import AIDataValidator from '../components/qa/AIDataValidator';
import AIVisualRegression from '../components/qa/AIVisualRegression';

export default function AdminQAPage() {
  const [user, setUser] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [addonFilter, setAddonFilter] = useState('all');
  const queryClient = useQueryClient();

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => setUser(null));
  }, []);

  const { data: issues = [] } = useQuery({
    queryKey: ['qaIssues'],
    queryFn: () => base44.entities.QAIssue.list('-created_date', 100),
    initialData: []
  });

  const { data: testRuns = [] } = useQuery({
    queryKey: ['allTestRuns'],
    queryFn: () => base44.entities.TestRun.list('-created_date', 50),
    initialData: []
  });

  const { data: testResults = [] } = useQuery({
    queryKey: ['allTestResults'],
    queryFn: () => base44.entities.TestResult.list('-created_date', 200),
    initialData: []
  });

  const { data: testers = [] } = useQuery({
    queryKey: ['testers'],
    queryFn: async () => {
      const users = await base44.entities.User.list();
      return users.filter(u => u.role === 'tester' || u.role === 'admin');
    },
    initialData: []
  });

  const { data: runbooks = [] } = useQuery({
    queryKey: ['qaRunbooks'],
    queryFn: () => base44.entities.QARunbook.list(),
    initialData: []
  });

  const updateIssueMutation = useMutation({
    mutationFn: async ({ issueId, updates }) => {
      return await base44.entities.QAIssue.update(issueId, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['qaIssues'] });
    }
  });

  const handleExportCSV = () => {
    const csv = [
      ['Issue ID', 'Add-on', 'Status', 'Severity', 'Summary', 'Created'].join(','),
      ...filteredIssues.map(issue => {
        const result = testResults.find(r => r.test_run_id === issue.test_run_id && r.case_id === issue.case_id);
        return [
          issue.id,
          issue.addon_id,
          issue.status,
          result?.fail_report?.severity || 'N/A',
          (result?.fail_report?.summary || '').replace(/,/g, ';'),
          new Date(issue.created_date).toLocaleDateString()
        ].join(',');
      })
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `qa-issues-${Date.now()}.csv`;
    a.click();
  };

  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-6">
        <Card className="max-w-md">
          <CardContent className="pt-6 text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Admin Access Required</h2>
            <Button onClick={() => window.history.back()}>Go Back</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const filteredIssues = issues.filter(issue => {
    const statusMatch = statusFilter === 'all' || issue.status === statusFilter;
    const addonMatch = addonFilter === 'all' || issue.addon_id === addonFilter;
    return statusMatch && addonMatch;
  });

  const failedResults = testResults.filter(r => r.status === 'fail');
  const p0Fails = failedResults.filter(r => {
    const runbook = runbooks.find(rb => {
      const run = testRuns.find(tr => tr.test_run_id === r.test_run_id);
      return run && rb.id === run.runbook_id;
    });
    const testCase = runbook?.test_cases.find(tc => tc.case_id === r.case_id);
    return testCase?.priority === 'P0';
  });

  const addons = [...new Set(issues.map(i => i.addon_id))];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold text-gray-900">QA Admin Dashboard</h1>
          <div className="flex gap-2">
            <Link to={createPageUrl('QAAnalytics')}>
              <Button variant="outline">
                <BarChart3 className="w-4 h-4 mr-2" />
                Analytics
              </Button>
            </Link>
            <Link to={createPageUrl('CICDIntegration')}>
              <Button variant="outline">
                <AlertTriangle className="w-4 h-4 mr-2" />
                CI/CD Setup
              </Button>
            </Link>
            <Button onClick={handleExportCSV} variant="outline">
              <Download className="w-4 h-4 mr-2" />
              Export CSV
            </Button>
          </div>
        </div>

        {/* KPIs */}
        <div className="grid md:grid-cols-5 gap-4 mb-6">
          <Card>
            <CardContent className="pt-6">
              <p className="text-gray-600 text-sm">Active Testers</p>
              <p className="text-3xl font-bold text-purple-600">{testers.length}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <p className="text-gray-600 text-sm">Total Issues</p>
              <p className="text-3xl font-bold text-gray-900">{issues.length}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <p className="text-gray-600 text-sm">Open Issues</p>
              <p className="text-3xl font-bold text-yellow-600">
                {issues.filter(i => i.status === 'open').length}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <p className="text-gray-600 text-sm">P0 Failures</p>
              <p className="text-3xl font-bold text-red-600">{p0Fails.length}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <p className="text-gray-600 text-sm">Test Runs</p>
              <p className="text-3xl font-bold text-indigo-600">{testRuns.length}</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="issues">
          <TabsList className="grid w-full grid-cols-5 mb-6">
            <TabsTrigger value="issues">Issues Triage</TabsTrigger>
            <TabsTrigger value="runs">Test Runs</TabsTrigger>
            <TabsTrigger value="testers">Testers</TabsTrigger>
            <TabsTrigger value="leaderboard">Leaderboard</TabsTrigger>
            <TabsTrigger value="ai-tools">
              <Sparkles className="w-4 h-4 mr-2" />
              AI Tools
            </TabsTrigger>
          </TabsList>

          <TabsContent value="issues">
            {/* Filters */}
            <Card className="mb-6">
              <CardContent className="pt-6">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="w-full p-2 border rounded"
                    >
                      <option value="all">All</option>
                      <option value="open">Open</option>
                      <option value="in_progress">In Progress</option>
                      <option value="fixed">Fixed</option>
                      <option value="accepted_risk">Accepted Risk</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Add-on</label>
                    <select
                      value={addonFilter}
                      onChange={(e) => setAddonFilter(e.target.value)}
                      className="w-full p-2 border rounded"
                    >
                      <option value="all">All</option>
                      {addons.map(addon => <option key={addon} value={addon}>{addon}</option>)}
                    </select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Issues List */}
            <div className="space-y-4">
              {filteredIssues.map(issue => {
                const result = testResults.find(r => r.test_run_id === issue.test_run_id && r.case_id === issue.case_id);
                const run = testRuns.find(r => r.test_run_id === issue.test_run_id);
                const runbook = runbooks.find(rb => rb.id === issue.runbook_id);
                const testCase = runbook?.test_cases.find(tc => tc.case_id === issue.case_id);

                return (
                  <Card key={issue.id}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex gap-2 mb-2">
                            <Badge className={issue.status === 'open' ? 'bg-yellow-500' : 'bg-green-500'}>
                              {issue.status}
                            </Badge>
                            {testCase?.priority && (
                              <Badge className={testCase.priority === 'P0' ? 'bg-red-500' : 'bg-blue-500'}>
                                {testCase.priority}
                              </Badge>
                            )}
                          </div>
                          <CardTitle className="text-lg">{result?.fail_report?.summary || 'Issue'}</CardTitle>
                          <p className="text-sm text-gray-600 mt-1">
                            {issue.addon_id} • {testCase?.title}
                          </p>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {result?.fail_report && (
                        <div className="bg-gray-50 p-4 rounded space-y-2">
                          <div>
                            <strong>Expected:</strong> {result.fail_report.expected}
                          </div>
                          <div>
                            <strong>Actual:</strong> {result.fail_report.actual}
                          </div>
                          {result.fail_report.frequency && (
                            <div>
                              <strong>Frequency:</strong> {result.fail_report.frequency}
                            </div>
                          )}
                          {result.fail_report.suggested_fix_or_change && (
                            <div>
                              <strong>Suggested Fix:</strong> {result.fail_report.suggested_fix_or_change}
                            </div>
                          )}
                        </div>
                      )}

                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => updateIssueMutation.mutate({ issueId: issue.id, updates: { status: 'in_progress' }})}
                        >
                          Mark In Progress
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => updateIssueMutation.mutate({ issueId: issue.id, updates: { status: 'fixed' }})}
                        >
                          Mark Fixed
                        </Button>
                      </div>

                      {/* AI Bug Triage Assistant */}
                      {issue.status === 'open' && result?.fail_report && (
                        <AIBugTriageAssistant 
                          issue={issue} 
                          onUpdate={(updates) => updateIssueMutation.mutate({ issueId: issue.id, updates })} 
                        />
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="runs">
            <div className="space-y-4">
              {testRuns.map(run => {
                const runbook = runbooks.find(rb => rb.id === run.runbook_id);
                const runResults = testResults.filter(r => r.test_run_id === run.test_run_id);
                const passCount = runResults.filter(r => r.status === 'pass').length;
                const failCount = runResults.filter(r => r.status === 'fail').length;
                const tester = testers.find(t => t.id === run.tester_user_id);

                return (
                  <Card key={run.id}>
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-semibold text-gray-900">{runbook?.title}</h3>
                          <p className="text-sm text-gray-600">
                            Tester: {tester?.full_name || 'Unknown'} • {run.environment} • {run.device?.platform} • {new Date(run.started_at).toLocaleString()}
                          </p>
                          <div className="flex gap-3 mt-2">
                            <Badge className="bg-green-500">{passCount} passed</Badge>
                            <Badge className="bg-red-500">{failCount} failed</Badge>
                          </div>
                        </div>
                        <Badge className={run.status === 'completed' ? 'bg-green-500' : 'bg-yellow-500'}>
                          {run.status}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="testers">
            <div className="space-y-4">
              {testers.map(tester => {
                const testerRuns = testRuns.filter(r => r.tester_user_id === tester.id);
                const testerResults = testResults.filter(r => 
                  testerRuns.some(run => run.test_run_id === r.test_run_id)
                );
                const totalTests = testerResults.length;
                const passedTests = testerResults.filter(r => r.status === 'pass').length;
                const failedTests = testerResults.filter(r => r.status === 'fail').length;

                return (
                  <Card key={tester.id}>
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-semibold text-gray-900">{tester.full_name}</h3>
                          <p className="text-sm text-gray-600">{tester.email}</p>
                          <div className="flex gap-3 mt-2">
                            <Badge variant="outline">{testerRuns.length} runs</Badge>
                            <Badge className="bg-green-500">{passedTests} passed</Badge>
                            <Badge className="bg-red-500">{failedTests} failed</Badge>
                          </div>
                        </div>
                        <Badge className={tester.role === 'admin' ? 'bg-red-500' : 'bg-blue-500'}>
                          {tester.role}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="leaderboard">
            <TesterLeaderboard />
          </TabsContent>

          <TabsContent value="ai-tools">
            <div className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <AITestScriptGenerator testCase={runbooks[0]?.test_cases[0]} />
                <AIDataValidator />
              </div>
              <AIVisualRegression />
              <AIPerformanceAnalyzer />
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}