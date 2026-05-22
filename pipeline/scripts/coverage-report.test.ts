import { describe, it, expect } from 'vitest';
import { hasNearMiss } from './coverage-report';

describe('hasNearMiss', () => {
  it('finds an anchor within window of a proximity term', () => {
    expect(hasNearMiss('destroy target creature', { anchors: ['destroy'], proximity: ['creature'], window: 8 })).toBe(true);
  });
  it('rejects when anchor and proximity are too far apart', () => {
    const text = 'destroy ' + 'foo '.repeat(20) + 'creature';
    expect(hasNearMiss(text, { anchors: ['destroy'], proximity: ['creature'], window: 8 })).toBe(false);
  });
  it('finds anchor either side of proximity', () => {
    expect(hasNearMiss('creatures you control destroy', { anchors: ['destroy'], proximity: ['creature'], window: 8 })).toBe(true);
  });
  it('returns false when neither anchor nor proximity appears', () => {
    expect(hasNearMiss('draw a card', { anchors: ['destroy'], proximity: ['creature'], window: 8 })).toBe(false);
  });
});
