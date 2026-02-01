import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Eye, Upload, Loader2, AlertTriangle, CheckCircle } from 'lucide-react';

export default function AIVisualRegression() {
  const [comparing, setComparing] = useState(false);
  const [baselineFile, setBaselineFile] = useState(null);
  const [currentFile, setCurrentFile] = useState(null);
  const [results, setResults] = useState(null);

  const handleFileChange = (type, event) => {
    const file = event.target.files[0];
    if (file) {
      if (type === 'baseline') {
        setBaselineFile(file);
      } else {
        setCurrentFile(file);
      }
    }
  };

  const compareScreenshots = async () => {
    if (!baselineFile || !currentFile) return;

    setComparing(true);
    try {
      // Upload both files
      const [baselineUpload, currentUpload] = await Promise.all([
        base44.integrations.Core.UploadFile({ file: baselineFile }),
        base44.integrations.Core.UploadFile({ file: currentFile })
      ]);

      const prompt = `You are a visual regression testing expert. Compare these two screenshots and identify any visual differences.

Baseline Screenshot: ${baselineUpload.file_url}
Current Screenshot: ${currentUpload.file_url}

Analyze and report:
1. Layout differences (positioning, sizing, spacing)
2. Color/style changes
3. Missing or extra elements
4. Text changes
5. Image differences
6. Overall visual impact (critical, major, minor, cosmetic)

Return a JSON object with:
{
  "has_differences": boolean,
  "severity": "critical" | "major" | "minor" | "cosmetic" | "none",
  "summary": "Brief overall assessment",
  "differences": [
    {
      "type": "layout" | "color" | "element" | "text" | "image",
      "description": "What changed",
      "location": "Where on the page",
      "impact": "How it affects user experience"
    }
  ],
  "recommendation": "Should this pass visual regression test?"
}`;

      const response = await base44.integrations.Core.InvokeLLM({
        prompt,
        add_context_from_internet: false,
        file_urls: [baselineUpload.file_url, currentUpload.file_url],
        response_json_schema: {
          type: 'object',
          properties: {
            has_differences: { type: 'boolean' },
            severity: { type: 'string' },
            summary: { type: 'string' },
            differences: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  type: { type: 'string' },
                  description: { type: 'string' },
                  location: { type: 'string' },
                  impact: { type: 'string' }
                }
              }
            },
            recommendation: { type: 'string' }
          }
        }
      });

      setResults({
        ...response,
        baselineUrl: baselineUpload.file_url,
        currentUrl: currentUpload.file_url
      });
    } catch (error) {
      console.error('Comparison failed:', error);
      setResults({
        has_differences: true,
        severity: 'critical',
        summary: 'Comparison failed due to error',
        differences: [{ 
          type: 'error',
          description: error.message,
          location: 'N/A',
          impact: 'Unable to complete visual regression test'
        }],
        recommendation: 'Retry comparison'
      });
    } finally {
      setComparing(false);
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'critical':
        return 'text-red-600 bg-red-50';
      case 'major':
        return 'text-orange-600 bg-orange-50';
      case 'minor':
        return 'text-yellow-600 bg-yellow-50';
      case 'cosmetic':
        return 'text-blue-600 bg-blue-50';
      case 'none':
        return 'text-green-600 bg-green-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Eye className="w-5 h-5" />
          AI Visual Regression Detector
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Baseline Screenshot</label>
            <div className="relative">
              <Input
                type="file"
                accept="image/*"
                onChange={(e) => handleFileChange('baseline', e)}
                className="cursor-pointer"
              />
              {baselineFile && (
                <p className="text-xs text-green-600 mt-1">✓ {baselineFile.name}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Current Screenshot</label>
            <div className="relative">
              <Input
                type="file"
                accept="image/*"
                onChange={(e) => handleFileChange('current', e)}
                className="cursor-pointer"
              />
              {currentFile && (
                <p className="text-xs text-green-600 mt-1">✓ {currentFile.name}</p>
              )}
            </div>
          </div>
        </div>

        <Button 
          onClick={compareScreenshots} 
          disabled={comparing || !baselineFile || !currentFile}
          className="w-full"
        >
          {comparing ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Analyzing Screenshots...
            </>
          ) : (
            <>
              <Eye className="w-4 h-4 mr-2" />
              Compare Screenshots
            </>
          )}
        </Button>

        {results && (
          <div className="space-y-4 mt-6">
            <div className={`p-4 rounded-lg ${getSeverityColor(results.severity)}`}>
              <div className="flex items-center gap-2 mb-2">
                {results.has_differences ? (
                  <AlertTriangle className="w-5 h-5" />
                ) : (
                  <CheckCircle className="w-5 h-5" />
                )}
                <div className="font-semibold capitalize">
                  {results.severity} {results.has_differences ? 'Differences Detected' : 'No Differences'}
                </div>
              </div>
              <p className="text-sm">{results.summary}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Baseline</label>
                {results.baselineUrl && (
                  <img 
                    src={results.baselineUrl} 
                    alt="Baseline" 
                    className="w-full border rounded-lg"
                  />
                )}
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Current</label>
                {results.currentUrl && (
                  <img 
                    src={results.currentUrl} 
                    alt="Current" 
                    className="w-full border rounded-lg"
                  />
                )}
              </div>
            </div>

            {results.differences && results.differences.length > 0 && (
              <div className="space-y-2">
                <h4 className="font-semibold">Detected Differences</h4>
                {results.differences.map((diff, i) => (
                  <div key={i} className="p-3 border rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xs px-2 py-1 bg-gray-100 rounded capitalize">
                        {diff.type}
                      </span>
                      <span className="text-sm font-medium">{diff.location}</span>
                    </div>
                    <p className="text-sm text-gray-700 mb-1">{diff.description}</p>
                    <p className="text-xs text-gray-500">
                      <strong>Impact:</strong> {diff.impact}
                    </p>
                  </div>
                ))}
              </div>
            )}

            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <strong className="text-sm text-blue-900">Recommendation:</strong>
              <p className="text-sm text-blue-800 mt-1">{results.recommendation}</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}