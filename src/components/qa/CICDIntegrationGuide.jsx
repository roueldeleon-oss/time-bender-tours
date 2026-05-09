# QA Runbooks CI/CD Integration Guide

## Overview
Integrate QA Runbooks with your CI/CD pipeline to automatically trigger test runs on new builds and receive results.

## Prerequisites
- Backend Functions must be enabled in your Base44 app settings
- CI/CD system with webhook/API support (GitHub Actions, GitLab CI, Jenkins, etc.)

## Architecture

### 1. Webhook Endpoints (Backend Functions Required)
Once backend functions are enabled, the following endpoints will be available:

```
POST /api/qa/trigger-test-run
POST /api/qa/webhook/build-complete
GET /api/qa/test-run/{runId}/status
```

### 2. Workflow

1. **Build Completes** → CI/CD sends webhook to Base44
2. **Test Run Created** → Backend function creates TestRun entity
3. **Tests Execute** → Automated or manual test execution
4. **Results Reported** → Results sent back to CI/CD
5. **Issues Created** → Failed tests auto-create QAIssue tickets

## Setup Steps

### Step 1: Enable Backend Functions
1. Go to Dashboard → Settings → Backend Functions
2. Enable backend functions for your app

### Step 2: Create Backend Function for Test Triggering

Create `functions/triggerTestRun.js`:

```javascript
export default async function triggerTestRun(request, context) {
  const { runbook_id, build_id, environment, commit_sha, branch } = request.body;
  
  // Create test run
  const testRun = await context.entities.TestRun.create({
    test_run_id: `tr_ci_${Date.now()}`,
    runbook_id,
    environment: environment || 'staging',
    device: {
      platform: 'ci',
      model: 'automated',
      os_version: 'N/A',
      app_version: build_id
    },
    started_at: new Date().toISOString(),
    status: 'in_progress',
    metadata: {
      build_id,
      commit_sha,
      branch,
      triggered_by: 'ci_cd'
    }
  });
  
  return {
    success: true,
    test_run_id: testRun.test_run_id,
    webhook_url: `${context.appUrl}/api/qa/results/${testRun.test_run_id}`
  };
}
```

### Step 3: GitHub Actions Example

```yaml
name: QA Test Run
on:
  push:
    branches: [main, develop]

jobs:
  trigger-qa:
    runs-on: ubuntu-latest
    steps:
      - name: Trigger QA Test Run
        run: |
          curl -X POST https://your-app.base44.app/api/qa/trigger-test-run \
            -H "Content-Type: application/json" \
            -d '{
              "runbook_id": "${{ secrets.QA_RUNBOOK_ID }}",
              "build_id": "${{ github.run_number }}",
              "commit_sha": "${{ github.sha }}",
              "branch": "${{ github.ref_name }}",
              "environment": "staging"
            }'
```

### Step 4: Jenkins Pipeline Example

```groovy
pipeline {
    agent any
    stages {
        stage('Trigger QA Tests') {
            steps {
                script {
                    def response = httpRequest(
                        url: 'https://your-app.base44.app/api/qa/trigger-test-run',
                        httpMode: 'POST',
                        contentType: 'APPLICATION_JSON',
                        requestBody: """
                        {
                            "runbook_id": "${env.QA_RUNBOOK_ID}",
                            "build_id": "${env.BUILD_NUMBER}",
                            "commit_sha": "${env.GIT_COMMIT}",
                            "branch": "${env.BRANCH_NAME}",
                            "environment": "staging"
                        }
                        """
                    )
                    def json = readJSON text: response.content
                    env.TEST_RUN_ID = json.test_run_id
                }
            }
        }
        
        stage('Wait for Results') {
            steps {
                script {
                    timeout(time: 30, unit: 'MINUTES') {
                        waitUntil {
                            def status = httpRequest(
                                url: "https://your-app.base44.app/api/qa/test-run/${env.TEST_RUN_ID}/status"
                            )
                            def json = readJSON text: status.content
                            return json.status == 'completed'
                        }
                    }
                }
            }
        }
    }
}
```

### Step 5: Create Results Webhook Handler

Create `functions/reportTestResults.js`:

```javascript
export default async function reportTestResults(request, context) {
  const { test_run_id, results } = request.body;
  
  // Process results
  for (const result of results) {
    await context.entities.TestResult.create({
      test_run_id,
      case_id: result.case_id,
      status: result.status,
      notes: result.notes,
      fail_report: result.fail_report,
      attachments: result.attachments || []
    });
    
    // Auto-create issue for failures
    if (result.status === 'fail' && result.fail_report) {
      const run = await context.entities.TestRun.filter({ test_run_id });
      const runbook = await context.entities.QARunbook.get(run[0].runbook_id);
      const testCase = runbook.test_cases.find(tc => tc.case_id === result.case_id);
      
      await context.entities.QAIssue.create({
        source: 'test_result_fail',
        addon_id: runbook.addon_id,
        runbook_id: run[0].runbook_id,
        runbook_title: runbook.title,
        test_run_id,
        case_id: result.case_id,
        test_case_title: testCase?.title,
        test_case_priority: testCase?.priority,
        environment: run[0].environment,
        device_info: run[0].device,
        fail_report: result.fail_report,
        status: 'open'
      });
    }
  }
  
  // Update test run status
  await context.entities.TestRun.update(test_run_id, {
    completed_at: new Date().toISOString(),
    status: 'completed'
  });
  
  return { success: true };
}
```

## Best Practices

1. **Use Environment Variables**: Store runbook IDs and API keys in CI/CD secrets
2. **Parallel Testing**: Trigger multiple runbooks for different test suites
3. **Failure Notifications**: Configure CI/CD to alert on test failures
4. **Status Badges**: Create badges showing latest test run status
5. **Automated Rollback**: Fail deployments if critical (P0) tests fail

## Status Reporting

Get test run status programmatically:

```bash
curl https://your-app.base44.app/api/qa/test-run/{test_run_id}/status
```

Response:
```json
{
  "status": "completed",
  "passed": 45,
  "failed": 2,
  "total": 47,
  "pass_rate": 95.7,
  "critical_failures": 0,
  "issues_created": 2
}
```

## Troubleshooting

**Issue**: Webhook not triggering
- Verify backend functions are enabled
- Check webhook URL is correct
- Review backend function logs

**Issue**: Tests not auto-completing
- Ensure test results are being submitted
- Check test run status in QA dashboard

**Issue**: Too many duplicate issues
- Implement deduplication logic in backend function
- Check existing issues before creating new ones