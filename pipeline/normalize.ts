export function stripReminderText(text: string): string {
  const stripped = text.replace(/\([^)]*\)/g, '');
  if (stripped.replace(/\s{2,}/g, ' ').trim().length === 0) return '';
  return stripped.replace(/[ \t]+\./g, '.').trim();
}

export function replaceSelfReferences(text: string, cardName: string): string {
  const withTilde = text.replace(/~/g, '__SELF__');
  if (!cardName) return withTilde;
  const escaped = cardName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return withTilde.replace(new RegExp(escaped, 'gi'), '__SELF__');
}

export function normalizeOracleText(text: string, cardName: string): string {
  const stripped = stripReminderText(text);
  const selfed = replaceSelfReferences(stripped, cardName);
  // Collapse newlines so rules anchored on sentence boundaries don't miss
  // effects on a separate line (e.g. "...this turn.\nDraw three cards.").
  return selfed.toLowerCase().replace(/\s*\n+\s*/g, ' ');
}
