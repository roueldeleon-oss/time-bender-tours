import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { ShieldAlert, ShieldCheck, AlertTriangle, Info, Loader2, Copy, CheckCircle } from 'lucide-react';

const SEVERITY_CONFIG = {
  critical: { color: 'bg-red-100 border-red-300 text-red-800', badge: 'bg-red-500', icon: ShieldAlert },
  high:     { color: 'bg-orange-100 border-orange-300 text-orange-800', badge: 'bg-orange-500', icon: AlertTriangle },
  medium:   { color: 'bg-yellow-100 border-yellow-300 text-yellow-800', badge: 'bg-yellow-500', icon: AlertTriangle },
  low:      { color: 'bg-blue-100 border-blue-300 text-blue-800', badge: 'bg-blue-500', icon: Info },
  info:     { color: 'bg-gray-100 border-gray-300 text-gray-700', badge: 'bg-gray-400', icon: Info },
};

const ROUTING_LABELS = {
  security: { label: 'Security Review', color: 'bg-red-100 text-red-700' },
  grc:      { label: 'GRC / Compliance', color: 'bg-purple-100 text-purple-700' },
  dev:      { label: 'Dev Team', color: 'bg-blue-100 text-blue-700' },
  mobile:   { label: 'Mobile Security', color: 'bg-teal-100 text-teal-700' },
  finance:  { label: 'Finance / Product', color: 'bg-green-100 text-green-700' },
};

