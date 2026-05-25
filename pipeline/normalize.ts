export function stripReminderText(text: string): string {
  const stripped = text.replace(/\([^)]*\)/g, '');
  if (stripped.replace(/\s{2,}/g, ' ').trim().length === 0) return '';
  return stripped.replace(/[ \t]+\./g, '.').trim();
}

export function replaceSelfReferences(text: string, cardName: string): string {
  const withTilde = text.replace(/~/g, '__SELF__');
  if (!cardName) return withTilde;
  // Self-references in oracle text appear in TWO short forms beyond the
  // literal full name:
  //   - Multi-face cards ("Front // Back") — each face's oracle uses its OWN
  //     face name (Blow Off Steam, Heartflame Slash, etc.).
  //   - Legendary creatures ("Greta, Sweettooth Scourge") — oracle uses the
  //     short legendary name ("When Greta enters…"). Per MTG comprehensive
  //     rules, legendary creatures self-reference by the portion before the
  //     comma.
  // So we split on BOTH "//" and "," and replace each segment. Longest first
  // so a short segment ("Greta") doesn't half-eat a longer one
  // ("Sweettooth Scourge") in pathological cases.
  const segments = cardName
    .split('//')
    .flatMap((face) => face.split(','))
    .map((s) => s.trim())
    .filter(Boolean);
  segments.sort((a, b) => b.length - a.length);
  let result = withTilde;
  for (const seg of segments) {
    const escaped = seg.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    result = result.replace(new RegExp(escaped, 'gi'), '__SELF__');
  }
  return result;
}

/**
 * True iff `keyword` appears as an INTRINSIC printed keyword on `oracleText` —
 * i.e. on a standalone keyword-block line (comma-separated list of keywords,
 * no prose punctuation/symbols). Filters out keywords Scryfall puts in
 * `card.keywords` because they appear inside granted clauses
 * ("…is a Dragon with…flying"), conditional grants, or in oracle prose.
 *
 * Pass the raw multi-face oracle text (newlines preserved). Lines from
 * reminder text are stripped first.
 */
export function isIntrinsicKeyword(oracleText: string, keyword: string): boolean {
  if (!oracleText) return false;
  const kw = keyword.toLowerCase();
  for (const rawLine of oracleText.split(/\n/)) {
    const line = stripReminderText(rawLine).trim().toLowerCase();
    if (!line) continue;
    // Keyword-block lines have no prose markers: no periods, no braces,
    // no em-dash, no colons.
    if (/[.{}:—]/.test(line)) continue;
    // Comma-separated keyword list. Each entry must match the keyword exactly.
    const items = line.split(/\s*,\s*/).map((s) => s.trim());
    if (items.includes(kw)) return true;
  }
  return false;
}

export function normalizeOracleText(text: string, cardName: string): string {
  const stripped = stripReminderText(text);
  const selfed = replaceSelfReferences(stripped, cardName);
  // Collapse newlines so rules anchored on sentence boundaries don't miss
  // effects on a separate line (e.g. "...this turn.\nDraw three cards.").
  return selfed.toLowerCase().replace(/\s*\n+\s*/g, ' ');
}
