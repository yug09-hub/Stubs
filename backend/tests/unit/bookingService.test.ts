import { BookingService } from '../../src/services/BookingService';
import { InMemoryEventRepository } from '../helpers/InMemoryEventRepository';
import { InMemoryBookingRepository } from '../helpers/InMemoryBookingRepository';
import { ConflictError, ForbiddenError, NotFoundError, ValidationError } from '../../src/errors/AppError';

const NOW = new Date('2026-12-12T10:00:00Z');

describe('BookingService', () => {
  let events: InMemoryEventRepository;
  let bookings: InMemoryBookingRepository;
  let service: BookingService;
  let futureId: string;
  let pastId: string;

  beforeEach(async () => {
    events = new InMemoryEventRepository();
    bookings = new InMemoryBookingRepository(events);
    service = new BookingService(bookings, events, () => NOW);
    const base = { name: 'Show', venue: 'Hall', category: 'concert', ticketPrice: 250, seatsAvailable: 10 };
    futureId = (await events.create({ ...base, code: 'F1', startsAt: new Date('2026-12-20T18:00:00Z') })).id;
    pastId = (await events.create({ ...base, code: 'P1', startsAt: new Date('2026-12-01T18:00:00Z') })).id;
  });

  describe('book', () => {
    it('books tickets, stores total price and reduces seats', async () => {
      const booking = await service.book('u1', futureId, 3);
      expect(booking.status).toBe('CONFIRMED');
      expect(booking.totalPrice).toBe(750);
      expect(booking.tickets).toBe(3);
      expect(events.events.find((e) => e.id === futureId)!.seatsAvailable).toBe(7);
    });

    it.each([0, -1, 1.5, NaN])('rejects %p tickets and leaves seats unchanged', async (count) => {
      await expect(service.book('u1', futureId, count)).rejects.toThrow(ValidationError);
      expect(events.events.find((e) => e.id === futureId)!.seatsAvailable).toBe(10);
    });

    it('rejects more tickets than seats available', async () => {
      await expect(service.book('u1', futureId, 11)).rejects.toThrow(ValidationError);
      expect(events.events.find((e) => e.id === futureId)!.seatsAvailable).toBe(10);
    });

    it('rejects booking a past event', async () => {
      await expect(service.book('u1', pastId, 1)).rejects.toThrow(ValidationError);
    });

    it('throws NotFound for a missing event', async () => {
      await expect(service.book('u1', 'missing', 1)).rejects.toThrow(NotFoundError);
    });

    it('keeps the old price on a booking after the event price changes', async () => {
      const booking = await service.book('u1', futureId, 2);
      await events.update(futureId, { ticketPrice: 999 });
      const [stored] = await service.listMine('u1');
      expect(stored.totalPrice).toBe(booking.totalPrice);
      expect(stored.totalPrice).toBe(500);
    });
  });

  describe('cancel', () => {
    it('cancels a booking and returns the seats', async () => {
      const booking = await service.book('u1', futureId, 4);
      const cancelled = await service.cancel('u1', booking.id);
      expect(cancelled.status).toBe('CANCELLED');
      expect(events.events.find((e) => e.id === futureId)!.seatsAvailable).toBe(10);
    });

    it('rejects cancelling someone else’s booking', async () => {
      const booking = await service.book('u1', futureId, 1);
      await expect(service.cancel('u2', booking.id)).rejects.toThrow(ForbiddenError);
    });

    it('rejects cancelling twice', async () => {
      const booking = await service.book('u1', futureId, 1);
      await service.cancel('u1', booking.id);
      await expect(service.cancel('u1', booking.id)).rejects.toThrow(ConflictError);
    });

    it('rejects cancelling after the event has started', async () => {
      const booking = await service.book('u1', futureId, 1);
      await events.update(futureId, { startsAt: new Date('2026-12-12T09:00:00Z') });
      await expect(service.cancel('u1', booking.id)).rejects.toThrow(ValidationError);
    });

    it('throws NotFound for a missing booking', async () => {
      await expect(service.cancel('u1', 'missing')).rejects.toThrow(NotFoundError);
    });
  });

  describe('listMine', () => {
    it('returns only the user’s own bookings', async () => {
      await service.book('u1', futureId, 1);
      await service.book('u2', futureId, 1);
      const mine = await service.listMine('u1');
      expect(mine).toHaveLength(1);
      expect(mine[0].userId).toBe('u1');
    });
  });
});