import { describe, expect, it } from 'vitest';
import { hashString, isSellingFast, paletteFor, seededRandom } from './eventDisplay';

describe('paletteFor', () => {
  it('returns the concert palette regardless of letter case', () => {
    expect(paletteFor('Concert')).toEqual(paletteFor('concert'));
  });
  it('gives different categories different colours', () => {
    expect(paletteFor('sports').from).not.toBe(paletteFor('theatre').from);
  });
  it('falls back to a default palette for unknown categories', () => {
    expect(paletteFor('mystery')).toEqual(paletteFor('another unknown'));
  });
});

describe('hashString', () => {
  it('is stable for the same text', () => {
    expect(hashString('CON-001')).toBe(hashString('CON-001'));
  });
  it('differs for different text', () => {
    expect(hashString('CON-001')).not.toBe(hashString('CON-002'));
  });
});

describe('seededRandom', () => {
  it('repeats the same sequence for the same seed', () => {
    const a = seededRandom(42);
    const b = seededRandom(42);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });
  it('stays between 0 and 1', () => {
    const next = seededRandom(7);
    for (let i = 0; i < 50; i++) {
      const value = next();
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });
});

describe('isSellingFast', () => {
  it('is true when 10 or fewer seats remain', () => {
    expect(isSellingFast({ seatsAvailable: 10 })).toBe(true);
    expect(isSellingFast({ seatsAvailable: 1 })).toBe(true);
  });
  it('is false with plenty of seats', () => {
    expect(isSellingFast({ seatsAvailable: 11 })).toBe(false);
  });
  it('is false when sold out, because that is a different state', () => {
    expect(isSellingFast({ seatsAvailable: 0 })).toBe(false);
  });
});