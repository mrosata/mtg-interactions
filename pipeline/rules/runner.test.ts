// pipeline/rules/runner.test.ts
import { describe, it, expect } from 'vitest';
import { applyRules } from './runner';
import type { Rule } from './types';

const stubEtb: Rule = {
  id: 'trigger.creature_etb',
  axis: 'trigger',
  match: (text) => text.includes('whenever a creature enters'),
};

const stubToken: Rule = {
  id: 'effect.create_token',
  axis: 'effect',
  match: (text) => {
    const m = text.match(/create a [^.]*token/);
    return m ? { evidence: m[0], metadata: { matched: true } } : false;
  },
};

describe('applyRules', () => {
  it('returns tags for every rule that matches', () => {
    const tags = applyRules('whenever a creature enters, create a 1/1 token.', [stubEtb, stubToken]);
    expect(tags).toHaveLength(2);
    expect(tags.map((t) => t.tagId)).toEqual([
      'trigger.creature_etb',
      'effect.create_token',
    ]);
  });

  it('captures TagMatch metadata when a rule returns an object', () => {
    const tags = applyRules('create a 1/1 token.', [stubToken]);
    expect(tags[0].evidence).toBe('create a 1/1 token');
    expect(tags[0].metadata).toEqual({ matched: true });
  });

  it('returns empty array when no rule matches', () => {
    const tags = applyRules('do nothing useful.', [stubEtb, stubToken]);
    expect(tags).toEqual([]);
  });
});
