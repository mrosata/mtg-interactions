import { describe, it, expect } from 'vitest';
import { parseArenaDeck } from './deckImport';

const EXAMPLE_1 = `About
Name 4-Color Dinosaurs

Deck
5 Swamp
3 Mountain
4 Zombify
2 Blood Crypt
1 Temple of Malice
3 Gishath, Sun's Avatar
4 Bitter Triumph
4 Saheeli's Lattice
3 Trumpeting Carnosaur
4 Ghalta, Stampede Tyrant
4 Palani's Hatcher
1 Raucous Theater
4 Conduit Pylons
2 Vaultborn Tyrant
1 Blazemire Verge
1 Razortrap Gorge
4 Starting Town
4 Melded Moxite
4 Foggy Swamp Visions
2 Raph & Mikey, Troublemakers`;

describe('parseArenaDeck', () => {
  it('parses the canonical About + Deck format', () => {
    const r = parseArenaDeck(EXAMPLE_1);
    expect(r.name).toBe('4-Color Dinosaurs');
    expect(r.entries).toHaveLength(20);
    expect(r.entries[0]).toEqual({ count: 5, name: 'Swamp' });
    expect(r.entries[5]).toEqual({ count: 3, name: "Gishath, Sun's Avatar" });
    expect(r.entries[19]).toEqual({ count: 2, name: 'Raph & Mikey, Troublemakers' });
    expect(r.sideboardCount).toBe(0);
    expect(r.unparseableLines).toEqual([]);
  });

  it('returns null name when About is missing', () => {
    const r = parseArenaDeck('Deck\n4 Lightning Bolt');
    expect(r.name).toBeNull();
    expect(r.entries).toEqual([{ count: 4, name: 'Lightning Bolt' }]);
  });

  it('returns null name when About has no Name line', () => {
    const r = parseArenaDeck('About\nCommander Some Card\n\nDeck\n4 Lightning Bolt');
    expect(r.name).toBeNull();
    expect(r.entries).toHaveLength(1);
  });

  it('matches section headers case-insensitively', () => {
    const r = parseArenaDeck('ABOUT\nName Mixed Case\n\ndeck\n2 Island');
    expect(r.name).toBe('Mixed Case');
    expect(r.entries).toEqual([{ count: 2, name: 'Island' }]);
  });

  it('ignores // and # comment lines', () => {
    const r = parseArenaDeck('Deck\n// a comment\n# another\n3 Forest');
    expect(r.entries).toEqual([{ count: 3, name: 'Forest' }]);
    expect(r.unparseableLines).toEqual([]);
  });

  it('ignores unknown lines inside About (Commander, Companion)', () => {
    const r = parseArenaDeck(
      'About\nName N\nCommander Krenko, Tin Street Kingpin\nCompanion Lurrus\n\nDeck\n4 Mountain',
    );
    expect(r.name).toBe('N');
    expect(r.entries).toEqual([{ count: 4, name: 'Mountain' }]);
    expect(r.unparseableLines).toEqual([]);
  });

  it('sums Sideboard counts without adding to entries', () => {
    const r = parseArenaDeck('Deck\n4 Forest\n\nSideboard\n2 Naturalize\n3 Veil of Summer');
    expect(r.entries).toEqual([{ count: 4, name: 'Forest' }]);
    expect(r.sideboardCount).toBe(5);
  });

  it('captures garbled lines inside Deck in unparseableLines', () => {
    const r = parseArenaDeck('Deck\nasdf\n3\nfoo Lightning Bolt\n4 Forest');
    expect(r.entries).toEqual([{ count: 4, name: 'Forest' }]);
    expect(r.unparseableLines).toEqual(['asdf', '3', 'foo Lightning Bolt']);
  });

  it('tolerates Windows-style CRLF line endings', () => {
    const r = parseArenaDeck('About\r\nName CRLF\r\n\r\nDeck\r\n2 Plains\r\n');
    expect(r.name).toBe('CRLF');
    expect(r.entries).toEqual([{ count: 2, name: 'Plains' }]);
  });
});
