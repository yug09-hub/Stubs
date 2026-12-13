import { Booking, EventItem } from '../types';
import { eventDateParts } from '../utils/eventDisplay';
import { formatPrice } from '../utils/eventStatus';
import { bookingRef, qrCells } from '../utils/ticket';
import { EventArt } from './EventArt';

/** The confirmation ticket: event details on the left, a scan code on the right, a tear line between. */
export function TicketStub({ event, booking }: { event: EventItem; booking: Booking }) {
  const { weekday, day, month, time } = eventDateParts(event.startsAt);
  const cells = qrCells(booking.id);

  return (
    <div className="relative isolate flex flex-col overflow-hidden rounded-3xl border border-white/15 shadow-glow sm:flex-row">
      <EventArt event={event} className="absolute inset-0 -z-10 h-full w-full" />
      <div className="absolute inset-0 -z-10 bg-night/55" />

      <div className="flex-1 p-6 sm:p-8">
        <span className="chip border-mint/40 bg-mint/15 text-mint">Booking confirmed</span>
        <h2 className="mt-4 text-3xl font-extrabold leading-tight">{event.name}</h2>
        <p className="mt-2 text-ivory/80">{weekday}, {day} {month} · {time}</p>
        <p className="text-ivory/80">{event.venue}</p>
        <dl className="mt-6 grid grid-cols-3 gap-4 text-sm">
          <div>
            <dt className="text-ivory/60">Tickets</dt>
            <dd className="font-display text-xl font-extrabold">{booking.tickets}</dd>
          </div>
          <div>
            <dt className="text-ivory/60">Total paid</dt>
            <dd className="font-display text-xl font-extrabold text-gold">{formatPrice(booking.totalPrice)}</dd>
          </div>
          <div>
            <dt className="text-ivory/60">Reference</dt>
            <dd className="font-display text-xl font-extrabold">{bookingRef(booking.id)}</dd>
          </div>
        </dl>
      </div>

      <div className="relative border-t-2 border-dashed border-night sm:w-0 sm:border-l-2 sm:border-t-0">
        <span className="absolute -top-3 left-1/2 hidden h-6 w-6 -translate-x-1/2 rounded-full bg-night sm:block" />
        <span className="absolute -bottom-3 left-1/2 hidden h-6 w-6 -translate-x-1/2 rounded-full bg-night sm:block" />
      </div>

      <div className="flex flex-col items-center justify-center gap-2 bg-night/40 p-6 sm:w-56">
        <svg viewBox="-1 -1 23 23" className="h-36 w-36 rounded-xl bg-white p-1" shapeRendering="crispEdges" role="img" aria-label="Entry code">
          {cells.map((row, r) =>
            row.map((on, c) => (on ? <rect key={`${r}-${c}`} x={c} y={r} width="1" height="1" fill="#0A0714" /> : null))
          )}
        </svg>
        <p className="text-xs text-ivory/70">Show this at the gate</p>
      </div>
    </div>
  );
}