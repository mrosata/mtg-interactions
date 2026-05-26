// pipeline/themes.ts
// Subtypes treated as "themes" — enabler (tutor) and payoff (cares) relationships
// surface in the drawer under a separate "Deck themes" section.

export const THEME_SUBTYPES = [
  'shrine',
  'saga',
  'lesson',
  'equipment',
  'vehicle',
  'dragon',
  'aura',
  'role',
  'class',
  'curse',
  // LCI land subtype with a "Cave-matters" payoff cycle (Bat Colony, Spelunking,
  // Hidden Cataract, etc.). The parametric subtype rule handles "<subtype> you
  // control" and "search ... for a <subtype> card" framings without modification.
  'cave',
] as const;

export type ThemeSubtype = (typeof THEME_SUBTYPES)[number];

export function capitalize(s: string): string {
  return s.length === 0 ? s : s[0]!.toUpperCase() + s.slice(1);
}

export function pluralize(s: string): string {
  if (s.endsWith('s')) return `${s}es`;
  return `${s}s`;
}

// Crude singular-or-plural regex fragment: "shrine" → "shrines?", "class" → "class(?:es)?"
export function subtypePattern(s: string): string {
  if (s.endsWith('s')) return `${s}(?:es)?`;
  return `${s}s?`;
}

export const THEME_TRIBES = [
  'human', 'elf', 'faerie', 'goblin', 'knight',
  'wizard', 'dwarf', 'zombie', 'vampire', 'merfolk',
  'elemental', 'rat', 'dinosaur', 'pirate', 'skeleton',
] as const;

export type ThemeTribe = (typeof THEME_TRIBES)[number];

// Simple noun-plural pattern for tribes; tribes never end in 's' in MTG.
// Special-cased F-pluralization for elf/elves and dwarf/dwarves.
export function tribePattern(s: string): string {
  if (s === 'elf') return 'el(?:f|ves)';
  if (s === 'dwarf') return 'dwar(?:f|ves)';
  return `${s}s?`;
}
