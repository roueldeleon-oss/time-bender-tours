import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CheckCircle2, XCircle, AlertCircle, Loader2, Database } from 'lucide-react';

export default function AIDataValidator() {
  const [validating, setValidating] = useState(false);
  const [entity, setEntity] = useState('Tour');
  const [validationType, setValidationType] = useState('schema');
  const [results, setResults] = useState(null);

  const entities = [
    'Tour', 'TourStop', 'Neighborhood', 'NeighborhoodPOI', 
    'UserEntitlement', 'Product', 'Bundle', 'TourRating',
    'UserProgress', 'Achievement', 'QARunbook', 'TestResult'
  ];

  const validateData = async () => {
    setValidating(true);
    try {
      const data = await base44.asServiceRole.entities[entity].list();
      
      const prompt = `You are a data quality expert. Analyze the following ${entity} entity data and validate it.

Validation Type: ${validationType}

Data Sample (first 5 records):
${JSON.stringify(data.slice(0, 5), null, 2)}

Total Records: ${data.length}

${validationType === 'schema' ? `
Check for:
1. Required fields missing
2. Data type inconsistencies
3. Invalid enum values
4. Null values where not allowed
5. Field length violations
` : validationType === 'business_logic' ? `
Check for:
1. Premium tours have valid tour_type
2. Entitlements reference valid products
3. Ratings are within valid range (1-5)
4. Dates are logical (created < updated)
5. References to other entities are valid
` : `
Check for:
1. Duplicate records
2. Orphaned references
3. Data anomalies
4. Missing expected relationships
5. Inconsistent states
`}

Return a JSON object with:
{
  "status": "pass" | "fail" | "warning",
  "summary": "Overall summary",
  "issues": [
    {
      "severity": "blocker" | "high" | "medium" | "low",
      "issue": "Description",
      "affected_records": number,
      "recommendation": "How to fix"
    }
  ],
  "stats": {
    "total_records": number,
    "valid_records": number,
    "invalid_records": number
  }
}`;

      const response = await base44.integrations.Core.InvokeLLM({
        prompt,
        add_context_from_internet: false,
        response_json_schema: {
          type: 'object',
          properties: {
            status: { type: 'string' },
            summary: { type: 'string' },
            issues: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  severity: { type: 'string' },
                  issue: { type: 'string' },
                  affected_records: { type: 'number' },
                  recommendation: { type: 'string' }
                }
              }
            },
            stats: {
              type: 'object',
              properties: {
                total_records: { type: 'number' },
                valid_records: { type: 'number' },
                invalid_records: { type: 'number' }
              }
            }
          }
        }
      });

      setResults(response);
    } catch (error) {
      console.error('Validation failed:', error);
      setResults({
        status: 'fail',
        summary: 'Validation failed due to error',
        issues: [{ 
          severity: 'blocker', 
          issue: error.message,
          affected_records: 0,
          recommendation: 'Check entity name and permissions'
        }],
        stats: { total_records: 0, valid_records: 0, invalid_records: 0 }
      });
    } finally {
      setValidating(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pass':
        return <CheckCircle2 className="w-5 h-5 text-green-600" />;
      case 'warning':
        return <AlertCircle className="w-5 h-5 text-yellow-600" />;
      case 'fail':
        return <XCircle className="w-5 h-5 text-red-600" />;
      default:
        return null;
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'blocker':
        return 'bg-red-100 text-red-800';
      case 'high':
        return 'bg-orange-100 text-orange-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'low':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Database className="w-5 h-5" />
          AI Data Validator
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Entity</label>
            <Select value={entity} onValueChange={setEntity}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {entities.map(e => (
                  <SelectItem key={e} value={e}>{e}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Validation Type</label>
            <Select value={validationType} onValueChange={setValidationType}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="schema">Schema Validation</SelectItem>
                <SelectItem value="business_logic">Business Logic</SelectItem>
                <SelectItem value="data_quality">Data Quality</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <Button 
          onClick={validateData} 
          disabled={validating}
          className="w-full"
        >
          {validating ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Validating...
            </>
          ) : (
            <>
              <Database className="w-4 h-4 mr-2" />
              Run Validation
            </>
          )}
        </Button>

        {results && (
          <div className="space-y-4 mt-4">
            <div className="flex items-center gap-2 p-4 bg-gray-50 rounded-lg">
              {getStatusIcon(results.status)}
              <div>
                <div className="font-semibold capitalize">{results.status}</div>
                <div className="text-sm text-gray-600">{results.summary}</div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="p-3 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-700">
                  {results.stats?.total_records || 0}
                </div>
                <div className="text-sm text-gray-600">Total Records</div>
              </div>
              <div className="p-3 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-700">
                  {results.stats?.valid_records || 0}
                </div>
                <div className="text-sm text-gray-600">Valid</div>
              </div>
              <div className="p-3 bg-red-50 rounded-lg">
                <div className="text-2xl font-bold text-red-700">
                  {results.stats?.invalid_records || 0}
                </div>
                <div className="text-sm text-gray-600">Invalid</div>
              </div>
            </div>

            {results.issues && results.issues.length > 0 && (
              <div className="space-y-2">
                <h4 className="font-semibold">Issues Found</h4>
                {results.issues.map((issue, i) => (
                  <div key={i} className="p-3 border rounded-lg space-y-2">
                    <div className="flex items-center justify-between">
                      <span className={`text-xs px-2 py-1 rounded ${getSeverityColor(issue.severity)}`}>
                        {issue.severity.toUpperCase()}
                      </span>
                      <span className="text-sm text-gray-500">
                        {issue.affected_records} records affected
                      </span>
                    </div>
                    <div className="font-medium">{issue.issue}</div>
                    <div className="text-sm text-gray-600">
                      <strong>Fix:</strong> {issue.recommendation}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}