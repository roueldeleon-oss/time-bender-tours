import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, CheckCircle, XCircle, Clock, AlertTriangle, Play, Upload, X, Loader2, ChevronDown, ChevronUp, RotateCcw, Calendar, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import AITestCaseGenerator from '../components/qa/AITestCaseGenerator';
import AITestRunReport from '../components/qa/AITestRunReport';

const iOS_DEVICES = [
  'iPhone 16 Pro Max', 'iPhone 16 Pro', 'iPhone 16 Plus', 'iPhone 16',
  'iPhone 15 Pro Max', 'iPhone 15 Pro', 'iPhone 15 Plus', 'iPhone 15',
  'iPhone 14 Pro Max', 'iPhone 14 Pro', 'iPhone 14 Plus', 'iPhone 14',
  'iPhone 13', 'iPhone 12'
];

const ANDROID_DEVICES = [
  'Samsung Galaxy S25 Ultra', 'Samsung Galaxy S25+', 'Samsung Galaxy S25',
  'Samsung Galaxy S24 Ultra', 'Samsung Galaxy S24+', 'Samsung Galaxy S24',
  'Samsung Galaxy S23 Ultra', 'Samsung Galaxy S23+', 'Samsung Galaxy S23',
  'Google Pixel 9 Pro XL', 'Google Pixel 9 Pro', 'Google Pixel 9',
  'Google Pixel 8 Pro', 'Google Pixel 8', 'Google Pixel 7'
];

const iOS_VERSIONS = [
  'iOS 18.2', 'iOS 18.1', 'iOS 18.0',
  'iOS 17.6', 'iOS 17.5', 'iOS 17.4', 'iOS 17.3', 'iOS 17.2', 'iOS 17.1', 'iOS 17.0'
];

const ANDROID_VERSIONS = [
  'Android 16', 'Android 15', 'Android 14', 'Android 13', 'Android 12'
];

