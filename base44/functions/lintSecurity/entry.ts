import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';
import { ENTITY_METADATA } from '../../shared/entityMetadata.ts';

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const rlsFindings = [];

    // Phase 1: Programmatically detect RLS gaps using the embedded metadata snapshot
    for (const [name, meta] of Object.entries(ENTITY_METADATA)) {
      const hasSensitiveFields = ['email', 'user_id', 'creator_id', 'payout_account_id', 'provider_receipt', 'latitude', 'longitude', 'billing_customer_id']
        .some(f => meta.properties.includes(f));

      if (meta.rls_read === 'open' && hasSensitiveFields) {
        rlsFindings.push({
          severity: 'high',
          entity: name,
          issue: 'OPEN_READ_WITH_SENSITIVE_DATA',
          message: `Entity ${name} allows ALL authenticated users to read records, but stores sensitive fields (${meta.properties.filter(f => ['email', 'user_id', 'creator_id', 'payout_account_id', 'provider_receipt', 'latitude', 'longitude', 'billing_customer_id'].includes(f)).join(', ')}).`
        });
      } else if (meta.rls_read === 'open') {
        rlsFindings.push({
          severity: 'low',
          entity: name,
          issue: 'OPEN_READ',
          message: `Entity ${name} allows ALL authenticated users to read records (acceptable for public reference data, verify intent).`
        });
      }
      if (meta.rls_read === 'none') {
        rlsFindings.push({
          severity: 'high',
          entity: name,
          issue: 'NO_READ_RULE',
          message: `Entity ${name} has no read RLS rule defined.`
        });
      }
      if (meta.rls_write === 'open') {
        rlsFindings.push({
          severity: 'high',
          entity: name,
          issue: 'OPEN_WRITE',
          message: `Entity ${name} allows ALL authenticated users to create/update/delete records — potential data tampering or spam.`
        });
      }
      if (meta.rls_write === 'none') {
        rlsFindings.push({
          severity: 'high',
          entity: name,
          issue: 'NO_WRITE_RULE',
          message: `Entity ${name} has no write RLS rule defined.`
        });
      }
    }

    // Phase 2: Build a concise schema summary for LLM analysis
    const schemaSummary = JSON.stringify(
      Object.fromEntries(
        Object.entries(ENTITY_METADATA).map(([name, m]) => [
          name,
          { required: m.required, rls_read: m.rls_read, rls_write: m.rls_write, properties: m.properties }
        ])
      )
    );

    // Phase 3: LLM deep analysis for security flaws and code/data quality issues
    const llmResult = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: `You are a security auditor for a Base44 web application (Time Bender Tours ATL). Analyze the following entity schemas for security flaws and data/code quality issues. Focus on:
1. RLS gaps that could expose user data across tenants or allow unauthorized writes
2. Missing required field validations that could lead to bad data
3. Fields that could store sensitive data without adequate protection
4. Inconsistent or overly permissive access patterns
5. Potential data integrity issues (orphaned references, missing constraints)

Return a JSON object matching the provided schema. Be concise and specific — each finding should name the entity and explain the risk.

Entity schemas (JSON):
${schemaSummary}`,
      response_json_schema: {
        type: 'object',
        properties: {
          securityFindings: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                severity: { type: 'string' },
                entity: { type: 'string' },
                issue: { type: 'string' },
                message: { type: 'string' }
              }
            }
          },
          codeQualityFindings: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                severity: { type: 'string' },
                entity: { type: 'string' },
                issue: { type: 'string' },
                message: { type: 'string' }
              }
            }
          },
          summary: { type: 'string' },
          riskLevel: { type: 'string' }
        }
      }
    });

    const allFindings = [
      ...rlsFindings,
      ...(llmResult.securityFindings || []),
      ...(llmResult.codeQualityFindings || [])
    ];

    // Phase 4: Log the scan results to AuditEvent for the audit trail
    await base44.asServiceRole.entities.AuditEvent.create({
      event_name: 'nightly_lint_security_scan',
      user_email: 'system@timebendertours.app',
      properties: {
        scan_date: new Date().toISOString(),
        entities_scanned: Object.keys(ENTITY_METADATA).length,
        total_findings: allFindings.length,
        risk_level: llmResult.riskLevel || 'unknown',
        summary: llmResult.summary || '',
        rls_findings: rlsFindings,
        llm_security_findings: llmResult.securityFindings || [],
        llm_code_quality_findings: llmResult.codeQualityFindings || []
      }
    });

    return Response.json({
      status: 'complete',
      scan_date: new Date().toISOString(),
      entities_scanned: Object.keys(ENTITY_METADATA).length,
      total_findings: allFindings.length,
      risk_level: llmResult.riskLevel || 'unknown',
      summary: llmResult.summary || '',
      rls_findings: rlsFindings,
      llm_security_findings: llmResult.securityFindings || [],
      llm_code_quality_findings: llmResult.codeQualityFindings || []
    });
  } catch (error) {
    console.error('Lint-security scan failed:', error);
    return Response.json({ error: error.message, status: 'failed' }, { status: 500 });
  }
}