export default function SecurityDiffScanner() {
  const [diff, setDiff] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const runScan = async () => {
    if (!diff.trim()) return;
    setLoading(true);
    setResult(null);

    const prompt = `You are a senior security engineer specializing in the following stack:
- Frontend: React + TypeScript, Tailwind CSS, shadcn/ui, TanStack Query, react-router-dom, Vite
- Backend: Base44 BaaS (no traditional server). Custom logic via Base44 JS backend functions (Deno).
- Database: NoSQL/Document via Base44 entities (JSON Schema). Row-Level Security (RLS) rules defined per entity. SDK: base44.entities.EntityName.list/create/update/delete/filter
- Mobile: Capacitor wrapping React — Camera, Geolocation, Filesystem, Haptics plugins
- Key entity domains: QA (QARunbook, TestRun, TestResult, QAIssue), Tours (Tour, TourStop), Users (role-based: admin/user), Gamification (GroupSession, MemberPresence, Team, LeaderboardEvent), Monetization (Product, Bundle, UserEntitlement, Purchase)
- Auth: base44.auth.me() for user identity, role checked as user.role === 'admin'
- RLS rules use: { "created_by": "{{user.email}}" }, { "user_condition": { "role": "admin" } }, or { "$or": [...] }. "write: true" or "read: true" means fully open.

Analyze the following code diff and identify ALL security-relevant findings. Be thorough and precise.

For each finding, assess:
1. Auth/Authorization changes (role checks added/removed, RLS modifications)
2. RLS loosening — any entity going from restricted to open (read: true or write: true)
3. Schema changes on sensitive entities — new PII fields on User/Purchase/TourRating, or changes to Monetization entities (Product, Bundle, UserEntitlement, Purchase)
4. Capacitor native API usage — new Camera, Geolocation, Filesystem access
5. Backend function changes — especially those touching webhooks, external integrations (LLM, Email, Stripe), or auth bypasses
6. TanStack Query mutations writing to sensitive entities without guard logic
7. Any hardcoded secrets, tokens, or credentials
8. Any input that goes to the DB or an external API without validation

For each finding provide:
- title: short descriptive title
- severity: one of critical / high / medium / low / info
- type: one of auth | rls | schema_pii | capacitor | backend_function | query_mutation | secret | validation
- what_changed: plain English description of what changed
- likely_intent: what the developer probably meant to do
- risk: what could go wrong
- route_to: one or more of security | grc | dev | mobile | finance
- reviewer_questions: 2-3 follow-up questions a reviewer should ask
- line_ref: approximate line or function name from the diff if identifiable

Also provide:
- summary: 2-3 sentence plain English summary of the overall diff
- overall_risk: critical | high | medium | low | clean
- change_count: number of security-relevant changes found

CODE DIFF:
\`\`\`
${diff}
\`\`\`

Return JSON only.`;

    try {
      const data = await base44.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: {
          type: 'object',
          properties: {
            summary: { type: 'string' },
            overall_risk: { type: 'string' },
            change_count: { type: 'number' },
            findings: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  severity: { type: 'string' },
                  type: { type: 'string' },
                  what_changed: { type: 'string' },
                  likely_intent: { type: 'string' },
                  risk: { type: 'string' },
                  route_to: { type: 'array', items: { type: 'string' } },
                  reviewer_questions: { type: 'array', items: { type: 'string' } },
                  line_ref: { type: 'string' },
                }
              }
            }
          }
        }
      });
      setResult(data);
    } finally {
      setLoading(false);
    }
  };

  const copyReport = () => {
    navigator.clipboard.writeText(JSON.stringify(result, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const overallRiskConfig = result ? (SEVERITY_CONFIG[result.overall_risk] || SEVERITY_CONFIG.info) : null;

  return (
    <div className="space-y-6">
      {/* Input */}
      <div className="neumorphic-card p-5 rounded-2xl">
        <label className="block text-sm font-semibold text-gray-700 mb-2">Paste Code Diff</label>
        <Textarea
          value={diff}
          onChange={e => setDiff(e.target.value)}
          placeholder={`Paste a git diff, PR diff, or any code snippet here...\n\nExample:\n+ const users = await base44.entities.User.list();\n- if (user.role !== 'admin') return 403;`}
          className="neumorphic-input font-mono text-xs min-h-[200px] resize-y"
        />
        <div className="flex justify-between items-center mt-3">
          <p className="text-xs text-gray-400">{diff.length > 0 ? `${diff.split('\n').length} lines` : 'No diff pasted'}</p>
          <Button
            onClick={runScan}
            disabled={loading || !diff.trim()}
            className="neumorphic-button-coral px-6"
          >
            {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Scanning...</> : <><ShieldAlert className="w-4 h-4 mr-2" /> Run Security Scan</>}
          </Button>
        </div>
      </div>

      {/* Results */}
      {result && (
        <div className="space-y-4">
          {/* Overall summary */}
          <div className={`p-4 rounded-2xl border-2 ${overallRiskConfig.color}`}>
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-bold text-sm uppercase tracking-wide">Overall Risk: {result.overall_risk}</span>
                  <Badge className={`${overallRiskConfig.badge} text-white text-xs`}>{result.change_count} finding{result.change_count !== 1 ? 's' : ''}</Badge>
                </div>
                <p className="text-sm">{result.summary}</p>
              </div>
              <Button variant="ghost" size="sm" onClick={copyReport} className="shrink-0">
                {copied ? <CheckCircle className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
              </Button>
            </div>
          </div>

          {/* Findings */}
          {result.findings?.length === 0 && (
            <div className="neumorphic-card p-6 rounded-2xl text-center text-gray-500">
              <ShieldCheck className="w-10 h-10 text-green-500 mx-auto mb-2" />
              <p className="font-semibold text-green-700">No security findings detected</p>
              <p className="text-sm mt-1">This diff appears clean against all checked patterns.</p>
            </div>
          )}

          {result.findings?.map((finding, idx) => {
            const cfg = SEVERITY_CONFIG[finding.severity] || SEVERITY_CONFIG.info;
            const Icon = cfg.icon;
            return (
              <div key={idx} className={`rounded-2xl border p-4 space-y-3 ${cfg.color}`}>
                <div className="flex items-start justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="font-semibold text-sm">{finding.title}</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    <Badge className={`${cfg.badge} text-white text-xs`}>{finding.severity}</Badge>
                    <Badge variant="outline" className="text-xs">{finding.type}</Badge>
                    {finding.line_ref && <Badge variant="outline" className="text-xs font-mono">{finding.line_ref}</Badge>}
                  </div>
                </div>

                <div className="grid md:grid-cols-3 gap-3 text-xs">
                  <div className="bg-white/60 rounded-lg p-3">
                    <p className="font-semibold mb-1 text-gray-600 uppercase tracking-wide text-[10px]">What Changed</p>
                    <p>{finding.what_changed}</p>
                  </div>
                  <div className="bg-white/60 rounded-lg p-3">
                    <p className="font-semibold mb-1 text-gray-600 uppercase tracking-wide text-[10px]">Likely Intent</p>
                    <p>{finding.likely_intent}</p>
                  </div>
                  <div className="bg-white/60 rounded-lg p-3">
                    <p className="font-semibold mb-1 text-gray-600 uppercase tracking-wide text-[10px]">Risk</p>
                    <p>{finding.risk}</p>
                  </div>
                </div>

                {finding.reviewer_questions?.length > 0 && (
                  <div className="bg-white/60 rounded-lg p-3 text-xs">
                    <p className="font-semibold mb-1 text-gray-600 uppercase tracking-wide text-[10px]">Reviewer Questions</p>
                    <ul className="space-y-1">
                      {finding.reviewer_questions.map((q, i) => (
                        <li key={i} className="flex gap-1"><span className="text-gray-400">→</span>{q}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {finding.route_to?.length > 0 && (
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-semibold text-gray-500 uppercase">Route to:</span>
                    {finding.route_to.map(r => {
                      const rl = ROUTING_LABELS[r] || { label: r, color: 'bg-gray-100 text-gray-700' };
                      return <span key={r} className={`text-xs px-2 py-0.5 rounded-full font-medium ${rl.color}`}>{rl.label}</span>;
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}