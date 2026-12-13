export interface Palette {
  from: string;
  to: string;
  accent: string;
}

const PALETTES: Record<string, Palette> = {
  concert: { from: '#5B3DF5', to: '#FF4D8D', accent: '#FFC857' },
  conference: { from: '#2563EB', to: '#7C5CFF', accent: '#67E8F9' },
  sports: { from: '#059669', to: '#2563EB', accent: '#FFC857' },
  theatre: { from: '#BE123C', to: '#7C3AED', accent: '#FFC857' },
};
const FALLBACK: Palette = { from: '#4C3FA8', to: '#1C1633', accent: '#A894FF' };

/** Colours for an event's artwork, chosen by category (case-insensitive). */
export const paletteFor = (category: string): Palette => PALETTES[category.trim().toLowerCase()] ?? FALLBACK;

/** Turns text into a stable number, so the same event code always gets the same artwork. */
export function hashString(text: string): number {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** A tiny repeatable random number generator: same seed, same sequence. */
export function seededRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

/** "Selling fast" means a few seats are left, but not sold out. */
export const isSellingFast = (event: { seatsAvailable: number }) =>
  event.seatsAvailable > 0 && event.seatsAvailable <= 10;

export function eventDateParts(iso: string) {
  const date = new Date(iso);
  return {
    day: date.getDate(),
    month: date.toLocaleString('en-IN', { month: 'short' }),
    weekday: date.toLocaleString('en-IN', { weekday: 'short' }),
    time: date.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }),
  };
}