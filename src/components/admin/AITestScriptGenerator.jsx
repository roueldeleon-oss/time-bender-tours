import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Sparkles, Copy, Code, FileText } from 'lucide-react';

export default function AITestScriptGenerator() {
  const [userFlow, setUserFlow] = useState('');
  const [generatedScript, setGeneratedScript] = useState(null);
  const [scriptType, setScriptType] = useState('manual');

  const generateScript = useMutation({
    mutationFn: async () => {
      const prompt = `You are a QA automation expert. Generate a ${scriptType === 'manual' ? 'detailed manual test script' : 'automated test code'} for the following user flow in a React web application:

User Flow:
${userFlow}

${scriptType === 'manual' ? `
Generate a detailed manual test script with:
1. Test Case ID and Name
2. Preconditions
3. Step-by-step instructions (numbered)
4. Expected results for each step
5. Priority level (P0-P3)
6. Estimated time
` : `
Generate automated test code using Jest and React Testing Library with:
1. Test suite setup
2. Mock data and dependencies
3. Step-by-step test assertions
4. Clean, maintainable code with comments
`}

Format your response as JSON with this structure:
{
  "test_case_id": "TC-XXX",
  "name": "Test Case Name",
  "priority": "P0/P1/P2/P3",
  "estimated_time": "X minutes",
  "preconditions": ["condition 1", "condition 2"],
  "steps": [
    {"step": 1, "action": "what to do", "expected": "what should happen"}
  ],
  ${scriptType === 'automated' ? '"code": "complete test code",' : ''}
  "notes": "additional notes"
}`;

      const result = await base44.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: {
          type: 'object',
          properties: {
            test_case_id: { type: 'string' },
            name: { type: 'string' },
            priority: { type: 'string' },
            estimated_time: { type: 'string' },
            preconditions: { type: 'array', items: { type: 'string' } },
            steps: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  step: { type: 'number' },
                  action: { type: 'string' },
                  expected: { type: 'string' }
                }
              }
            },
            code: { type: 'string' },
            notes: { type: 'string' }
          }
        }
      });

      return result;
    },
    onSuccess: (data) => {
      setGeneratedScript(data);
    }
  });

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert('Copied to clipboard!');
  };

  return (
    <Card className="neumorphic-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-purple-500" />
          AI Test Script Generator
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <label className="text-sm font-semibold text-gray-700 mb-2 block">Describe User Flow</label>
          <Textarea
            placeholder="Example: User logs in, navigates to tours page, selects a tour, starts tour experience, completes first stop..."
            value={userFlow}
            onChange={(e) => setUserFlow(e.target.value)}
            className="min-h-32"
          />
        </div>

        <div className="flex gap-2">
          <Button
            variant={scriptType === 'manual' ? 'default' : 'outline'}
            onClick={() => setScriptType('manual')}
            size="sm"
          >
            <FileText className="w-4 h-4 mr-2" />
            Manual Test
          </Button>
          <Button
            variant={scriptType === 'automated' ? 'default' : 'outline'}
            onClick={() => setScriptType('automated')}
            size="sm"
          >
            <Code className="w-4 h-4 mr-2" />
            Automated Test
          </Button>
        </div>

        <Button
          onClick={() => generateScript.mutate()}
          disabled={!userFlow || generateScript.isPending}
          className="w-full bg-purple-600"
        >
          {generateScript.isPending ? 'Generating...' : 'Generate Test Script'}
        </Button>

        {generatedScript && (
          <div className="space-y-4 mt-6 p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-lg">{generatedScript.name}</h3>
                <div className="flex gap-2 mt-1">
                  <Badge className="bg-indigo-500">{generatedScript.test_case_id}</Badge>
                  <Badge className="bg-yellow-500">{generatedScript.priority}</Badge>
                  <Badge variant="outline">{generatedScript.estimated_time}</Badge>
                </div>
              </div>
            </div>

            {generatedScript.preconditions && generatedScript.preconditions.length > 0 && (
              <div>
                <h4 className="font-semibold text-sm text-gray-700 mb-2">Preconditions:</h4>
                <ul className="list-disc list-inside space-y-1">
                  {generatedScript.preconditions.map((pre, idx) => (
                    <li key={idx} className="text-sm text-gray-600">{pre}</li>
                  ))}
                </ul>
              </div>
            )}

            <div>
              <h4 className="font-semibold text-sm text-gray-700 mb-2">Test Steps:</h4>
              <div className="space-y-2">
                {generatedScript.steps.map((step, idx) => (
                  <div key={idx} className="bg-white p-3 rounded border-l-4 border-indigo-500">
                    <p className="font-semibold text-sm">Step {step.step}: {step.action}</p>
                    <p className="text-xs text-gray-600 mt-1">Expected: {step.expected}</p>
                  </div>
                ))}
              </div>
            </div>

            {generatedScript.code && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold text-sm text-gray-700">Generated Code:</h4>
                  <Button size="sm" variant="outline" onClick={() => copyToClipboard(generatedScript.code)}>
                    <Copy className="w-4 h-4 mr-2" />
                    Copy Code
                  </Button>
                </div>
                <pre className="bg-gray-900 text-green-400 p-4 rounded text-xs overflow-x-auto">
                  <code>{generatedScript.code}</code>
                </pre>
              </div>
            )}

            {generatedScript.notes && (
              <div className="text-sm text-gray-600 border-t pt-3">
                <strong>Notes:</strong> {generatedScript.notes}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}