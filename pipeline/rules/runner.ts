// pipeline/rules/runner.ts
import type { CardTag } from '../../shared/types';
import type { Rule } from './types';

export function applyRules(normalizedText: string, rules: Rule[]): CardTag[] {
  const tags: CardTag[] = [];
  for (const rule of rules) {
    const result = rule.match(normalizedText);
    if (!result) continue;
    if (result === true) {
      tags.push({ tagId: rule.id, axis: rule.axis, evidence: '' });
    } else {
      tags.push({
        tagId: rule.id,
        axis: rule.axis,
        evidence: result.evidence,
        ...(result.metadata ? { metadata: result.metadata } : {}),
      });
    }
  }
  return tags;
}
