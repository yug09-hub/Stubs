import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client';
import { EventArt } from '../components/EventArt';
import { TicketStub } from '../components/TicketStub';
import { Booking, EventItem } from '../types';
import { eventDateParts, isSellingFast } from '../utils/eventDisplay';
import { canBook, formatPrice, hasStarted, isSoldOut } from '../utils/eventStatus';

export function EventDetailPage() {
  const { id } = useParams();
  const [event, setEvent] = useState<EventItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [tickets, setTickets] = useState(1);
  const [busy, setBusy] = useState(false);
  const [bookError, setBookError] = useState('');
  const [booking, setBooking] = useState<Booking | null>(null);

  useEffect(() => {
    api
      .listEvents()
      .then((events) => setEvent(events.find((e) => e.id === id) ?? null))
      .catch((err: Error) => setLoadError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  async function book() {
    if (!event) return;
    setBusy(true);
    setBookError('');
    try {
      setBooking(await api.book(event.id, tickets));
    } catch (err) {
      setBookError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <main className="mx-auto max-w-6xl px-4 py-10"><div className="card h-96 animate-pulse bg-white/[0.04]" /></main>;

  if (loadError || !event) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-3xl font-extrabold">{loadError ? 'Could not load this event' : 'Event not found'}</h1>
        <p className="mt-2 text-mute">{loadError || 'It may have ended or been removed.'}</p>
        <Link to="/" className="btn-primary mt-6">Back to events</Link>
      </main>
    );
  }

  if (booking) {
    return (
      <main className="mx-auto max-w-4xl space-y-6 px-4 py-10">
        <h1 className="text-4xl font-extrabold tracking-tight">You’re going.</h1>
        <TicketStub event={event} booking={booking} />
        <div className="flex flex-wrap gap-3">
          <Link to="/bookings" className="btn-primary">View my bookings</Link>
          <Link to="/" className="btn-ghost">Back to events</Link>
        </div>
      </main>
    );
  }

  const { weekday, day, month, time } = eventDateParts(event.startsAt);
  const soldOut = isSoldOut(event);
  const started = hasStarted(event.startsAt);
  const bookable = canBook(event);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <Link to="/" className="text-sm font-semibold text-mute hover:text-ivory">← All events</Link>
      <div className="mt-4 grid gap-8 lg:grid-cols-[1fr_380px]">
        <section>
          <div className="relative isolate h-64 overflow-hidden rounded-3xl border border-white/10 sm:h-80">
            <EventArt event={event} className="absolute inset-0 -z-10 h-full w-full" />
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-night/80 to-transparent" />
            <span className="chip absolute left-5 top-5 border-white/20 bg-night/60 capitalize backdrop-blur">{event.category}</span>
          </div>
          <h1 className="mt-6 text-4xl font-extrabold tracking-tight sm:text-5xl">{event.name}</h1>
          <dl className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="card p-4">
              <dt className="text-sm text-mute">When</dt>
              <dd className="mt-1 font-semibold">{weekday}, {day} {month} · {time}</dd>
            </div>
            <div className="card p-4">
              <dt className="text-sm text-mute">Where</dt>
              <dd className="mt-1 font-semibold">{event.venue}</dd>
            </div>
          </dl>
          <p className="mt-6 text-sm text-mute">Event code {event.code}</p>
        </section>

        <aside className="card h-fit space-y-5 p-6 shadow-lift lg:sticky lg:top-24">
          <div className="flex items-end justify-between">
            <p className="font-display text-3xl font-extrabold text-gold">{formatPrice(event.ticketPrice)}</p>
            <p className={`text-sm font-semibold ${soldOut || isSellingFast(event) ? 'text-rose' : 'text-mint'}`}>
              {soldOut ? 'Sold out' : `${event.seatsAvailable} seats left`}
            </p>
          </div>

          <div className="flex items-center justify-between border-y border-dashed border-white/15 py-4">
            <span className="text-sm font-medium text-mute">Tickets</span>
            <div className="flex items-center gap-3">
              <button className="btn-ghost !px-3.5" aria-label="One fewer ticket" disabled={!bookable || tickets <= 1} onClick={() => setTickets(tickets - 1)}>−</button>
              <output aria-live="polite" className="w-8 text-center font-display text-2xl font-extrabold">{tickets}</output>
              <button className="btn-ghost !px-3.5" aria-label="One more ticket" disabled={!bookable || tickets >= event.seatsAvailable} onClick={() => setTickets(tickets + 1)}>+</button>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-mute">Total</span>
            <span className="font-display text-2xl font-extrabold">{formatPrice(tickets * event.ticketPrice)}</span>
          </div>

          {bookError && (
            <p role="alert" className="rounded-xl border border-rose/30 bg-rose/10 p-3 text-sm text-rose">{bookError}</p>
          )}
          <button className="btn-primary w-full !py-3" disabled={!bookable || busy} onClick={book}>
            {busy ? 'Booking…' : started ? 'This event has started' : soldOut ? 'Sold out' : 'Book tickets'}
          </button>
        </aside>
      </div>
    </main>
  );
}