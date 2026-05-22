import { readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

const here = dirname(fileURLToPath(import.meta.url));

const SKIP = new Set(['index.ts', 'types.ts', 'runner.ts', 'aggregator.ts']);

function ruleFiles(): string[] {
  return readdirSync(here)
    .filter((f) => f.endsWith('.ts'))
    .filter((f) => !f.endsWith('.test.ts') && !f.endsWith('.d.ts'))
    .filter((f) => !SKIP.has(f))
    .filter((f) => /^(trigger|effect|condition)\./.test(f))
    .sort();
}

type RuleModule = {
  rule?: Rule;
  rules?: Rule[];
  tagDef?: TagDef;
  tagDefs?: TagDef[];
};

async function loadAll(): Promise<RuleModule[]> {
  const mods: RuleModule[] = [];
  for (const f of ruleFiles()) {
    const url = pathToFileURL(join(here, f)).href;
    const m = (await import(url)) as RuleModule;
    mods.push(m);
  }
  return mods;
}

let cached: { rules: Rule[]; tagDefs: TagDef[] } | null = null;
let warming: Promise<void> | null = null;

async function warm(): Promise<void> {
  if (cached) return;
  const mods = await loadAll();
  const rules: Rule[] = [];
  const tagDefs: TagDef[] = [];
  for (const m of mods) {
    if (m.rule) rules.push(m.rule);
    if (m.rules) rules.push(...m.rules);
    if (m.tagDef) tagDefs.push(m.tagDef);
    if (m.tagDefs) tagDefs.push(...m.tagDefs);
  }
  rules.sort((a, b) => a.id.localeCompare(b.id));
  tagDefs.sort((a, b) => a.tagId.localeCompare(b.tagId));
  cached = { rules, tagDefs };
}

export function aggregateRulesSync(): Rule[] {
  if (!cached) throw new Error('aggregator not warmed; call ensureWarmed() first');
  return cached.rules;
}

export function aggregateTagDefsSync(): TagDef[] {
  if (!cached) throw new Error('aggregator not warmed; call ensureWarmed() first');
  return cached.tagDefs;
}

export async function aggregateRules(): Promise<Rule[]> {
  if (!cached) await (warming ??= warm());
  return cached!.rules;
}

export async function aggregateTagDefs(): Promise<TagDef[]> {
  if (!cached) await (warming ??= warm());
  return cached!.tagDefs;
}

export async function ensureWarmed(): Promise<void> {
  if (!cached) await (warming ??= warm());
}
