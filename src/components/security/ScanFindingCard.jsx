import { useState } from 'react';
import { ShieldAlert, ShieldCheck, AlertTriangle, AlertOctagon, Info, Copy, Check } from 'lucide-react';

const SEVERITY_STYLES = {
  high: { icon: AlertOctagon, color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-200', label: 'High' },
  medium: { icon: AlertTriangle, color: 'text-orange-600', bg: 'bg-orange-50', border: 'border-orange-200', label: 'Medium' },
  low: { icon: Info, color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-200', label: 'Low' },
  info: { icon: ShieldCheck, color: 'text-green-600', bg: 'bg-green-50', border: 'border-green-200', label: 'Info' }
};

function getRecommendedFix(finding) {
  const { issue } = finding;
  if (issue === 'OPEN_WRITE') {
    return {
      label: 'Restrict write access to admins or record owners',
      snippet: `"rls": { "write": { "user_condition": { "role": "admin" } } }`
    };
  }
  if (issue === 'OPEN_READ_WITH_SENSITIVE_DATA') {
    return {
      label: 'Restrict read access to record owners only',
      snippet: `"rls": { "read": { "$or": [{ "user_id": "{{user.id}}" }, { "user_condition": { "role": "admin" } }], "write": { "user_condition": { "role": "admin" } } }`
    };
  }
  if (issue === 'NO_READ_RULE' || issue === 'NO_WRITE_RULE') {
    return {
      label: 'Add an explicit RLS rule to this entity',
      snippet: `"rls": { "read": { "user_condition": { "role": "admin" } }, "write": { "user_condition": { "role": "admin" } } }`
    };
  }
  if (issue === 'OPEN_READ') {
    return {
      label: 'Acceptable for public reference data. If it stores private data, restrict read access.',
      snippet: `"rls": { "read": { "$or": [{ "user_email": "{{user.email}}" }, { "user_condition": { "role": "admin" } }], "write": { "user_condition": { "role": "admin" } } }`
    };
  }
  return { label: finding.message, snippet: null };
}

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={() => {
        navigator.clipboard?.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
      className="shrink-0 p-1.5 rounded-lg bg-white/70 hover:bg-white text-gray-600 transition-colors"
      title="Copy fix snippet"
    >
      {copied ? <Check className="w-3.5 h-3.5 text-green-600" /> : <Copy className="w-3.5 h-3.5" />}
    </button>
  );
}

export default function ScanFindingCard({ finding }) {
  const sev = SEVERITY_STYLES[finding.severity] || SEVERITY_STYLES.medium;
  const Icon = sev.icon;
  const fix = getRecommendedFix(finding);

  return (
    <div className={`neumorphic-card p-4 rounded-2xl border ${sev.border} ${sev.bg}`}>
      <div className="flex items-start gap-3">
        <Icon className={`w-5 h-5 ${sev.color} mt-0.5 shrink-0`} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className={`text-xs font-bold uppercase ${sev.color}`}>{sev.label}</span>
            <span className="text-sm font-semibold text-gray-800">{finding.entity}</span>
            <span className="text-xs text-gray-500 bg-white/60 px-2 py-0.5 rounded-full">{finding.issue}</span>
          </div>
          <p className="text-sm text-gray-600">{finding.message}</p>
          {fix && (
            <div className="mt-3">
              <p className="text-xs font-medium text-gray-700 mb-1">Recommended fix:</p>
              <p className="text-xs text-gray-600 mb-2">{fix.label}</p>
              {fix.snippet && (
                <div className="flex items-start gap-2">
                  <code className="text-xs bg-gray-900 text-green-300 px-2 py-1.5 rounded-lg font-mono flex-1 overflow-x-auto whitespace-pre-wrap break-all">
                    {fix.snippet}
                  </code>
                  <CopyButton text={fix.snippet} />
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}