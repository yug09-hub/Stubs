import { Booking, EventItem } from '../types';

export const hasStarted = (startsAt: string, now: Date = new Date()) => new Date(startsAt).getTime() <= now.getTime();

export const isSoldOut = (event: Pick<EventItem, 'seatsAvailable'>) => event.seatsAvailable <= 0;

/** The "Book" button is enabled only for events that have seats and have not started. */
export const canBook = (event: EventItem, now: Date = new Date()) => !isSoldOut(event) && !hasStarted(event.startsAt, now);

/** A booking can be cancelled only while confirmed and before its event starts. */
export const canCancel = (booking: Booking, now: Date = new Date()) =>
  booking.status === 'CONFIRMED' && !!booking.event && !hasStarted(booking.event.startsAt, now);

/** Turns the filter form into a query string, skipping empty fields. */
export function toQueryString(filters: Partial<Record<string, string>>): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    const trimmed = value?.trim();
    if (!trimmed) continue;
    // Date inputs give "2026-12-25"; the API wants a full ISO timestamp.
    params.set(key, key === 'from' || key === 'to' ? new Date(trimmed).toISOString() : trimmed);
  }
  return params.toString();
}

export const formatPrice = (amount: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);