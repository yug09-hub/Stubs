import { useCallback, useEffect, useState } from 'react';
import { api, EventInput } from '../api/client';
import { EventForm } from '../components/EventForm';
import { EventItem } from '../types';
import { formatPrice } from '../utils/eventStatus';

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="card p-5">
      <p className="text-sm text-mute">{label}</p>
      <p className="mt-1 font-display text-3xl font-extrabold">{value}</p>
    </div>
  );
}

export function AdminPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [editing, setEditing] = useState<EventItem | 'new' | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    try {
      setEvents(await api.listEvents());
    } catch (err) {
      setError((err as Error).message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function save(input: EventInput) {
    if (editing === 'new') await api.createEvent(input);
    else if (editing) await api.updateEvent(editing.id, input);
    setNotice(editing === 'new' ? 'Event added.' : 'Changes saved.');
    setEditing(null);
    await load();
  }

  /** Runs an action, then refreshes the list and shows a message (or the error). */
  async function run(action: () => Promise<unknown>, done: string) {
    setError('');
    setNotice('');
    try {
      await action();
      setNotice(done);
      await load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  function addSeats(event: EventItem) {
    const value = window.prompt(`How many seats do you want to add to ${event.name}?`, '10');
    if (value === null) return;
    run(() => api.addSeats(event.id, Number(value)), 'Seats added.');
  }

  const totalSeats = events.reduce((sum, e) => sum + e.seatsAvailable, 0);

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">Manage events</h1>
          <p className="mt-2 text-mute">Add, edit and remove events. Changes show up for everyone straight away.</p>
        </div>
        {!editing && <button className="btn-primary" onClick={() => setEditing('new')}>+ Add event</button>}
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <Stat label="Upcoming events" value={events.length} />
        <Stat label="Seats on sale" value={totalSeats} />
        <Stat label="Sold out" value={events.filter((e) => e.seatsAvailable === 0).length} />
      </div>

      {notice && (
        <p role="status" className="mt-5 rounded-xl border border-mint/30 bg-mint/10 p-3 text-sm font-medium text-mint">{notice}</p>
      )}
      {error && (
        <p role="alert" className="mt-5 rounded-xl border border-rose/30 bg-rose/10 p-3 text-sm text-rose">{error}</p>
      )}

      {editing && (
        <div className="mt-6">
          <EventForm initial={editing === 'new' ? undefined : editing} onSubmit={save} onCancel={() => setEditing(null)} />
        </div>
      )}

      <div className="card mt-6 overflow-x-auto">
        <table className="w-full min-w-[700px] text-left text-sm">
          <thead className="border-b border-white/10 text-mute">
            <tr>
              <th className="p-4 font-medium">Event</th>
              <th className="p-4 font-medium">Date</th>
              <th className="p-4 font-medium">Price</th>
              <th className="p-4 font-medium">Seats left</th>
              <th className="p-4 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {events.map((e) => (
              <tr key={e.id} className="border-b border-white/5 last:border-0 hover:bg-white/[0.03]">
                <td className="p-4">
                  <p className="font-semibold">{e.name}</p>
                  <p className="text-xs text-mute">{e.code} · {e.venue} · <span className="capitalize">{e.category}</span></p>
                </td>
                <td className="p-4 text-mute">
                  {new Date(e.startsAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                </td>
                <td className="p-4 font-semibold text-gold">{formatPrice(e.ticketPrice)}</td>
                <td className={`p-4 font-semibold ${e.seatsAvailable === 0 ? 'text-rose' : 'text-mint'}`}>
                  {e.seatsAvailable === 0 ? 'Sold out' : e.seatsAvailable}
                </td>
                <td className="p-4">
                  <div className="flex justify-end gap-2">
                    <button className="btn-ghost !px-3 !py-1.5" onClick={() => addSeats(e)}>Add seats</button>
                    <button className="btn-ghost !px-3 !py-1.5" onClick={() => setEditing(e)}>Edit</button>
                    <button
                      className="btn-danger !px-3 !py-1.5"
                      onClick={() => window.confirm(`Delete ${e.name}?`) && run(() => api.deleteEvent(e.id), 'Event deleted.')}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {events.length === 0 && <p className="p-8 text-center text-mute">No upcoming events yet. Add the first one.</p>}
      </div>
    </main>
  );
}