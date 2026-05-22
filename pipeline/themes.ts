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
