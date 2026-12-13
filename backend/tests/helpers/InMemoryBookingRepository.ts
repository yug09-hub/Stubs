import { BookingRecord, BookingRepository } from '../../src/repositories/BookingRepository';
import { InMemoryEventRepository } from './InMemoryEventRepository';

/** Test double. Shares the event store so seat counts stay consistent. */
export class InMemoryBookingRepository implements BookingRepository {
  bookings: BookingRecord[] = [];

  constructor(private readonly events: InMemoryEventRepository) {}

  async bookSeats(data: Omit<BookingRecord, 'id' | 'status' | 'event'>) {
    const event = this.events.events.find((e) => e.id === data.eventId);
    if (!event || event.seatsAvailable < data.tickets) return null;
    event.seatsAvailable -= data.tickets;
    const booking: BookingRecord = { ...data, id: String(this.bookings.length + 1), status: 'CONFIRMED' };
    this.bookings.push(booking);
    return booking;
  }

  async findById(id: string) {
    return this.bookings.find((b) => b.id === id) ?? null;
  }

  async listByUser(userId: string) {
    return this.bookings
      .filter((b) => b.userId === userId)
      .map((b) => {
        const e = this.events.events.find((ev) => ev.id === b.eventId)!;
        return { ...b, event: { code: e.code, name: e.name, venue: e.venue, startsAt: e.startsAt } };
      });
  }

  async cancel(id: string) {
    const booking = this.bookings.find((b) => b.id === id)!;
    booking.status = 'CANCELLED';
    const event = this.events.events.find((e) => e.id === booking.eventId)!;
    event.seatsAvailable += booking.tickets;
    return booking;
  }
}
