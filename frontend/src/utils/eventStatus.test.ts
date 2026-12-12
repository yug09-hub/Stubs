import { describe, expect, it } from 'vitest';
import { Booking, EventItem } from '../types';
import { canBook, canCancel, toQueryString } from './eventStatus';

const NOW = new Date('2026-12-12T10:00:00Z');
const event: EventItem = {
  id: '1', code: 'A', name: 'Show', venue: 'Hall', category: 'concert',
  startsAt: '2026-12-20T18:00:00Z', ticketPrice: 100, seatsAvailable: 5,
};
const booking: Booking = {
  id: 'b1', eventId: '1', tickets: 1, totalPrice: 100, bookedAt: '2026-12-10T10:00:00Z',
  status: 'CONFIRMED', event: { code: 'A', name: 'Show', venue: 'Hall', startsAt: '2026-12-20T18:00:00Z' },
};

describe('canBook', () => {
  it('allows booking an upcoming event with seats', () => expect(canBook(event, NOW)).toBe(true));
  it('blocks a sold-out event', () => expect(canBook({ ...event, seatsAvailable: 0 }, NOW)).toBe(false));
  it('blocks an event that has started', () =>
    expect(canBook({ ...event, startsAt: '2026-12-12T09:00:00Z' }, NOW)).toBe(false));
});

describe('canCancel', () => {
  it('allows cancelling a confirmed booking before the event', () => expect(canCancel(booking, NOW)).toBe(true));
  it('blocks an already cancelled booking', () =>
    expect(canCancel({ ...booking, status: 'CANCELLED' }, NOW)).toBe(false));
  it('blocks cancelling after the event started', () =>
    expect(canCancel({ ...booking, event: { ...booking.event!, startsAt: '2026-12-12T09:00:00Z' } }, NOW)).toBe(false));
});

describe('toQueryString', () => {
  it('skips empty fields and trims values', () =>
    expect(toQueryString({ q: ' rock ', venue: '', category: 'concert' })).toBe('q=rock&category=concert'));
  it('converts date inputs to ISO timestamps', () =>
    expect(toQueryString({ from: '2026-12-25' })).toContain('from=2026-12-25T'));
});