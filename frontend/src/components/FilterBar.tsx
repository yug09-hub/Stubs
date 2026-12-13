import { FormEvent } from 'react';
import { SearchFilters } from '../types';

export const EMPTY_FILTERS: SearchFilters = { q: '', venue: '', category: '', from: '', to: '', minPrice: '', maxPrice: '' };

interface Props {
  filters: SearchFilters;
  onChange: (filters: SearchFilters) => void;
  onApply: () => void;
  onClear: () => void;
}

/** Name, venue, date range and price range. Category is chosen with the tiles above the list. */
export function FilterBar({ filters, onChange, onApply, onClear }: Props) {
  const set = (key: keyof SearchFilters) => (e: { target: { value: string } }) =>
    onChange({ ...filters, [key]: e.target.value });

  function submit(e: FormEvent) {
    e.preventDefault();
    onApply();
  }

  return (
    <form onSubmit={submit} className="card p-5">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label className="label" htmlFor="f-q">Event name</label>
          <input id="f-q" className="field" placeholder="Rock night" value={filters.q} onChange={set('q')} />
        </div>
        <div>
          <label className="label" htmlFor="f-venue">Venue</label>
          <input id="f-venue" className="field" placeholder="City arena" value={filters.venue} onChange={set('venue')} />
        </div>
        <div className="hidden lg:block" />
        <div>
          <label className="label" htmlFor="f-from">From date</label>
          <input id="f-from" type="date" className="field [color-scheme:dark]" value={filters.from} onChange={set('from')} />
        </div>
        <div>
          <label className="label" htmlFor="f-to">To date</label>
          <input id="f-to" type="date" className="field [color-scheme:dark]" value={filters.to} onChange={set('to')} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="f-min">Min price (₹)</label>
            <input id="f-min" type="number" min="0" className="field" value={filters.minPrice} onChange={set('minPrice')} />
          </div>
          <div>
            <label className="label" htmlFor="f-max">Max price (₹)</label>
            <input id="f-max" type="number" min="0" className="field" value={filters.maxPrice} onChange={set('maxPrice')} />
          </div>
        </div>
      </div>
      <div className="mt-5 flex justify-end gap-2">
        <button type="button" className="btn-ghost" onClick={onClear}>Clear all</button>
        <button type="submit" className="btn-primary">Apply filters</button>
      </div>
    </form>
  );
}