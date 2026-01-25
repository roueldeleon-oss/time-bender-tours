import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Brain, AlertTriangle, CheckCircle, Copy } from 'lucide-react';

export default function AIBugTriageAssistant({ issue, allIssues }) {
  const [analysis, setAnalysis] = useState(null);

  const analyzeIssue = useMutation({
    mutationFn: async () => {
      const prompt = `You are a senior QA engineer and bug triage expert. Analyze this bug report:

**Bug Report:**
Source: ${issue.source}
Add-on: ${issue.addon_id}
Status: ${issue.status}
Test Case: ${issue.case_id || 'N/A'}

${issue.fail_report ? `
**Failure Details:**
Summary: ${issue.fail_report.summary || 'N/A'}
Expected: ${issue.fail_report.expected || 'N/A'}
Actual: ${issue.fail_report.actual || 'N/A'}
Steps to Reproduce:
${issue.fail_report.steps_to_reproduce?.join('\n') || 'N/A'}
Severity: ${issue.fail_report.severity || 'N/A'}
Frequency: ${issue.fail_report.frequency || 'N/A'}
Suggested Fix: ${issue.fail_report.suggested_fix_or_change || 'N/A'}
` : ''}

**Other Issues for Duplicate Detection:**
${allIssues.slice(0, 20).map(i => `- [${i.addon_id}] ${i.fail_report?.summary || 'N/A'}`).join('\n')}

Provide a comprehensive triage analysis with:
1. Automatic category (UI, Backend, Integration, Performance, Security, Data)
2. Suggested duplicate issues (if any, with IDs)
3. Root cause hypothesis
4. Debugging steps (5-7 specific steps)
5. Priority recommendation (P0-P3) with justification
6. Estimated complexity (Low/Medium/High)
7. Suggested owner/team

Return JSON format.`;

      const result = await base44.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: {
          type: 'object',
          properties: {
            category: { type: 'string' },
            duplicate_of: { type: 'array', items: { type: 'string' } },
            root_cause_hypothesis: { type: 'string' },
            debugging_steps: { type: 'array', items: { type: 'string' } },
            priority_recommendation: { type: 'string' },
            priority_justification: { type: 'string' },
            complexity: { type: 'string' },
            suggested_owner: { type: 'string' },
            additional_notes: { type: 'string' }
          }
        }
      });

      return result;
    },
    onSuccess: (data) => {
      setAnalysis(data);
    }
  });

  const applyAnalysis = async () => {
    const newTags = [analysis.category, analysis.complexity];
    await base44.entities.QAIssue.update(issue.id, {
      tags: newTags,
      resolution_notes: `AI Analysis:\n${analysis.root_cause_hypothesis}\n\nPriority: ${analysis.priority_recommendation}\n${analysis.priority_justification}`
    });
    alert('Analysis applied to issue!');
    window.location.reload();
  };

  return (
    <Card className="neumorphic-card mt-4">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Brain className="w-5 h-5 text-purple-500" />
          AI Bug Triage Assistant
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {!analysis ? (
          <Button
            onClick={() => analyzeIssue.mutate()}
            disabled={analyzeIssue.isPending}
            className="w-full bg-purple-600"
          >
            {analyzeIssue.isPending ? 'Analyzing...' : 'Run AI Analysis'}
          </Button>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-blue-50 p-3 rounded">
                <p className="text-xs text-gray-600">Category</p>
                <p className="font-bold text-blue-600">{analysis.category}</p>
              </div>
              <div className="bg-purple-50 p-3 rounded">
                <p className="text-xs text-gray-600">Complexity</p>
                <p className="font-bold text-purple-600">{analysis.complexity}</p>
              </div>
              <div className="bg-yellow-50 p-3 rounded">
                <p className="text-xs text-gray-600">Priority</p>
                <p className="font-bold text-yellow-600">{analysis.priority_recommendation}</p>
              </div>
              <div className="bg-green-50 p-3 rounded">
                <p className="text-xs text-gray-600">Owner</p>
                <p className="font-bold text-green-600">{analysis.suggested_owner}</p>
              </div>
            </div>

            {analysis.duplicate_of && analysis.duplicate_of.length > 0 && (
              <div className="bg-orange-50 p-3 rounded">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="w-4 h-4 text-orange-600" />
                  <p className="font-semibold text-orange-800">Possible Duplicates</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {analysis.duplicate_of.map((dup, idx) => (
                    <Badge key={idx} variant="outline" className="text-orange-700">{dup}</Badge>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-gray-50 p-4 rounded">
              <h4 className="font-semibold text-sm mb-2">Root Cause Hypothesis</h4>
              <p className="text-sm text-gray-700">{analysis.root_cause_hypothesis}</p>
            </div>

            <div className="bg-gray-50 p-4 rounded">
              <h4 className="font-semibold text-sm mb-2">Priority Justification</h4>
              <p className="text-sm text-gray-700">{analysis.priority_justification}</p>
            </div>

            <div className="bg-gray-50 p-4 rounded">
              <h4 className="font-semibold text-sm mb-3">Debugging Steps</h4>
              <ol className="space-y-2">
                {analysis.debugging_steps.map((step, idx) => (
                  <li key={idx} className="text-sm text-gray-700 flex gap-2">
                    <span className="font-bold text-indigo-600">{idx + 1}.</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            {analysis.additional_notes && (
              <div className="bg-blue-50 p-3 rounded text-sm text-gray-700">
                <strong>Notes:</strong> {analysis.additional_notes}
              </div>
            )}

            <div className="flex gap-2">
              <Button onClick={applyAnalysis} className="flex-1 bg-green-600">
                <CheckCircle className="w-4 h-4 mr-2" />
                Apply to Issue
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  const text = JSON.stringify(analysis, null, 2);
                  navigator.clipboard.writeText(text);
                  alert('Analysis copied!');
                }}
              >
                <Copy className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}