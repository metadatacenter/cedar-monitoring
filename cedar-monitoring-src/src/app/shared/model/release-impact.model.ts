/** Only structural aggregates, validated again before the admin tab becomes reachable. */
export interface ReleaseImpact {
  schemaVersion: 1;
  source: string;
  before: string;
  after: string;
  policy: 'INCLUSIVE' | 'DESCENDANTS';
  generatedAt: number;
  inventoryComplete: boolean;
  counts?: {
    templates: number;
    fields: number;
    membership: number;
    metadataOrPath: number;
    unchanged: number;
    pinned: number;
    unresolved: number;
  } | null;
}

export function isReleaseImpact(value: unknown): value is ReleaseImpact {
  const report = value as ReleaseImpact;
  if (!report || report.schemaVersion !== 1 || typeof report.inventoryComplete !== 'boolean' ||
      !Number.isSafeInteger(report.generatedAt) || report.generatedAt < 1 ||
      !['INCLUSIVE', 'DESCENDANTS'].includes(report.policy) || typeof report.source !== 'string' ||
      !/^[A-Za-z0-9][A-Za-z0-9_.-]{0,63}$/.test(report.source) ||
      ![report.before, report.after].every(v => typeof v === 'string' && /^[a-f0-9]{64}$/.test(v)) ||
      report.before === report.after) return false;
  const c = report.counts;
  if (c == null) return true;
  const values = [c.membership, c.metadataOrPath, c.unchanged, c.pinned, c.unresolved];
  return Number.isSafeInteger(c.templates) && c.templates >= 5 &&
    Number.isSafeInteger(c.fields) && c.fields >= c.templates &&
    values.every(v => Number.isSafeInteger(v) && (v === 0 || v >= 5)) &&
    values.reduce((a, b) => a + b, 0) === c.fields;
}
