import { Prisma, RiskLevel } from '@prisma/client';

const clauseKeywords: Record<string, string[]> = {
  liability_cap: ['liability', 'cap', 'damages'],
  indemnity: ['indemn', 'hold harmless'],
  governing_law: ['governing law', 'jurisdiction'],
  term_termination: ['term', 'termination', 'notice'],
  data_transfer: ['transfer', 'scc', 'cross-border'],
  security_measures: ['security', 'technical', 'organizational'],
  subprocessors: ['subprocessor', 'sub-processor'],
  warranty_disclaimer: ['warranty', 'disclaimer'],
  confidentiality: ['confidential', 'non-disclosure'],
  audit_rights: ['audit', 'inspection'],
};

export function generateFindings(params: {
  customerText: string;
  standardText: string;
  policies: { id: string; clauseKey: string; fallbackLanguage: string; defaultRisk: RiskLevel }[];
}): Prisma.FindingUncheckedCreateInput[] {
  const findings: Prisma.FindingUncheckedCreateInput[] = [];
  const customerLower = params.customerText.toLowerCase();

  for (const [clauseKey, keywords] of Object.entries(clauseKeywords)) {
    const hit = keywords.some((k) => customerLower.includes(k));
    if (!hit) continue;
    const policy = params.policies.find((p) => p.clauseKey === clauseKey) ?? params.policies[0];
    if (!policy) continue;

    findings.push({
      policyId: policy.id,
      clauseKey,
      summary: `Customer language for ${clauseKey} deviates from standard positions and requires review.`,
      customerExcerpt: excerptForKeyword(params.customerText, keywords[0]),
      standardExcerpt: excerptForKeyword(params.standardText, keywords[0]),
      riskLevel: policy.defaultRisk,
      suggestedResponse: policy.fallbackLanguage,
      dealCaseId: '',
      documentId: '',
    });
  }

  return findings.slice(0, 30);
}

function excerptForKeyword(text: string, keyword: string) {
  const idx = text.toLowerCase().indexOf(keyword.toLowerCase());
  if (idx === -1) return text.slice(0, 800);
  const start = Math.max(0, idx - 220);
  return text.slice(start, start + 800);
}