export default function QARunbooksPage() {
  const [user, setUser] = useState(null);
  const [selectedRunbook, setSelectedRunbook] = useState(null);
  const [activeTestRun, setActiveTestRun] = useState(null);
  const [testResults, setTestResults] = useState({});
  const [environment, setEnvironment] = useState(() => 
    localStorage.getItem('qa_environment') || 'staging'
  );
  const [deviceInfo, setDeviceInfo] = useState(() => {
    const saved = localStorage.getItem('qa_device_info');
    return saved ? JSON.parse(saved) : {
      platform: 'ios',
      model: 'iPhone 15',
      os_version: 'iOS 18.2',
      app_version: '1.9.0'
    };
  });

  const queryClient = useQueryClient();

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => setUser(null));
  }, []);

  const { data: runbooks = [] } = useQuery({
    queryKey: ['qaRunbooks'],
    queryFn: () => base44.entities.QARunbook.list('-created_date', 100),
    initialData: []
  });

  const [scopeFilter, setScopeFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [runStatusFilter, setRunStatusFilter] = useState('all');
  const [runRunbookFilter, setRunRunbookFilter] = useState('all');
  const [expandedRuns, setExpandedRuns] = useState({});
  const [priorityFilter, setPriorityFilter] = useState('all');

  const filteredRunbooks = runbooks.filter(rb => {
    const matchesScope = scopeFilter === 'all' || 
      (scopeFilter === 'tours' && rb.addon_id?.startsWith('tour_')) ||
      (scopeFilter === 'addons' && !rb.addon_id?.startsWith('tour_') && !rb.addon_id?.includes('feature')) ||
      (scopeFilter === 'features' && rb.addon_id?.includes('feature'));
    
    const matchesSearch = searchQuery === '' || 
      rb.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      rb.addon_id?.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesScope && matchesSearch;
  });

  const { data: myRuns = [] } = useQuery({
    queryKey: ['testRuns', user?.id],
    queryFn: async () => {
      if (!user) return [];
      return await base44.entities.TestRun.filter({ tester_user_id: user.id }, '-created_date', 50);
    },
    enabled: !!user
  });

  const myRunIds = myRuns.map(r => r.test_run_id);

  const { data: allTestResults = [] } = useQuery({
    queryKey: ['testResults', user?.id, myRunIds.join(',')],
    queryFn: async () => {
      if (!user || myRuns.length === 0) return [];
      const results = [];
      for (const runId of myRunIds) {
        const runResults = await base44.entities.TestResult.filter({ test_run_id: runId });
        results.push(...runResults);
      }
      return results;
    },
    enabled: !!user && myRuns.length > 0
  });

  const getRunResults = (testRunId) => {
    return allTestResults.filter(r => r.test_run_id === testRunId);
  };

  const getRunStats = (testRunId) => {
    const results = getRunResults(testRunId);
    const passed = results.filter(r => r.status === 'pass').length;
    const failed = results.filter(r => r.status === 'fail').length;
    const total = results.length;
    return { passed, failed, total };
  };

  const filteredRuns = myRuns.filter(run => {
    const statusMatch = runStatusFilter === 'all' || run.status === runStatusFilter;
    const runbookMatch = runRunbookFilter === 'all' || run.runbook_id === runRunbookFilter;
    return statusMatch && runbookMatch;
  });

  const startTestRunMutation = useMutation({
    mutationFn: async (runbookId) => {
      const runId = `tr_${Date.now()}`;
      const run = await base44.entities.TestRun.create({
        test_run_id: runId,
        runbook_id: runbookId,
        tester_user_id: user.id,
        environment,
        device: deviceInfo,
        started_at: new Date().toISOString(),
        status: 'in_progress'
      });
      return run;
    },
    onSuccess: (run) => {
      setActiveTestRun(run);
      setSubmittedCases({});
      setTestResults({});
      queryClient.invalidateQueries({ queryKey: ['testRuns'], exact: false });
    }
  });

  const rerunTestRunMutation = useMutation({
    mutationFn: async (previousRun) => {
      const runId = `tr_${Date.now()}`;
      const run = await base44.entities.TestRun.create({
        test_run_id: runId,
        runbook_id: previousRun.runbook_id,
        tester_user_id: user.id,
        environment: previousRun.environment,
        device: previousRun.device,
        started_at: new Date().toISOString(),
        status: 'in_progress'
      });
      return run;
    },
    onSuccess: (run) => {
      setActiveTestRun(run);
      setSubmittedCases({});
      setTestResults({});
      queryClient.invalidateQueries({ queryKey: ['testRuns'], exact: false });
    }
  });

  const toggleRunExpansion = (runId) => {
    setExpandedRuns(prev => ({ ...prev, [runId]: !prev[runId] }));
  };

  const sortTestCasesByPriority = (testCases) => {
    const priorityOrder = { 'P0': 0, 'P1': 1, 'P2': 2, 'P3': 3 };
    return [...testCases].sort((a, b) => {
      const aPriority = priorityOrder[a.priority] ?? 999;
      const bPriority = priorityOrder[b.priority] ?? 999;
      return aPriority - bPriority;
    });
  };

  const filterTestCasesByPriority = (testCases) => {
    if (priorityFilter === 'all') return testCases;
    return testCases.filter(tc => tc.priority === priorityFilter);
  };

  const addTestCaseToRunbookMutation = useMutation({
    mutationFn: async ({ runbookId, newTestCase }) => {
      const runbook = runbooks.find(r => r.id === runbookId);
      if (!runbook) throw new Error('Runbook not found');
      
      const updatedTestCases = [...runbook.test_cases, newTestCase];
      await base44.entities.QARunbook.update(runbookId, {
        test_cases: updatedTestCases
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['qaRunbooks'] });
    }
  });

  const [submittedCases, setSubmittedCases] = useState({});

  // When entering an active test run, load already-saved results from the DB
  useEffect(() => {
    if (!activeTestRun) return;
    base44.entities.TestResult.filter({ test_run_id: activeTestRun.test_run_id })
      .then(savedResults => {
        const submitted = {};
        const restored = {};
        savedResults.forEach(r => {
          submitted[r.case_id] = true;
          restored[r.case_id] = {
            status: r.status,
            notes: r.notes || '',
            failReport: r.fail_report || undefined,
            attachments: r.attachments || []
          };
        });
        setSubmittedCases(submitted);
        setTestResults(restored);
      })
      .catch(() => {});
  }, [activeTestRun?.test_run_id]);

  const submitResultMutation = useMutation({
    mutationFn: async ({ caseId, status, notes, failReport, attachments }) => {
      await base44.entities.TestResult.create({
        test_run_id: activeTestRun.test_run_id,
        case_id: caseId,
        status,
        notes: notes || '',
        fail_report: failReport || null,
        attachments: attachments || []
      });

      if (status === 'fail' && failReport) {
        const runbook = runbooks.find(r => r.id === activeTestRun.runbook_id);
        const testCase = runbook.test_cases.find(tc => tc.case_id === caseId);
        
        await base44.entities.QAIssue.create({
          source: 'test_result_fail',
          addon_id: runbook.addon_id,
          runbook_id: activeTestRun.runbook_id,
          runbook_title: runbook.title,
          test_run_id: activeTestRun.test_run_id,
          case_id: caseId,
          test_case_title: testCase?.title,
          test_case_priority: testCase?.priority,
          environment: activeTestRun.environment,
          device_info: activeTestRun.device,
          fail_report: failReport,
          attachments: attachments || [],
          status: 'open'
        });
      }
      return caseId;
    },
    onSuccess: (caseId) => {
      setSubmittedCases(prev => ({ ...prev, [caseId]: true }));
      queryClient.invalidateQueries({ queryKey: ['testRuns'], exact: false });
      queryClient.invalidateQueries({ queryKey: ['testResults'], exact: false });
    }
  });

  const [showReport, setShowReport] = useState(false);
  const [completedRun, setCompletedRun] = useState(null);
  const [completedRunResults, setCompletedRunResults] = useState([]);

  const completeTestRunMutation = useMutation({
    mutationFn: async () => {
      const updatedRun = await base44.entities.TestRun.update(activeTestRun.id, {
        completed_at: new Date().toISOString(),
        status: 'completed'
      });
      return updatedRun;
    },
    onSuccess: async (updatedRun) => {
      const runResults = await base44.entities.TestResult.filter({ 
        test_run_id: activeTestRun.test_run_id 
      });
      setCompletedRun(updatedRun);
      setCompletedRunResults(runResults);
      setShowReport(true);
      queryClient.invalidateQueries({ queryKey: ['testRuns'], exact: false });
      queryClient.invalidateQueries({ queryKey: ['testResults'], exact: false });
    }
  });

  const handleResultChange = (caseId, status) => {
    setTestResults(prev => ({
      ...prev,
      [caseId]: { ...prev[caseId], status }
    }));
  };

  const [uploadingFiles, setUploadingFiles] = useState({});

  const handleFileUpload = async (caseId, files) => {
    setUploadingFiles(prev => ({ ...prev, [caseId]: true }));
    
    try {
      const uploadPromises = Array.from(files).map(async (file) => {
        const { file_url } = await base44.integrations.Core.UploadFile({ file });
        return file_url;
      });
      
      const uploadedUrls = await Promise.all(uploadPromises);
      
      setTestResults(prev => ({
        ...prev,
        [caseId]: {
          ...prev[caseId],
          attachments: [...(prev[caseId]?.attachments || []), ...uploadedUrls]
        }
      }));
    } catch (error) {
      alert('Failed to upload files: ' + error.message);
    } finally {
      setUploadingFiles(prev => ({ ...prev, [caseId]: false }));
    }
  };

  const removeAttachment = (caseId, urlToRemove) => {
    setTestResults(prev => ({
      ...prev,
      [caseId]: {
        ...prev[caseId],
        attachments: prev[caseId]?.attachments.filter(url => url !== urlToRemove)
      }
    }));
  };

  const handleFailReportChange = (caseId, field, value) => {
    setTestResults(prev => ({
      ...prev,
      [caseId]: {
        ...prev[caseId],
        failReport: {
          ...prev[caseId]?.failReport,
          [field]: value
        }
      }
    }));
  };

  const submitTestCase = async (testCase) => {
    const result = testResults[testCase.case_id];
    if (!result?.status) {
      alert('Please select Pass or Fail');
      return;
    }

    if (result.status === 'fail' && !result.failReport?.summary) {
      alert('Please fill out the fail report');
      return;
    }

    await submitResultMutation.mutateAsync({
      caseId: testCase.case_id,
      status: result.status,
      notes: result.notes,
      failReport: result.failReport,
      attachments: result.attachments
    });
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
            <p className="text-gray-600 mb-4">QA Runbooks require tester or admin role. Contact admin to get tester access.</p>
            <p className="text-sm text-gray-500 mb-4">Your role: {user.role}</p>
            <Button onClick={() => window.history.back()}>Go Back</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (showReport && completedRun) {
    const runbook = runbooks.find(r => r.id === completedRun.runbook_id);
    if (!runbook) return null;

    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
        <div className="max-w-4xl mx-auto">
          <Button 
            variant="ghost" 
            onClick={() => {
              setShowReport(false);
              setActiveTestRun(null);
              setCompletedRun(null);
              setCompletedRunResults([]);
              setTestResults({});
            }} 
            className="mb-6"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Runbooks
          </Button>

          <AITestRunReport 
            testRun={completedRun}
            runbook={runbook}
            results={completedRunResults}
          />
        </div>
      </div>
    );
  }

  if (activeTestRun) {
    const runbook = runbooks.find(r => r.id === activeTestRun.runbook_id);
    if (!runbook) return null;

    const sortedTestCases = sortTestCasesByPriority(runbook.test_cases);
    const filteredTestCases = filterTestCasesByPriority(sortedTestCases);

    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
        <div className="max-w-4xl mx-auto">
          <Button variant="ghost" onClick={() => setActiveTestRun(null)} className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Exit Test Run
          </Button>

          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-2xl font-bold text-gray-900">{runbook.title}</CardTitle>
              <div className="flex gap-2 mt-2">
                <Badge>{environment}</Badge>
                <Badge variant="outline">{deviceInfo.platform}</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Priority</label>
                <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="All priorities" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Priorities</SelectItem>
                    <SelectItem value="P0">P0 - Critical</SelectItem>
                    <SelectItem value="P1">P1 - High</SelectItem>
                    <SelectItem value="P2">P2 - Medium</SelectItem>
                    <SelectItem value="P3">P3 - Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-4">
            {filteredTestCases.map((testCase, idx) => (
              <Card key={testCase.case_id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <Badge className={testCase.priority === 'P0' ? 'bg-red-500' : 'bg-blue-500'}>
                        {testCase.priority}
                      </Badge>
                      <CardTitle className="text-lg mt-2">{testCase.title}</CardTitle>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Steps:</h4>
                    <ol className="list-decimal ml-5 space-y-1 text-gray-700">
                      {testCase.steps.map((step, i) => <li key={i}>{step}</li>)}
                    </ol>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Expected:</h4>
                    <ul className="list-disc ml-5 space-y-1 text-gray-700">
                      {testCase.expected.map((exp, i) => <li key={i}>{exp}</li>)}
                    </ul>
                  </div>

                  <div className="flex gap-3 pt-4 border-t">
                    <Button
                      variant={testResults[testCase.case_id]?.status === 'pass' ? 'default' : 'outline'}
                      onClick={() => handleResultChange(testCase.case_id, 'pass')}
                      className={testResults[testCase.case_id]?.status === 'pass' ? 'bg-green-600' : ''}
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Pass
                    </Button>
                    <Button
                      variant={testResults[testCase.case_id]?.status === 'fail' ? 'default' : 'outline'}
                      onClick={() => handleResultChange(testCase.case_id, 'fail')}
                      className={testResults[testCase.case_id]?.status === 'fail' ? 'bg-red-600' : ''}
                    >
                      <XCircle className="w-4 h-4 mr-2" />
                      Fail
                    </Button>
                  </div>

                  {testResults[testCase.case_id]?.status === 'fail' && (
                    <div className="space-y-3 bg-red-50 p-4 rounded-lg">
                      <h4 className="font-semibold text-red-900">Fail Report (Required)</h4>
                      <Input
                        placeholder="Summary *"
                        value={testResults[testCase.case_id]?.failReport?.summary || ''}
                        onChange={(e) => handleFailReportChange(testCase.case_id, 'summary', e.target.value)}
                      />
                      <Textarea
                        placeholder="Expected behavior *"
                        value={testResults[testCase.case_id]?.failReport?.expected || ''}
                        onChange={(e) => handleFailReportChange(testCase.case_id, 'expected', e.target.value)}
                      />
                      <Textarea
                        placeholder="Actual behavior *"
                        value={testResults[testCase.case_id]?.failReport?.actual || ''}
                        onChange={(e) => handleFailReportChange(testCase.case_id, 'actual', e.target.value)}
                      />
                      <Input
                        placeholder="Frequency (e.g., 100%, intermittent)"
                        value={testResults[testCase.case_id]?.failReport?.frequency || ''}
                        onChange={(e) => handleFailReportChange(testCase.case_id, 'frequency', e.target.value)}
                      />
                      <Textarea
                        placeholder="Suggested fix or feature idea (optional)"
                        value={testResults[testCase.case_id]?.failReport?.suggested_fix_or_change || ''}
                        onChange={(e) => handleFailReportChange(testCase.case_id, 'suggested_fix_or_change', e.target.value)}
                      />
                    </div>
                  )}

                  <div className="space-y-3 bg-gray-50 p-4 rounded-lg">
                    <div className="flex items-center justify-between">
                      <h4 className="font-semibold text-gray-900">Screenshots/Videos</h4>
                      <label className="cursor-pointer">
                        <input
                          type="file"
                          accept="image/*,video/*"
                          multiple
                          className="hidden"
                          onChange={(e) => handleFileUpload(testCase.case_id, e.target.files)}
                          disabled={uploadingFiles[testCase.case_id]}
                        />
                        <Button type="button" size="sm" variant="outline" disabled={uploadingFiles[testCase.case_id]}>
                          {uploadingFiles[testCase.case_id] ? (
                            <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Uploading...</>
                          ) : (
                            <><Upload className="w-4 h-4 mr-2" />Upload</>
                          )}
                        </Button>
                      </label>
                    </div>
                    {testResults[testCase.case_id]?.attachments?.length > 0 && (
                      <div className="grid grid-cols-2 gap-2">
                        {testResults[testCase.case_id].attachments.map((url, i) => (
                          <div key={i} className="relative group">
                            {url.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
                              <img src={url} alt={`Attachment ${i+1}`} className="w-full h-24 object-cover rounded" />
                            ) : (
                              <video src={url} className="w-full h-24 object-cover rounded" />
                            )}
                            <button
                              onClick={() => removeAttachment(testCase.case_id, url)}
                              className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {submittedCases[testCase.case_id] ? (
                    <div className="flex items-center gap-2 text-green-600 font-medium">
                      <CheckCircle className="w-5 h-5" />
                      Saved!
                    </div>
                  ) : (
                    <Button onClick={() => submitTestCase(testCase)} disabled={submitResultMutation.isPending}>
                      {submitResultMutation.isPending ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Saving...</> : 'Submit Result'}
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          <Card className="mt-6">
            <CardContent className="pt-6">
              <Button onClick={() => completeTestRunMutation.mutate()} className="w-full bg-indigo-600">
                Complete Test Run
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">QA Runbooks</h1>

        <Tabs defaultValue="runbooks">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="runbooks">Available Runbooks</TabsTrigger>
            <TabsTrigger value="my-runs">My Test Runs</TabsTrigger>
          </TabsList>

          <TabsContent value="runbooks" className="space-y-4">
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Filter Runbooks</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Input
                  placeholder="Search runbooks..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="mb-4"
                />
                <div className="flex gap-2">
                  <Button
                    variant={scopeFilter === 'all' ? 'default' : 'outline'}
                    onClick={() => setScopeFilter('all')}
                    size="sm"
                  >
                    All ({runbooks.length})
                  </Button>
                  <Button
                    variant={scopeFilter === 'tours' ? 'default' : 'outline'}
                    onClick={() => setScopeFilter('tours')}
                    size="sm"
                  >
                    Tours
                  </Button>
                  <Button
                    variant={scopeFilter === 'addons' ? 'default' : 'outline'}
                    onClick={() => setScopeFilter('addons')}
                    size="sm"
                  >
                    Add-ons
                  </Button>
                  <Button
                    variant={scopeFilter === 'features' ? 'default' : 'outline'}
                    onClick={() => setScopeFilter('features')}
                    size="sm"
                  >
                    Features
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Test Environment Setup</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Environment</label>
                  <select
                    value={environment}
                    onChange={(e) => { setEnvironment(e.target.value); localStorage.setItem('qa_environment', e.target.value); }}
                    className="w-full p-2 border rounded"
                  >
                    <option value="dev">Development</option>
                    <option value="staging">Staging</option>
                    <option value="prod_like">Production-like</option>
                  </select>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Device Model</label>
                    <Select 
                      value={deviceInfo.model} 
                      onValueChange={(value) => { const updated = {...deviceInfo, model: value}; setDeviceInfo(updated); localStorage.setItem('qa_device_info', JSON.stringify(updated)); }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select device" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="iOS" disabled className="font-semibold">iOS Devices</SelectItem>
                        {iOS_DEVICES.map(device => (
                          <SelectItem key={device} value={device}>{device}</SelectItem>
                        ))}
                        <SelectItem value="Android" disabled className="font-semibold mt-2">Android Devices</SelectItem>
                        {ANDROID_DEVICES.map(device => (
                          <SelectItem key={device} value={device}>{device}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">OS Version</label>
                    <Select 
                      value={deviceInfo.os_version} 
                      onValueChange={(value) => { const updated = {...deviceInfo, os_version: value}; setDeviceInfo(updated); localStorage.setItem('qa_device_info', JSON.stringify(updated)); }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select OS version" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="iOS" disabled className="font-semibold">iOS Versions</SelectItem>
                        {iOS_VERSIONS.map(version => (
                          <SelectItem key={version} value={version}>{version}</SelectItem>
                        ))}
                        <SelectItem value="Android" disabled className="font-semibold mt-2">Android Versions</SelectItem>
                        {ANDROID_VERSIONS.map(version => (
                          <SelectItem key={version} value={version}>{version}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {selectedRunbook && (
              <AITestCaseGenerator 
                runbook={runbooks.find(r => r.id === selectedRunbook)}
                onAddTestCase={(newTestCase) => {
                  addTestCaseToRunbookMutation.mutate({ runbookId: selectedRunbook, newTestCase });
                }}
              />
            )}

            <div className="grid md:grid-cols-2 gap-6">
              {filteredRunbooks.length === 0 ? (
                <Card className="col-span-2">
                  <CardContent className="pt-6 text-center text-gray-600">
                    No runbooks found matching your filters.
                  </CardContent>
                </Card>
              ) : (
                filteredRunbooks.map(runbook => (
                <Card key={runbook.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <CardTitle>{runbook.title}</CardTitle>
                    <div className="flex gap-2 mt-2">
                      <Badge variant="outline">v{runbook.version}</Badge>
                      <Badge>{runbook.test_cases.length} tests</Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600 mb-4">
                      Target: {runbook.release_target}
                    </p>
                    <div className="space-y-2">
                      <Button
                        onClick={() => {
                          setSelectedRunbook(runbook.id);
                          setTimeout(() => {
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }, 100);
                        }}
                        variant="outline"
                        className="w-full"
                      >
                        <Sparkles className="w-4 h-4 mr-2" />
                        AI Test Suggestions
                      </Button>
                      <Button
                        onClick={() => startTestRunMutation.mutate(runbook.id)}
                        disabled={startTestRunMutation.isPending}
                        className="w-full bg-indigo-600"
                      >
                        <Play className="w-4 h-4 mr-2" />
                        Start Test Run
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="my-runs" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Filter Test Runs</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                    <Select value={runStatusFilter} onValueChange={setRunStatusFilter}>
                      <SelectTrigger>
                        <SelectValue placeholder="All statuses" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Statuses</SelectItem>
                        <SelectItem value="in_progress">In Progress</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Runbook</label>
                    <Select value={runRunbookFilter} onValueChange={setRunRunbookFilter}>
                      <SelectTrigger>
                        <SelectValue placeholder="All runbooks" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Runbooks</SelectItem>
                        {runbooks.map(rb => (
                          <SelectItem key={rb.id} value={rb.id}>{rb.title}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {filteredRuns.length === 0 ? (
              <Card>
                <CardContent className="pt-6 text-center text-gray-600">
                  {myRuns.length === 0 ? 'No test runs yet. Start a runbook to begin testing.' : 'No test runs match your filters.'}
                </CardContent>
              </Card>
            ) : (
              filteredRuns.map(run => {
                const runbook = runbooks.find(r => r.id === run.runbook_id);
                const stats = getRunStats(run.test_run_id);
                const results = getRunResults(run.test_run_id);
                const isExpanded = expandedRuns[run.id];

                return (
                  <Card key={run.id}>
                    <Collapsible open={isExpanded} onOpenChange={() => toggleRunExpansion(run.id)}>
                      <CardContent className="pt-6">
                        <div className="mb-4">
                          <div className="flex items-start justify-between">
                            <h3 className="font-semibold text-gray-900">{runbook?.title || 'Unknown Runbook'}</h3>
                            <CollapsibleTrigger asChild>
                              <Button size="sm" variant="ghost" className="ml-2 flex-shrink-0">
                                {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                              </Button>
                            </CollapsibleTrigger>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-gray-600 mt-1">
                            <Calendar className="w-4 h-4" />
                            {new Date(run.started_at).toLocaleString()}
                          </div>
                          <div className="flex flex-wrap items-center gap-2 mt-2">
                            <Badge variant="outline">{run.environment}</Badge>
                            <Badge variant="outline">{run.device?.model}</Badge>
                            <Badge className={run.status === 'completed' ? 'bg-green-500' : 'bg-yellow-500'}>
                              {run.status}
                            </Badge>
                          </div>
                          {stats.total > 0 && (
                            <div className="flex items-center gap-3 mt-3 text-sm">
                              <span className="flex items-center gap-1 text-green-600">
                                <CheckCircle className="w-4 h-4" />
                                {stats.passed} passed
                              </span>
                              <span className="flex items-center gap-1 text-red-600">
                                <XCircle className="w-4 h-4" />
                                {stats.failed} failed
                              </span>
                              <span className="text-gray-600">
                                ({stats.total} total)
                              </span>
                            </div>
                          )}
                          <div className="flex items-center gap-2 mt-4">
                            {run.status === 'in_progress' && (
                              <Button
                                size="sm"
                                className="bg-indigo-600"
                                onClick={() => setActiveTestRun(run)}
                              >
                                <Play className="w-4 h-4 mr-1" />
                                Resume
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => rerunTestRunMutation.mutate(run)}
                              disabled={rerunTestRunMutation.isPending}
                            >
                              <RotateCcw className="w-4 h-4 mr-1" />
                              Re-run
                            </Button>
                          </div>
                        </div>

                        <CollapsibleContent>
                          <div className="border-t pt-4 space-y-3">
                            <h4 className="font-semibold text-gray-900 mb-2">Test Results</h4>
                            {results.length === 0 ? (
                              <p className="text-sm text-gray-600">No test results recorded yet.</p>
                            ) : (
                              results.map(result => {
                                const testCase = runbook?.test_cases.find(tc => tc.case_id === result.case_id);
                                return (
                                  <div key={result.id} className="bg-gray-50 p-3 rounded-lg">
                                    <div className="flex items-start justify-between">
                                      <div className="flex-1">
                                        <div className="flex items-center gap-2">
                                          <Badge className={result.status === 'pass' ? 'bg-green-500' : 'bg-red-500'}>
                                            {result.status}
                                          </Badge>
                                          {testCase?.priority && (
                                            <Badge variant="outline">{testCase.priority}</Badge>
                                          )}
                                          <span className="font-medium text-gray-900">
                                            {testCase?.title || result.case_id}
                                          </span>
                                        </div>
                                        {result.fail_report && (
                                          <div className="mt-2 text-sm space-y-1">
                                            <p className="text-red-900 font-medium">{result.fail_report.summary}</p>
                                            {result.fail_report.actual && (
                                              <p className="text-gray-700">Actual: {result.fail_report.actual}</p>
                                            )}
                                          </div>
                                        )}
                                        {result.notes && (
                                          <p className="mt-2 text-sm text-gray-600">{result.notes}</p>
                                        )}
                                        {result.attachments && result.attachments.length > 0 && (
                                          <div className="mt-2 flex gap-2">
                                            {result.attachments.map((url, i) => (
                                              <a key={i} href={url} target="_blank" rel="noopener noreferrer">
                                                {url.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
                                                  <img src={url} alt={`Attachment ${i+1}`} className="w-16 h-16 object-cover rounded border" />
                                                ) : (
                                                  <video src={url} className="w-16 h-16 object-cover rounded border" />
                                                )}
                                              </a>
                                            ))}
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                );
                              })
                            )}
                          </div>
                        </CollapsibleContent>
                      </CardContent>
                    </Collapsible>
                  </Card>
                );
              })
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}