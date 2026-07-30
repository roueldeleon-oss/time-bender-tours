import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ShieldAlert, ShieldCheck, RefreshCw, AlertOctagon, AlertTriangle, Info } from 'lucide-react';
import ScanFindingCard from '../components/security/ScanFindingCard';

export default function LintScanner() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => setUser(null)).finally(() => setChecking(false));
  }, []);

  const runScan = async () => {
    setScanning(true);
    setError(null);
    setResults(null);
    try {
      const res = await base44.functions.invoke('lintSecurity', {});
      setResults(res.data);
    } catch (e) {
      setError(e?.response?.data?.error || e.message || 'Scan failed');
    } finally {
      setScanning(false);
    }
  };

  if (checking) {
    return (
      <div className="min-h-screen bg-[#e0e0e0] flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-red-500" />
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen bg-[#e0e0e0] flex items-center justify-center p-6">
        <div className="neumorphic-card p-8 rounded-2xl text-center max-w-sm">
          <ShieldAlert className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-900 mb-2">Admin Access Required</h2>
          <p className="text-gray-500 text-sm mb-4">The security scanner is restricted to admin users.</p>
          <Button onClick={() => window.history.back()} className="neumorphic-button">Go Back</Button>
        </div>
      </div>
    );
  }

  const rlsFindings = results?.rls_findings || [];
  const llmSecurity = results?.llm_security_findings || [];
  const llmQuality = results?.llm_code_quality_findings || [];
  const highCount = rlsFindings.filter(f => f.severity === 'high').length;
  const medCount = rlsFindings.filter(f => f.severity === 'medium').length;
  const lowCount = rlsFindings.filter(f => f.severity === 'low').length;

  return (
    <div className="min-h-screen bg-[#e0e0e0]">
      <div className="max-w-4xl mx-auto p-4 pb-24">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <Link to={createPageUrl('AdminConsole')}>
            <Button className="neumorphic-button-secondary bg-[#e0e0e0] text-gray-700 rounded-xl px-3 py-2">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
              <ShieldAlert className="w-6 h-6 text-red-500" />
              Lint & Security Scanner
            </h1>
            <p className="text-sm text-gray-500">Run an on-demand RLS and schema security scan across all 41 entities</p>
          </div>
        </div>

        {/* Run button */}
        <div className="neumorphic-card p-5 rounded-2xl mb-6">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <p className="text-sm text-gray-600">
                The nightly workflow runs this automatically at 3 AM ET. Run it now to get instant results.
              </p>
              <p className="text-xs text-gray-400 mt-1">Results are also logged to the AuditEvent table.</p>
            </div>
            <Button
              onClick={runScan}
              disabled={scanning}
              className="neumorphic-button-coral px-5 py-2.5 text-white font-semibold flex items-center gap-2"
            >
              {scanning ? <RefreshCw className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
              {scanning ? 'Scanning…' : 'Run Scan Now'}
            </Button>
          </div>
        </div>

        {error && (
          <div className="neumorphic-card p-4 rounded-2xl mb-6 bg-red-50 border border-red-200">
            <p className="text-sm text-red-700"><strong>Scan error:</strong> {error}</p>
          </div>
        )}

        {scanning && !results && (
          <div className="neumorphic-card p-8 rounded-2xl text-center">
            <RefreshCw className="w-8 h-8 text-gray-400 mx-auto mb-3 animate-spin" />
            <p className="text-sm text-gray-500">Analyzing entity schemas and running AI deep-scan…</p>
          </div>
        )}

        {results && (
          <>
            {/* Summary */}
            <div className="neumorphic-card p-5 rounded-2xl mb-6">
              <div className="flex items-center gap-3 mb-4">
                <span className={`text-sm font-bold px-3 py-1 rounded-full ${results.risk_level === 'High' || results.risk_level === 'Medium-High' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                  Risk: {results.risk_level}
                </span>
                <span className="text-xs text-gray-500">{results.entities_scanned} entities scanned</span>
                {results.scan_date && (
                  <span className="text-xs text-gray-400">{new Date(results.scan_date).toLocaleString()}</span>
                )}
              </div>
              <p className="text-sm text-gray-600 mb-4">{results.summary}</p>
              <div className="grid grid-cols-3 gap-3">
                <div className="neumorphic-feature-card p-3 rounded-xl text-center">
                  <AlertOctagon className="w-5 h-5 text-red-500 mx-auto mb-1" />
                  <div className="text-xl font-bold text-red-600">{highCount}</div>
                  <div className="text-xs text-gray-500">High</div>
                </div>
                <div className="neumorphic-feature-card p-3 rounded-xl text-center">
                  <AlertTriangle className="w-5 h-5 text-orange-500 mx-auto mb-1" />
                  <div className="text-xl font-bold text-orange-600">{medCount}</div>
                  <div className="text-xs text-gray-500">Medium</div>
                </div>
                <div className="neumorphic-feature-card p-3 rounded-xl text-center">
                  <Info className="w-5 h-5 text-blue-500 mx-auto mb-1" />
                  <div className="text-xl font-bold text-blue-600">{lowCount}</div>
                  <div className="text-xs text-gray-500">Low</div>
                </div>
              </div>
            </div>

            {/* RLS findings */}
            {rlsFindings.length > 0 && (
              <div className="mb-6">
                <h2 className="text-lg font-bold text-gray-800 mb-3 flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5 text-gray-700" />
                  RLS Findings ({rlsFindings.length})
                </h2>
                <div className="space-y-3">
                  {rlsFindings
                    .sort((a, b) => {
                      const order = { high: 0, medium: 1, low: 2, info: 3 };
                      return (order[a.severity] ?? 9) - (order[b.severity] ?? 9);
                    })
                    .map((f, i) => <ScanFindingCard key={`${f.entity}-${f.issue}-${i}`} finding={f} />)}
                </div>
              </div>
            )}

            {/* LLM security findings */}
            {llmSecurity.length > 0 && (
              <div className="mb-6">
                <h2 className="text-lg font-bold text-gray-800 mb-3">AI Security Analysis</h2>
                <div className="space-y-3">
                  {llmSecurity.map((f, i) => (
                    <div key={`sec-${i}`} className="neumorphic-card p-4 rounded-2xl">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-xs font-bold uppercase ${f.severity === 'high' || f.severity === 'critical' ? 'text-red-600' : f.severity === 'medium' ? 'text-orange-600' : 'text-gray-600'}`}>
                          {f.severity}
                        </span>
                        {f.entity && <span className="text-sm font-semibold text-gray-800">{f.entity}</span>}
                      </div>
                      <p className="text-sm text-gray-600">{f.issue || f.title || f.message || JSON.stringify(f)}</p>
                      {f.recommendation && <p className="text-xs text-gray-500 mt-1">→ {f.recommendation}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* LLM code quality findings */}
            {llmQuality.length > 0 && (
              <div className="mb-6">
                <h2 className="text-lg font-bold text-gray-800 mb-3">Code Quality Findings</h2>
                <div className="space-y-3">
                  {llmQuality.map((f, i) => (
                    <div key={`qual-${i}`} className="neumorphic-card p-4 rounded-2xl">
                      <p className="text-sm text-gray-600">{f.issue || f.title || f.message || JSON.stringify(f)}</p>
                      {f.recommendation && <p className="text-xs text-gray-500 mt-1">→ {f.recommendation}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {rlsFindings.length === 0 && llmSecurity.length === 0 && llmQuality.length === 0 && (
              <div className="neumorphic-card p-6 rounded-2xl text-center">
                <ShieldCheck className="w-10 h-10 text-green-500 mx-auto mb-2" />
                <p className="text-sm text-gray-600">No findings — all clear!</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}