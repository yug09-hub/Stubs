import { Booking, EventItem, User } from '../types';

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000';
const SESSION_KEY = 'stubs.session';

export interface Session {
  token: string;
  user: User;
}

export class ApiError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message);
  }
}

export const sessionStore = {
  load(): Session | null {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY) ?? 'null');
    } catch {
      return null;
    }
  },
  save: (session: Session) => localStorage.setItem(SESSION_KEY, JSON.stringify(session)),
  clear: () => localStorage.removeItem(SESSION_KEY),
};

/** Single place that talks HTTP: adds the token, parses JSON, turns { error } into ApiError. */
async function request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const token = sessionStore.load()?.token;
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: {
      ...(body !== undefined && { 'Content-Type': 'application/json' }),
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(data.error ?? 'Something went wrong. Try again.', res.status);
  return data as T;
}

export type EventInput = Omit<EventItem, 'id'>;

export const api = {
  health: () => request<{ status: string }>('/health'),
  register: (input: { name: string; email: string; password: string }) => request<User>('/api/auth/register', 'POST', input),
  login: (input: { email: string; password: string }) => request<Session>('/api/auth/login', 'POST', input),
  listEvents: () => request<EventItem[]>('/api/events'),
  searchEvents: (query: string) => request<EventItem[]>(`/api/events/search?${query}`),
  createEvent: (input: EventInput) => request<EventItem>('/api/events', 'POST', input),
  updateEvent: (id: string, input: Partial<EventInput>) => request<EventItem>(`/api/events/${id}`, 'PUT', input),
  deleteEvent: (id: string) => request<void>(`/api/events/${id}`, 'DELETE'),
  addSeats: (id: string, seats: number) => request<EventItem>(`/api/events/${id}/add-seats`, 'POST', { seats }),
  book: (id: string, tickets: number) => request<Booking>(`/api/events/${id}/book`, 'POST', { tickets }),
  myBookings: () => request<Booking[]>('/api/bookings/me'),
  cancelBooking: (id: string) => request<Booking>(`/api/bookings/${id}/cancel`, 'POST'),
};