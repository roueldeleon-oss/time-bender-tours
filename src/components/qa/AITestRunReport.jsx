import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Sparkles, Loader2, Copy, Download, CheckCircle, AlertTriangle, XCircle } from 'lucide-react';

export default function AITestRunReport({ testRun, runbook, results }) {
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState(null);
  const [editedReport, setEditedReport] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (testRun && runbook && results.length > 0) {
      generateReport();
    }
  }, [testRun, runbook, results]);

  const generateReport = async () => {
    setLoading(true);
    try {
      const passed = results.filter(r => r.status === 'pass').length;
      const failed = results.filter(r => r.status === 'fail').length;
      const total = results.length;

      const failedResults = results.filter(r => r.status === 'fail').map(r => {
        const testCase = runbook.test_cases.find(tc => tc.case_id === r.case_id);
        return {
          case_id: r.case_id,
          title: testCase?.title,
          priority: testCase?.priority,
          fail_report: r.fail_report
        };
      });

      const prompt = `You are a QA reporting expert. Generate a professional test run report based on the following data:

Test Run Information:
- Runbook: ${runbook.title}
- Environment: ${testRun.environment}
- Device: ${testRun.device?.model} (${testRun.device?.os_version})
- Started: ${new Date(testRun.started_at).toLocaleString()}
- Completed: ${new Date(testRun.completed_at).toLocaleString()}

Test Results Summary:
- Total Tests: ${total}
- Passed: ${passed}
- Failed: ${failed}
- Pass Rate: ${((passed/total)*100).toFixed(1)}%

Failed Test Cases:
${JSON.stringify(failedResults, null, 2)}

Generate a comprehensive report that includes:
1. Executive Summary (2-3 sentences)
2. Test Coverage Overview
3. Critical Failures (P0/P1 issues with impact analysis)
4. Key Findings and Patterns
5. Risk Assessment
6. Recommendations for Next Steps

Make it professional, actionable, and highlight the most important issues first.`;

      const response = await base44.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: {
          type: "object",
          properties: {
            executive_summary: { type: "string" },
            test_coverage: { type: "string" },
            critical_failures: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  test_case: { type: "string" },
                  priority: { type: "string" },
                  impact: { type: "string" },
                  recommendation: { type: "string" }
                }
              }
            },
            key_findings: { type: "array", items: { type: "string" } },
            risk_level: { type: "string", enum: ["low", "medium", "high", "critical"] },
            recommendations: { type: "array", items: { type: "string" } },
            full_report: { type: "string" }
          }
        }
      });

      setReport(response);
      setEditedReport(response.full_report);
    } catch (error) {
      console.error('Failed to generate report:', error);
      alert('Failed to generate AI report. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(editedReport);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadReport = () => {
    const blob = new Blob([editedReport], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `test-report-${testRun.test_run_id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getRiskColor = (risk) => {
    switch (risk) {
      case 'critical': return 'bg-red-600';
      case 'high': return 'bg-orange-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  if (loading) {
    return (
      <Card className="border-purple-200">
        <CardContent className="pt-6 flex items-center justify-center py-12">
          <div className="text-center">
            <Loader2 className="w-12 h-12 animate-spin text-purple-600 mx-auto mb-4" />
            <p className="text-gray-600">AI is analyzing test results...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!report) return null;

  const passed = results.filter(r => r.status === 'pass').length;
  const failed = results.filter(r => r.status === 'fail').length;
  const total = results.length;

  return (
    <div className="space-y-6">
      <Card className="border-purple-200">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-600" />
              AI-Generated Test Report
            </CardTitle>
            <Badge className={getRiskColor(report.risk_level)}>
              {report.risk_level?.toUpperCase()} RISK
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Executive Summary */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-2">Executive Summary</h3>
            <p className="text-gray-700">{report.executive_summary}</p>
          </div>

          {/* Stats Overview */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-gray-50 p-4 rounded-lg text-center">
              <div className="text-3xl font-bold text-gray-900">{total}</div>
              <div className="text-sm text-gray-600">Total Tests</div>
            </div>
            <div className="bg-green-50 p-4 rounded-lg text-center">
              <div className="flex items-center justify-center gap-1">
                <CheckCircle className="w-6 h-6 text-green-600" />
                <div className="text-3xl font-bold text-green-600">{passed}</div>
              </div>
              <div className="text-sm text-gray-600">Passed</div>
            </div>
            <div className="bg-red-50 p-4 rounded-lg text-center">
              <div className="flex items-center justify-center gap-1">
                <XCircle className="w-6 h-6 text-red-600" />
                <div className="text-3xl font-bold text-red-600">{failed}</div>
              </div>
              <div className="text-sm text-gray-600">Failed</div>
            </div>
          </div>

          {/* Critical Failures */}
          {report.critical_failures && report.critical_failures.length > 0 && (
            <div>
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-600" />
                Critical Failures
              </h3>
              <div className="space-y-3">
                {report.critical_failures.map((failure, idx) => (
                  <div key={idx} className="bg-red-50 border-l-4 border-red-500 p-4 rounded">
                    <div className="flex items-start justify-between mb-2">
                      <div className="font-semibold text-red-900">{failure.test_case}</div>
                      <Badge className="bg-red-600">{failure.priority}</Badge>
                    </div>
                    <p className="text-sm text-gray-700 mb-2">
                      <strong>Impact:</strong> {failure.impact}
                    </p>
                    <p className="text-sm text-gray-700">
                      <strong>Recommendation:</strong> {failure.recommendation}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Key Findings */}
          {report.key_findings && report.key_findings.length > 0 && (
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Key Findings</h3>
              <ul className="list-disc list-inside space-y-1 text-gray-700">
                {report.key_findings.map((finding, idx) => (
                  <li key={idx}>{finding}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Recommendations */}
          {report.recommendations && report.recommendations.length > 0 && (
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Recommendations</h3>
              <ul className="list-disc list-inside space-y-1 text-gray-700">
                {report.recommendations.map((rec, idx) => (
                  <li key={idx}>{rec}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Full Report Editor */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-2">Full Report (Editable)</h3>
            <Textarea
              value={editedReport}
              onChange={(e) => setEditedReport(e.target.value)}
              className="min-h-[300px] font-mono text-sm"
            />
            <div className="flex gap-2 mt-3">
              <Button onClick={copyToClipboard} variant="outline">
                {copied ? <CheckCircle className="w-4 h-4 mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
                {copied ? 'Copied!' : 'Copy Report'}
              </Button>
              <Button onClick={downloadReport} variant="outline">
                <Download className="w-4 h-4 mr-2" />
                Download
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}