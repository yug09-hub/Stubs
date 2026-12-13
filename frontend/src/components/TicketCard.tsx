import { Link } from 'react-router-dom';
import { EventItem } from '../types';
import { eventDateParts, isSellingFast } from '../utils/eventDisplay';
import { formatPrice, hasStarted, isSoldOut } from '../utils/eventStatus';
import { EventArt } from './EventArt';

/** One event as a ticket: artwork on top, a perforated tear line, details underneath. Opens the event page. */
export function TicketCard({ event }: { event: EventItem }) {
  const { day, month, time } = eventDateParts(event.startsAt);
  const soldOut = isSoldOut(event);
  const started = hasStarted(event.startsAt);

  return (
    <Link
      to={`/events/${event.id}`}
      className="group card block overflow-hidden transition duration-300 hover:-translate-y-1 hover:border-violet/60 hover:shadow-glow"
    >
      <div className="relative h-44 overflow-hidden">
        <EventArt event={event} className="h-full w-full transition duration-500 group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-surface/70 via-transparent to-transparent" />
        <span className="chip absolute left-3 top-3 border-white/20 bg-night/60 capitalize backdrop-blur">{event.category}</span>
        {(soldOut || started) && (
          <span className="absolute right-3 top-3 rounded-full bg-night/80 px-3 py-1 text-xs font-bold text-rose">
            {started ? 'Started' : 'Sold out'}
          </span>
        )}
        {!soldOut && !started && isSellingFast(event) && (
          <span className="absolute right-3 top-3 rounded-full bg-rose px-3 py-1 text-xs font-bold text-white">Selling fast</span>
        )}
        <div className="absolute bottom-3 left-3 rounded-xl bg-night/70 px-3 py-1.5 text-center backdrop-blur">
          <p className="font-display text-xl font-extrabold leading-none">{day}</p>
          <p className="text-xs font-semibold uppercase tracking-wide text-violet-soft">{month}</p>
        </div>
      </div>

      <div className="relative border-t-2 border-dashed border-night">
        <span className="absolute -left-3 -top-3 h-6 w-6 rounded-full bg-night" />
        <span className="absolute -right-3 -top-3 h-6 w-6 rounded-full bg-night" />
      </div>

      <div className="p-4 pt-5">
        <h3 className="truncate text-lg font-extrabold">{event.name}</h3>
        <p className="mt-0.5 truncate text-sm text-mute">{event.venue} · {time}</p>
        <div className="mt-4 flex items-end justify-between">
          <p className="font-display text-xl font-extrabold text-gold">{formatPrice(event.ticketPrice)}</p>
          <p className={`text-xs font-semibold ${soldOut || isSellingFast(event) ? 'text-rose' : 'text-mint'}`}>
            {soldOut ? 'No seats left' : `${event.seatsAvailable} seats left`}
          </p>
        </div>
      </div>
    </Link>
  );
}