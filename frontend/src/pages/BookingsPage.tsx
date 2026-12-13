import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { EventArt } from '../components/EventArt';
import { Booking } from '../types';
import { eventDateParts } from '../utils/eventDisplay';
import { canCancel, formatPrice } from '../utils/eventStatus';
import { bookingRef, bookingStats } from '../utils/ticket';

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="card p-5">
      <p className="text-sm text-mute">{label}</p>
      <p className="mt-1 font-display text-3xl font-extrabold">{value}</p>
    </div>
  );
}

export function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [confirming, setConfirming] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setBookings(await api.myBookings());
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function cancel(booking: Booking) {
    setError('');
    setNotice('');
    try {
      await api.cancelBooking(booking.id);
      setNotice('Booking cancelled. Your seats went back on sale.');
      setConfirming(null);
      await load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  const stats = bookingStats(bookings);

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">My bookings</h1>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <Stat label="Upcoming" value={stats.upcoming} />
        <Stat label="Past" value={stats.past} />
        <Stat label="Total spent" value={formatPrice(stats.spent)} />
      </div>

      {notice && <p role="status" className="mt-5 rounded-xl border border-mint/30 bg-mint/10 p-3 text-sm font-medium text-mint">{notice}</p>}
      {error && <p role="alert" className="mt-5 rounded-xl border border-rose/30 bg-rose/10 p-3 text-sm text-rose">{error}</p>}
      {loading && <div className="card mt-6 h-40 animate-pulse bg-white/[0.04]" />}

      {!loading && bookings.length === 0 && (
        <div className="card mt-6 p-10 text-center">
          <p className="font-display text-xl font-extrabold">No bookings yet</p>
          <p className="mt-1 text-mute">Your tickets will show up here.</p>
          <Link to="/" className="btn-primary mt-5">Find an event</Link>
        </div>
      )}

      <ul className="mt-6 space-y-4">
        {bookings.map((b) => {
          const cancelled = b.status === 'CANCELLED';
          const date = b.event && eventDateParts(b.event.startsAt);
          return (
            <li key={b.id} className={`card flex flex-col overflow-hidden sm:flex-row ${cancelled ? 'opacity-60' : ''}`}>
              <div className="relative h-24 sm:h-auto sm:w-40">
                <EventArt event={{ code: b.event?.code ?? b.id, name: b.event?.name ?? 'Event', category: '' }} className="h-full w-full" />
                {date && (
                  <div className="absolute bottom-2 left-2 rounded-lg bg-night/70 px-2.5 py-1 text-center backdrop-blur">
                    <p className="font-display text-lg font-extrabold leading-none">{date.day}</p>
                    <p className="text-[10px] font-semibold uppercase text-violet-soft">{date.month}</p>
                  </div>
                )}
              </div>
              <div className="flex flex-1 flex-wrap items-center justify-between gap-4 p-5">
                <div>
                  <h2 className="text-xl font-extrabold">{b.event?.name ?? 'Event'}</h2>
                  <p className="text-sm text-mute">{b.event?.venue}{date && ` · ${date.weekday}, ${date.time}`}</p>
                  <p className="mt-2 text-sm">
                    {b.tickets} ticket{b.tickets > 1 ? 's' : ''} · <strong className="text-gold">{formatPrice(b.totalPrice)}</strong>
                    <span className="text-mute"> · {bookingRef(b.id)}</span>
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`rounded-full px-3 py-1 text-xs font-bold ${cancelled ? 'bg-white/10 text-mute' : 'bg-mint/15 text-mint'}`}>
                    {cancelled ? 'Cancelled' : 'Confirmed'}
                  </span>
                  {canCancel(b) &&
                    (confirming === b.id ? (
                      <div className="flex gap-2">
                        <button className="btn-danger !px-3 !py-1.5" onClick={() => cancel(b)}>Yes, cancel</button>
                        <button className="btn-ghost !px-3 !py-1.5" onClick={() => setConfirming(null)}>Keep it</button>
                      </div>
                    ) : (
                      <button className="btn-ghost !px-3 !py-1.5" onClick={() => setConfirming(b.id)}>Cancel booking</button>
                    ))}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </main>
  );
}