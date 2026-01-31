import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ArrowLeft, Code, Copy, CheckCircle, AlertTriangle, GitBranch, Webhook } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function CICDIntegrationPage() {
  const [user, setUser] = useState(null);
  const [copied, setCopied] = useState('');

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => setUser(null));
  }, []);

  const { data: runbooks = [] } = useQuery({
    queryKey: ['qaRunbooks'],
    queryFn: () => base44.entities.QARunbook.list('-created_date', 100),
  });

  const { data: ciTestRuns = [] } = useQuery({
    queryKey: ['ciTestRuns'],
    queryFn: async () => {
      const allRuns = await base44.entities.TestRun.list('-created_date', 50);
      return allRuns.filter(run => run.device?.platform === 'ci');
    },
  });

  const copyToClipboard = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(''), 2000);
  };

  const appUrl = window.location.origin;

  const githubActionsTemplate = (runbookId) => `name: QA Test Run
on:
  push:
    branches: [main, develop]

jobs:
  trigger-qa:
    runs-on: ubuntu-latest
    steps:
      - name: Trigger QA Test Run
        run: |
          curl -X POST ${appUrl}/api/qa/trigger-test-run \\
            -H "Content-Type: application/json" \\
            -d '{
              "runbook_id": "${runbookId}",
              "build_id": "\${{ github.run_number }}",
              "commit_sha": "\${{ github.sha }}",
              "branch": "\${{ github.ref_name }}",
              "environment": "staging"
            }'`;

  const jenkinsTemplate = (runbookId) => `pipeline {
    agent any
    stages {
        stage('Trigger QA Tests') {
            steps {
                script {
                    httpRequest(
                        url: '${appUrl}/api/qa/trigger-test-run',
                        httpMode: 'POST',
                        contentType: 'APPLICATION_JSON',
                        requestBody: """
                        {
                            "runbook_id": "${runbookId}",
                            "build_id": "\${env.BUILD_NUMBER}",
                            "commit_sha": "\${env.GIT_COMMIT}",
                            "branch": "\${env.BRANCH_NAME}"
                        }
                        """
                    )
                }
            }
        }
    }
}`;

  const gitlabTemplate = (runbookId) => `qa-test:
  stage: test
  script:
    - |
      curl -X POST ${appUrl}/api/qa/trigger-test-run \\
        -H "Content-Type: application/json" \\
        -d '{
          "runbook_id": "${runbookId}",
          "build_id": "$CI_PIPELINE_ID",
          "commit_sha": "$CI_COMMIT_SHA",
          "branch": "$CI_COMMIT_BRANCH"
        }'
  only:
    - main
    - develop`;

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (user.role !== 'admin') {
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-4 mb-6">
          <Link to={createPageUrl('AdminQA')}>
            <Button variant="ghost">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">CI/CD Integration</h1>
        </div>

        <Alert className="mb-6 bg-amber-50 border-amber-200">
          <AlertTriangle className="w-4 h-4 text-amber-600" />
          <AlertDescription>
            <strong>Backend Functions Required:</strong> This feature requires backend functions to be enabled. 
            Go to Dashboard → Settings → Backend Functions to enable them.
          </AlertDescription>
        </Alert>

        <Tabs defaultValue="setup">
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="setup">Setup Guide</TabsTrigger>
            <TabsTrigger value="webhooks">Webhook Examples</TabsTrigger>
            <TabsTrigger value="history">CI Test Runs</TabsTrigger>
          </TabsList>

          <TabsContent value="setup" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Code className="w-5 h-5" />
                  Integration Steps
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex gap-3">
                    <div className="flex-shrink-0 w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center font-bold text-indigo-600">
                      1
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">Enable Backend Functions</h4>
                      <p className="text-sm text-gray-600">Go to your app settings and enable backend functions to create API endpoints.</p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <div className="flex-shrink-0 w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center font-bold text-indigo-600">
                      2
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">Create Backend Functions</h4>
                      <p className="text-sm text-gray-600">Create functions to handle test run triggers and result reporting. See documentation for code examples.</p>
                      <a 
                        href="/components/qa/CICDIntegrationGuide.md" 
                        className="text-sm text-indigo-600 hover:underline"
                        target="_blank"
                      >
                        View Full Documentation →
                      </a>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <div className="flex-shrink-0 w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center font-bold text-indigo-600">
                      3
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">Configure CI/CD Pipeline</h4>
                      <p className="text-sm text-gray-600">Add webhook calls to your CI/CD configuration. See examples in the Webhook Examples tab.</p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <div className="flex-shrink-0 w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center font-bold text-indigo-600">
                      4
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">Test & Monitor</h4>
                      <p className="text-sm text-gray-600">Trigger a build and monitor test runs in the CI Test Runs tab.</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Available Endpoints (After Backend Functions Enabled)</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="bg-gray-50 p-4 rounded-lg font-mono text-sm">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-green-600 font-bold">POST</span>
                    <code className="text-gray-700">/api/qa/trigger-test-run</code>
                  </div>
                  <p className="text-xs text-gray-600">Trigger a new test run for a runbook</p>
                </div>

                <div className="bg-gray-50 p-4 rounded-lg font-mono text-sm">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-green-600 font-bold">POST</span>
                    <code className="text-gray-700">/api/qa/results/:testRunId</code>
                  </div>
                  <p className="text-xs text-gray-600">Submit test results for a run</p>
                </div>

                <div className="bg-gray-50 p-4 rounded-lg font-mono text-sm">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-blue-600 font-bold">GET</span>
                    <code className="text-gray-700">/api/qa/test-run/:testRunId/status</code>
                  </div>
                  <p className="text-xs text-gray-600">Get status and results of a test run</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="webhooks" className="space-y-6">
            {runbooks.length === 0 ? (
              <Card>
                <CardContent className="pt-6 text-center text-gray-600">
                  No runbooks available. Create a runbook first.
                </CardContent>
              </Card>
            ) : (
              runbooks.map(runbook => (
                <Card key={runbook.id}>
                  <CardHeader>
                    <CardTitle>{runbook.title}</CardTitle>
                    <p className="text-sm text-gray-600">ID: {runbook.id}</p>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Tabs defaultValue="github">
                      <TabsList className="grid w-full grid-cols-3">
                        <TabsTrigger value="github">GitHub Actions</TabsTrigger>
                        <TabsTrigger value="jenkins">Jenkins</TabsTrigger>
                        <TabsTrigger value="gitlab">GitLab CI</TabsTrigger>
                      </TabsList>

                      <TabsContent value="github">
                        <div className="relative">
                          <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto text-sm">
                            {githubActionsTemplate(runbook.id)}
                          </pre>
                          <Button
                            size="sm"
                            variant="outline"
                            className="absolute top-2 right-2"
                            onClick={() => copyToClipboard(githubActionsTemplate(runbook.id), `github-${runbook.id}`)}
                          >
                            {copied === `github-${runbook.id}` ? (
                              <CheckCircle className="w-4 h-4" />
                            ) : (
                              <Copy className="w-4 h-4" />
                            )}
                          </Button>
                        </div>
                      </TabsContent>

                      <TabsContent value="jenkins">
                        <div className="relative">
                          <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto text-sm">
                            {jenkinsTemplate(runbook.id)}
                          </pre>
                          <Button
                            size="sm"
                            variant="outline"
                            className="absolute top-2 right-2"
                            onClick={() => copyToClipboard(jenkinsTemplate(runbook.id), `jenkins-${runbook.id}`)}
                          >
                            {copied === `jenkins-${runbook.id}` ? (
                              <CheckCircle className="w-4 h-4" />
                            ) : (
                              <Copy className="w-4 h-4" />
                            )}
                          </Button>
                        </div>
                      </TabsContent>

                      <TabsContent value="gitlab">
                        <div className="relative">
                          <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto text-sm">
                            {gitlabTemplate(runbook.id)}
                          </pre>
                          <Button
                            size="sm"
                            variant="outline"
                            className="absolute top-2 right-2"
                            onClick={() => copyToClipboard(gitlabTemplate(runbook.id), `gitlab-${runbook.id}`)}
                          >
                            {copied === `gitlab-${runbook.id}` ? (
                              <CheckCircle className="w-4 h-4" />
                            ) : (
                              <Copy className="w-4 h-4" />
                            )}
                          </Button>
                        </div>
                      </TabsContent>
                    </Tabs>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>

          <TabsContent value="history">
            {ciTestRuns.length === 0 ? (
              <Card>
                <CardContent className="pt-6 text-center">
                  <Webhook className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-600">No CI-triggered test runs yet.</p>
                  <p className="text-sm text-gray-500 mt-2">
                    Configure your CI/CD pipeline to start seeing automated test runs here.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {ciTestRuns.map(run => {
                  const runbook = runbooks.find(rb => rb.id === run.runbook_id);
                  return (
                    <Card key={run.id}>
                      <CardContent className="pt-6">
                        <div className="flex items-start justify-between">
                          <div>
                            <div className="flex items-center gap-2 mb-2">
                              <GitBranch className="w-4 h-4 text-gray-500" />
                              <h3 className="font-semibold text-gray-900">{runbook?.title}</h3>
                            </div>
                            <div className="space-y-1 text-sm text-gray-600">
                              <p>Build: {run.device?.app_version}</p>
                              {run.metadata?.branch && <p>Branch: {run.metadata.branch}</p>}
                              {run.metadata?.commit_sha && (
                                <p>Commit: {run.metadata.commit_sha.substring(0, 7)}</p>
                              )}
                              <p>Started: {new Date(run.started_at).toLocaleString()}</p>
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
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}