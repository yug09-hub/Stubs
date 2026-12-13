import { Booking } from '../types';
import { hashString, seededRandom } from './eventDisplay';
import { hasStarted } from './eventStatus';

/** A short, readable reference shown on the ticket, such as EVTAB12CD34. */
export const bookingRef = (id: string) => `EVT${id.replace(/[^a-z0-9]/gi, '').slice(0, 8).toUpperCase()}`;

/**
 * A decorative scan-code pattern. It is generated from the booking id, so each ticket looks
 * different but never changes. The three corner markers are always drawn, like a real code.
 */
export function qrCells(seed: string, size = 21): boolean[][] {
  const rand = seededRandom(hashString(seed));
  const grid = Array.from({ length: size }, () => Array.from({ length: size }, () => rand() > 0.5));

  const marker = (top: number, left: number) => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const edge = r === 0 || r === 6 || c === 0 || c === 6;
        const centre = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        grid[top + r][left + c] = edge || centre;
      }
    }
  };
  marker(0, 0);
  marker(0, size - 7);
  marker(size - 7, 0);
  return grid;
}

/** Numbers for the My Bookings summary tiles. Cancelled bookings never count as spending. */
export function bookingStats(bookings: Booking[], now: Date = new Date()) {
  let upcoming = 0;
  let past = 0;
  let cancelled = 0;
  let spent = 0;
  for (const b of bookings) {
    if (b.status === 'CANCELLED') {
      cancelled++;
      continue;
    }
    spent += b.totalPrice;
    if (b.event && hasStarted(b.event.startsAt, now)) past++;
    else upcoming++;
  }
  return { upcoming, past, cancelled, spent };
}