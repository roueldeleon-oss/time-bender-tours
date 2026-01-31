import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader2, Sparkles, AlertTriangle, Link as LinkIcon } from 'lucide-react';

export default function AIBugTriageAssistant({ issue, onUpdate }) {
  const [loading, setLoading] = useState(false);
  const [triage, setTriage] = useState(null);

  useEffect(() => {
    if (issue && issue.fail_report) {
      analyzeIssue();
    }
  }, [issue]);

  const analyzeIssue = async () => {
    setLoading(true);
    try {
      // Get all existing issues to find similar ones
      const allIssues = await base44.entities.QAIssue.list('-created_date', 100);
      const otherIssues = allIssues.filter(i => i.id !== issue.id).map(i => ({
        id: i.id,
        summary: i.fail_report?.summary,
        status: i.status,
        priority: i.test_case_priority
      }));

      const prompt = `You are a bug triage expert. Analyze this QA issue and provide triage recommendations.

Issue Details:
- Runbook: ${issue.runbook_title}
- Test Case: ${issue.test_case_title}
- Current Priority: ${issue.test_case_priority}
- Environment: ${issue.environment}
- Device: ${issue.device_info?.platform} ${issue.device_info?.model}

Failure Report:
Summary: ${issue.fail_report?.summary}
Expected: ${issue.fail_report?.expected}
Actual: ${issue.fail_report?.actual}
Frequency: ${issue.fail_report?.frequency}

Attachments: ${issue.attachments?.length || 0} files attached

Analyze this issue and provide:
1. Suggested priority level (P0-P3) with justification
2. Affected component/area (e.g., UI, Backend, Authentication, Navigation, etc.)
3. Estimated severity (critical, high, medium, low)
4. Quick diagnosis of the root cause
5. Recommended next steps
6. Similar issues from the list below (by ID if any match)

Other Issues:
${JSON.stringify(otherIssues.slice(0, 20), null, 2)}`;

      const response = await base44.integrations.Core.InvokeLLM({
        prompt,
        file_urls: issue.attachments?.slice(0, 3), // Include up to 3 attachments for vision analysis
        response_json_schema: {
          type: "object",
          properties: {
            suggested_priority: {
              type: "string",
              enum: ["P0", "P1", "P2", "P3"]
            },
            priority_justification: { type: "string" },
            affected_component: { type: "string" },
            severity: {
              type: "string",
              enum: ["critical", "high", "medium", "low"]
            },
            root_cause_hypothesis: { type: "string" },
            recommended_actions: {
              type: "array",
              items: { type: "string" }
            },
            similar_issue_ids: {
              type: "array",
              items: { type: "string" }
            },
            tags: {
              type: "array",
              items: { type: "string" }
            }
          }
        }
      });

      setTriage(response);
    } catch (error) {
      console.error('Failed to analyze issue:', error);
      alert('Failed to analyze issue. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const applyTriage = async () => {
    if (!triage) return;
    
    await onUpdate({
      test_case_priority: triage.suggested_priority,
      tags: triage.tags || []
    });
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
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
        <CardContent className="pt-6 flex items-center justify-center py-8">
          <div className="text-center">
            <Loader2 className="w-8 h-8 animate-spin text-purple-600 mx-auto mb-3" />
            <p className="text-sm text-gray-600">AI is analyzing the issue...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!triage) return null;

  return (
    <Card className="border-purple-200 bg-purple-50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-purple-600" />
          AI Triage Analysis
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white p-3 rounded-lg">
            <p className="text-xs text-gray-600 mb-1">Suggested Priority</p>
            <Badge className="bg-purple-600 text-lg">{triage.suggested_priority}</Badge>
          </div>
          <div className="bg-white p-3 rounded-lg">
            <p className="text-xs text-gray-600 mb-1">Severity</p>
            <Badge className={getSeverityColor(triage.severity)}>
              {triage.severity?.toUpperCase()}
            </Badge>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg">
          <h4 className="font-semibold text-gray-900 mb-2">Affected Component</h4>
          <Badge variant="outline" className="text-sm">{triage.affected_component}</Badge>
        </div>

        <div className="bg-white p-4 rounded-lg">
          <h4 className="font-semibold text-gray-900 mb-2">Priority Justification</h4>
          <p className="text-sm text-gray-700">{triage.priority_justification}</p>
        </div>

        <div className="bg-white p-4 rounded-lg">
          <h4 className="font-semibold text-gray-900 mb-2">Root Cause Hypothesis</h4>
          <p className="text-sm text-gray-700">{triage.root_cause_hypothesis}</p>
        </div>

        {triage.recommended_actions && triage.recommended_actions.length > 0 && (
          <div className="bg-white p-4 rounded-lg">
            <h4 className="font-semibold text-gray-900 mb-2">Recommended Actions</h4>
            <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
              {triage.recommended_actions.map((action, idx) => (
                <li key={idx}>{action}</li>
              ))}
            </ul>
          </div>
        )}

        {triage.similar_issue_ids && triage.similar_issue_ids.length > 0 && (
          <div className="bg-white p-4 rounded-lg">
            <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
              <LinkIcon className="w-4 h-4" />
              Similar Issues Found
            </h4>
            <p className="text-sm text-gray-600 mb-2">
              {triage.similar_issue_ids.length} potentially related issue(s)
            </p>
            <div className="flex flex-wrap gap-2">
              {triage.similar_issue_ids.map((issueId, idx) => (
                <Badge key={idx} variant="outline" className="text-xs">
                  #{issueId.slice(-8)}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {triage.tags && triage.tags.length > 0 && (
          <div className="bg-white p-4 rounded-lg">
            <h4 className="font-semibold text-gray-900 mb-2">Suggested Tags</h4>
            <div className="flex flex-wrap gap-2">
              {triage.tags.map((tag, idx) => (
                <Badge key={idx} variant="outline">{tag}</Badge>
              ))}
            </div>
          </div>
        )}

        <Button onClick={applyTriage} className="w-full bg-purple-600 hover:bg-purple-700">
          Apply AI Recommendations
        </Button>
      </CardContent>
    </Card>
  );
}