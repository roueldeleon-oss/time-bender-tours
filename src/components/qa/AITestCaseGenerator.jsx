import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Sparkles, Loader2, Plus, X } from 'lucide-react';

export default function AITestCaseGenerator({ runbook, onAddTestCase }) {
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const generateTestCases = async () => {
    setLoading(true);
    try {
      const existingCases = runbook.test_cases.map(tc => ({
        title: tc.title,
        priority: tc.priority,
        steps: tc.steps,
        expected: tc.expected
      }));

      const prompt = `You are a QA testing expert. Analyze this test runbook and suggest NEW test cases to cover edge scenarios, error conditions, and variations not currently tested.

Runbook: ${runbook.title}
Description: ${runbook.description || 'N/A'}

Existing Test Cases:
${JSON.stringify(existingCases, null, 2)}

Generate 3-5 NEW test cases that cover:
- Edge cases and boundary conditions
- Error handling scenarios
- Alternative user flows
- Performance/load scenarios
- Security considerations
- Accessibility requirements

Each test case should be distinct from existing ones and focus on scenarios that could reveal bugs or issues.`;

      const response = await base44.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: {
          type: "object",
          properties: {
            suggested_test_cases: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  priority: { type: "string", enum: ["P0", "P1", "P2", "P3"] },
                  rationale: { type: "string" },
                  steps: { type: "array", items: { type: "string" } },
                  expected: { type: "array", items: { type: "string" } }
                }
              }
            }
          }
        }
      });

      setSuggestions(response.suggested_test_cases || []);
      setShowSuggestions(true);
    } catch (error) {
      console.error('Failed to generate test cases:', error);
      alert('Failed to generate test cases. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddTestCase = (suggestion) => {
    const newTestCase = {
      case_id: `tc_ai_${Date.now()}`,
      title: suggestion.title,
      priority: suggestion.priority,
      steps: suggestion.steps,
      expected: suggestion.expected
    };
    onAddTestCase(newTestCase);
    setSuggestions(prev => prev.filter(s => s !== suggestion));
  };

  const handleDismiss = (suggestion) => {
    setSuggestions(prev => prev.filter(s => s !== suggestion));
  };

  if (!showSuggestions) {
    return (
      <Card className="border-purple-200 bg-purple-50">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-purple-100 rounded-full">
                <Sparkles className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">AI Test Case Generator</h3>
                <p className="text-sm text-gray-600">
                  Let AI suggest edge cases and scenarios you might have missed
                </p>
              </div>
            </div>
            <Button
              onClick={generateTestCases}
              disabled={loading}
              className="bg-purple-600 hover:bg-purple-700"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  Generate Suggestions
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-purple-200">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-600" />
            AI-Generated Test Case Suggestions
          </CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowSuggestions(false)}
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {suggestions.length === 0 ? (
          <p className="text-center text-gray-600 py-4">
            All suggestions have been reviewed!
          </p>
        ) : (
          suggestions.map((suggestion, idx) => (
            <div key={idx} className="border rounded-lg p-4 bg-white">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h4 className="font-semibold text-gray-900">{suggestion.title}</h4>
                    <Badge className="bg-purple-100 text-purple-800">{suggestion.priority}</Badge>
                  </div>
                  <p className="text-sm text-gray-600 mb-3">
                    <strong>Why this matters:</strong> {suggestion.rationale}
                  </p>
                </div>
              </div>

              <div className="space-y-3 mb-4">
                <div>
                  <p className="text-xs font-semibold text-gray-700 mb-1">STEPS:</p>
                  <ol className="list-decimal list-inside space-y-1">
                    {suggestion.steps.map((step, i) => (
                      <li key={i} className="text-sm text-gray-600">{step}</li>
                    ))}
                  </ol>
                </div>
                <div>
                  <p className="text-xs font-semibold text-gray-700 mb-1">EXPECTED RESULTS:</p>
                  <ul className="list-disc list-inside space-y-1">
                    {suggestion.expected.map((exp, i) => (
                      <li key={i} className="text-sm text-gray-600">{exp}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  size="sm"
                  onClick={() => handleAddTestCase(suggestion)}
                  className="bg-green-600 hover:bg-green-700"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Add to Runbook
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleDismiss(suggestion)}
                >
                  <X className="w-4 h-4 mr-1" />
                  Dismiss
                </Button>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}