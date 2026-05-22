import { describe, it, expect } from 'vitest';
import { stripReminderText, replaceSelfReferences, normalizeOracleText } from './normalize';

describe('stripReminderText', () => {
  it('removes parenthetical reminder text', () => {
    expect(stripReminderText('Flying (This creature can\'t be blocked except by creatures with flying or reach.)'))
      .toBe('Flying');
  });

  it('preserves text with no parens', () => {
    expect(stripReminderText('Whenever a creature enters, draw a card.'))
      .toBe('Whenever a creature enters, draw a card.');
  });

  it('handles multiple parenthetical groups', () => {
    expect(stripReminderText('Trample (...) Flying (...)'))
      .toBe('Trample  Flying');
  });
});

describe('replaceSelfReferences', () => {
  it('replaces the card name with __SELF__', () => {
    expect(replaceSelfReferences('When Token Maker enters, create a token.', 'Token Maker'))
      .toBe('When __SELF__ enters, create a token.');
  });

  it('replaces ~ with __SELF__', () => {
    expect(replaceSelfReferences('When ~ enters, draw a card.', 'Whatever'))
      .toBe('When __SELF__ enters, draw a card.');
  });

  it('is case-insensitive on the name', () => {
    expect(replaceSelfReferences('TOKEN MAKER enters.', 'Token Maker'))
      .toBe('__SELF__ enters.');
  });
});

describe('normalizeOracleText', () => {
  it('strips reminders, replaces self-refs, and lowercases', () => {
    const result = normalizeOracleText(
      'Flying (it can fly) When Token Maker enters, draw a card.',
      'Token Maker',
    );
    expect(result).toBe('flying  when __self__ enters, draw a card.');
  });

  it('collapses newlines so cross-line effects are reachable by sentence-anchored rules', () => {
    const result = normalizeOracleText(
      'This spell costs {1} less to cast for each creature that attacked this turn.\nDraw three cards.',
      'Rowdy Research',
    );
    expect(result).toBe(
      'this spell costs {1} less to cast for each creature that attacked this turn. draw three cards.',
    );
  });
});
