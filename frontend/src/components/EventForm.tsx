import { FormEvent, useState } from 'react';
import { EventInput } from '../api/client';
import { EventItem } from '../types';

interface Props {
  initial?: EventItem;
  onSubmit: (input: EventInput) => Promise<void>;
  onCancel: () => void;
}

const CATEGORIES = ['concert', 'conference', 'sports', 'theatre'];

/** Converts an ISO timestamp to the "YYYY-MM-DDTHH:mm" form that datetime-local inputs expect. */
const toLocalInput = (iso: string) => {
  const d = new Date(iso);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
};

/** Used for both "add event" and "edit event". `initial` decides which one it is. */
export function EventForm({ initial, onSubmit, onCancel }: Props) {
  const [form, setForm] = useState({
    code: initial?.code ?? '',
    name: initial?.name ?? '',
    venue: initial?.venue ?? '',
    category: initial?.category ?? 'concert',
    startsAt: initial ? toLocalInput(initial.startsAt) : '',
    ticketPrice: String(initial?.ticketPrice ?? ''),
    seatsAvailable: String(initial?.seatsAvailable ?? ''),
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (key: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm({ ...form, [key]: e.target.value });

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await onSubmit({
        ...form,
        startsAt: new Date(form.startsAt).toISOString(),
        ticketPrice: Number(form.ticketPrice),
        seatsAvailable: Number(form.seatsAvailable),
      });
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="card grid gap-4 p-6 shadow-lift sm:grid-cols-2">
      <h2 className="text-xl font-extrabold sm:col-span-2">{initial ? `Edit ${initial.name}` : 'Add a new event'}</h2>
      <div>
        <label className="label" htmlFor="code">Event code</label>
        <input id="code" required className="field" placeholder="CON-001" value={form.code} onChange={set('code')} />
      </div>
      <div>
        <label className="label" htmlFor="name">Event name</label>
        <input id="name" required className="field" placeholder="Rock Night Live" value={form.name} onChange={set('name')} />
      </div>
      <div>
        <label className="label" htmlFor="venue">Venue</label>
        <input id="venue" required className="field" placeholder="City Arena" value={form.venue} onChange={set('venue')} />
      </div>
      <div>
        <label className="label" htmlFor="category">Category</label>
        <select id="category" className="field" value={form.category} onChange={set('category')}>
          {CATEGORIES.map((c) => (
            <option key={c} value={c} className="bg-surface capitalize">{c}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="startsAt">Date and time</label>
        <input id="startsAt" type="datetime-local" required className="field [color-scheme:dark]" value={form.startsAt} onChange={set('startsAt')} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label" htmlFor="ticketPrice">Ticket price (₹)</label>
          <input id="ticketPrice" type="number" min="0" step="1" required className="field" value={form.ticketPrice} onChange={set('ticketPrice')} />
        </div>
        <div>
          <label className="label" htmlFor="seatsAvailable">Seats</label>
          <input id="seatsAvailable" type="number" min="0" step="1" required className="field" value={form.seatsAvailable} onChange={set('seatsAvailable')} />
        </div>
      </div>
      {error && (
        <p role="alert" className="rounded-xl border border-rose/30 bg-rose/10 p-3 text-sm text-rose sm:col-span-2">{error}</p>
      )}
      <div className="flex justify-end gap-2 sm:col-span-2">
        <button type="button" className="btn-ghost" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn-primary" disabled={busy}>
          {busy ? 'Saving…' : initial ? 'Save changes' : 'Add event'}
        </button>
      </div>
    </form>
  );
}