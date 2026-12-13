import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api/client';
import { EventArt } from '../components/EventArt';
import { EMPTY_FILTERS, FilterBar } from '../components/FilterBar';
import { TicketCard } from '../components/TicketCard';
import { EventItem, SearchFilters } from '../types';
import { eventDateParts, isSellingFast, paletteFor } from '../utils/eventDisplay';
import { formatPrice, toQueryString } from '../utils/eventStatus';

const CATEGORIES = [
  { value: 'concert', label: 'Concerts' },
  { value: 'conference', label: 'Conferences' },
  { value: 'sports', label: 'Sports' },
  { value: 'theatre', label: 'Theatre' },
];

function Hero({ event }: { event: EventItem }) {
  const { weekday, day, month, time } = eventDateParts(event.startsAt);
  return (
    <section className="relative isolate overflow-hidden rounded-3xl border border-white/10 shadow-lift">
      <EventArt event={event} className="absolute inset-0 -z-10 h-full w-full" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-night via-night/70 to-transparent" />
      <div className="max-w-xl px-6 py-12 sm:px-10 sm:py-16">
        <span className="chip border-white/20 bg-white/10 capitalize">Next up · {event.category}</span>
        <h1 className="mt-4 text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">{event.name}</h1>
        <p className="mt-3 text-lg text-ivory/80">
          {weekday}, {day} {month} · {time}
        </p>
        <p className="text-ivory/80">{event.venue}</p>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <p className="font-display text-2xl font-extrabold text-gold">{formatPrice(event.ticketPrice)}</p>
          <p className={`text-sm font-semibold ${isSellingFast(event) ? 'text-rose' : 'text-mint'}`}>
            {event.seatsAvailable} seats left
          </p>
          <Link to={`/events/${event.id}`} className="btn-primary">Book tickets</Link>
        </div>
      </div>
    </section>
  );
}

function SkeletonGrid() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-hidden>
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="card h-72 animate-pulse bg-white/[0.04]" />
      ))}
    </div>
  );
}

export function EventsPage() {
  const [params] = useSearchParams();
  const q = params.get('q') ?? '';
  const [events, setEvents] = useState<EventItem[]>([]);
  const [filters, setFilters] = useState<SearchFilters>(EMPTY_FILTERS);
  const [showFilters, setShowFilters] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async (active: SearchFilters) => {
    setLoading(true);
    setError('');
    try {
      const query = toQueryString({ ...active });
      setEvents(query ? await api.searchEvents(query) : await api.listEvents());
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  // Runs on first load and whenever the navbar search changes the ?q= in the address.
  useEffect(() => {
    const next = { ...EMPTY_FILTERS, q };
    setFilters(next);
    load(next);
  }, [q, load]);

  const apply = (next: SearchFilters) => {
    setFilters(next);
    load(next);
  };

  const filtering = Object.values(filters).some((v) => v.trim() !== '');
  const sellingFast = events.filter(isSellingFast);

  return (
    <main className="mx-auto max-w-6xl space-y-10 px-4 py-8">
      {!filtering && !loading && events.length > 0 && <Hero event={events[0]} />}

      <section aria-label="Categories">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-extrabold">Explore categories</h2>
          <button className="btn-ghost !py-2" aria-expanded={showFilters} onClick={() => setShowFilters(!showFilters)}>
            {showFilters ? 'Hide filters' : 'More filters'}
          </button>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {CATEGORIES.map((c) => {
            const palette = paletteFor(c.value);
            const active = filters.category === c.value;
            return (
              <button
                key={c.value}
                aria-pressed={active}
                onClick={() => apply({ ...filters, category: active ? '' : c.value })}
                style={{ backgroundImage: `linear-gradient(135deg, ${palette.from}, ${palette.to})` }}
                className={`rounded-2xl px-4 py-6 text-left font-display text-lg font-extrabold transition duration-200 hover:-translate-y-0.5 ${
                  active ? 'ring-2 ring-white ring-offset-2 ring-offset-night' : 'opacity-85 hover:opacity-100'
                }`}
              >
                {c.label}
              </button>
            );
          })}
        </div>
        {showFilters && (
          <div className="mt-4">
            <FilterBar
              filters={filters}
              onChange={setFilters}
              onApply={() => load(filters)}
              onClear={() => apply(EMPTY_FILTERS)}
            />
          </div>
        )}
      </section>

      {error && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose/30 bg-rose/10 p-4 text-rose">
          <p>{error}</p>
          <button className="btn-ghost !py-1.5" onClick={() => load(filters)}>Try again</button>
        </div>
      )}

      {!filtering && !loading && sellingFast.length > 0 && (
        <section aria-label="Selling fast">
          <h2 className="text-2xl font-extrabold">Selling fast</h2>
          <p className="mt-1 text-sm text-mute">Ten seats or fewer left.</p>
          <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {sellingFast.map((event) => <TicketCard key={event.id} event={event} />)}
          </div>
        </section>
      )}

      <section aria-label="All events" aria-busy={loading}>
        <h2 className="text-2xl font-extrabold">{filtering ? 'Search results' : 'All upcoming events'}</h2>
        <div className="mt-4">
          {loading ? (
            <SkeletonGrid />
          ) : events.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {events.map((event) => <TicketCard key={event.id} event={event} />)}
            </div>
          ) : (
            !error && (
              <div className="card p-10 text-center">
                <p className="font-display text-xl font-extrabold">Nothing here yet</p>
                <p className="mt-1 text-mute">
                  {filtering ? 'No events match those filters. Try widening them.' : 'No upcoming events. Check back soon.'}
                </p>
                {filtering && <button className="btn-primary mt-5" onClick={() => apply(EMPTY_FILTERS)}>Clear filters</button>}
              </div>
            )
          )}
        </div>
      </section>
    </main>
  );
}