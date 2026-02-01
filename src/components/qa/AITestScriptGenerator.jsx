import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Code, Copy, Check, Loader2 } from 'lucide-react';

export default function AITestScriptGenerator({ testCase }) {
  const [framework, setFramework] = useState('playwright');
  const [generating, setGenerating] = useState(false);
  const [script, setScript] = useState('');
  const [copied, setCopied] = useState(false);

  const generateScript = async () => {
    setGenerating(true);
    try {
      const prompt = `You are a test automation expert. Generate a ${framework} test script for the following test case.

Test Case: ${testCase?.title || 'No test case selected'}
Priority: ${testCase?.priority || 'N/A'}
Steps:
${testCase?.steps?.map((step, i) => `${i + 1}. ${step}`).join('\n') || 'No steps provided'}

Expected Results:
${testCase?.expected?.map((exp, i) => `${i + 1}. ${exp}`).join('\n') || 'No expected results'}

Requirements:
- Use ${framework === 'playwright' ? 'Playwright with TypeScript' : 'Puppeteer with JavaScript'}
- Include proper waits and assertions
- Add error handling
- Use Page Object Model pattern where appropriate
- Include comments explaining key steps
- Make it production-ready

Generate the complete test script with imports, setup, and teardown.`;

      const response = await base44.integrations.Core.InvokeLLM({
        prompt,
        add_context_from_internet: false
      });

      setScript(response);
    } catch (error) {
      console.error('Failed to generate script:', error);
      setScript('Error generating script. Please try again.');
    } finally {
      setGenerating(false);
    }
  };

  const copyScript = () => {
    navigator.clipboard.writeText(script);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Code className="w-5 h-5" />
          AI Test Script Generator
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">Framework</label>
          <Select value={framework} onValueChange={setFramework}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="playwright">Playwright (TypeScript)</SelectItem>
              <SelectItem value="puppeteer">Puppeteer (JavaScript)</SelectItem>
              <SelectItem value="cypress">Cypress (JavaScript)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Button 
          onClick={generateScript} 
          disabled={generating || !testCase}
          className="w-full"
        >
          {generating ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Generating Script...
            </>
          ) : (
            <>
              <Code className="w-4 h-4 mr-2" />
              Generate Test Script
            </>
          )}
        </Button>

        {script && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Generated Script</label>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={copyScript}
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 mr-2" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 mr-2" />
                    Copy
                  </>
                )}
              </Button>
            </div>
            <Textarea 
              value={script}
              readOnly
              className="font-mono text-xs h-96"
            />
          </div>
        )}

        {!testCase && (
          <p className="text-sm text-gray-500 text-center">
            Select a test case to generate script
          </p>
        )}
      </CardContent>
    </Card>
  );
}