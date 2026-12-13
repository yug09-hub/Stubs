import { describe, expect, it } from 'vitest';
import { Booking } from '../types';
import { bookingRef, bookingStats, qrCells } from './ticket';

const NOW = new Date('2026-12-12T10:00:00Z');
const make = (over: Partial<Booking>): Booking => ({
  id: 'b1', eventId: 'e1', tickets: 1, totalPrice: 100, bookedAt: '2026-12-10T10:00:00Z', status: 'CONFIRMED',
  event: { code: 'A', name: 'Show', venue: 'Hall', startsAt: '2026-12-20T18:00:00Z' },
  ...over,
});

describe('bookingRef', () => {
  it('builds a short upper-case reference from the id', () => {
    expect(bookingRef('abc-123-def-456')).toBe('EVTABC123DE');
  });
});

describe('qrCells', () => {
  it('is a 21 by 21 grid', () => {
    const grid = qrCells('x');
    expect(grid).toHaveLength(21);
    expect(grid.every((row) => row.length === 21)).toBe(true);
  });
  it('is the same for the same booking', () => {
    expect(qrCells('same')).toEqual(qrCells('same'));
  });
  it('always draws the corner marker', () => {
    const grid = qrCells('anything');
    expect(grid[0][0]).toBe(true);
    expect(grid[1][1]).toBe(false);
    expect(grid[3][3]).toBe(true);
  });
});

describe('bookingStats', () => {
  it('counts upcoming, past and cancelled, and totals only confirmed spending', () => {
    const stats = bookingStats(
      [
        make({ id: '1', totalPrice: 300 }),
        make({ id: '2', totalPrice: 200, event: { code: 'B', name: 'Old', venue: 'H', startsAt: '2026-12-01T18:00:00Z' } }),
        make({ id: '3', totalPrice: 999, status: 'CANCELLED' }),
      ],
      NOW
    );
    expect(stats).toEqual({ upcoming: 1, past: 1, cancelled: 1, spent: 500 });
  });
});