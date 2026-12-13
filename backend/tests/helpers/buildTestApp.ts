import request from 'supertest';
import { createApp } from '../../src/app';
import { AuthService } from '../../src/services/AuthService';
import { BookingService } from '../../src/services/BookingService';
import { EventService } from '../../src/services/EventService';
import { InMemoryBookingRepository } from './InMemoryBookingRepository';
import { InMemoryEventRepository } from './InMemoryEventRepository';
import { InMemoryUserRepository } from './InMemoryUserRepository';

export const TEST_SECRET = 'test-secret';
/** A fixed "current time", so tests about past and future events never depend on the real clock. */
export const NOW = new Date('2026-12-12T10:00:00Z');

/** Wires the whole app to in-memory storage, so API tests need no database. */
export function buildTestApp() {
  const users = new InMemoryUserRepository();
  const events = new InMemoryEventRepository();
  const bookings = new InMemoryBookingRepository(events);
  const authService = new AuthService(users, TEST_SECRET);
  const eventService = new EventService(events, () => NOW);
  const bookingService = new BookingService(bookings, events, () => NOW);
  const app = createApp({ authService, eventService, bookingService, jwtSecret: TEST_SECRET });

  /** Registers and logs in a user. Pass admin = true to promote them first. */
  async function tokenFor(email: string, admin = false): Promise<string> {
    await authService.register({ name: email.split('@')[0], email, password: 'secret123' });
    if (admin) users.users.find((u) => u.email === email)!.role = 'ADMIN';
    return (await authService.login({ email, password: 'secret123' })).token;
  }

  const bearer = (token: string) => ({ Authorization: `Bearer ${token}` });
  return { app, users, events, bookings, tokenFor, bearer, request };
}

export const sampleEvent = {
  code: 'CON-001',
  name: 'Rock Night',
  venue: 'City Arena',
  category: 'concert',
  startsAt: '2026-12-20T18:00:00.000Z',
  ticketPrice: 500,
  seatsAvailable: 10,
};
