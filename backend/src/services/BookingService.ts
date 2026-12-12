import { BookingRecord, BookingRepository } from '../repositories/BookingRepository';
import { EventRepository } from '../repositories/EventRepository';
import { validateTicketCount } from '../domain/ticketCount';
import { ConflictError, ForbiddenError, NotFoundError, ValidationError } from '../errors/AppError';

export class BookingService {
  constructor(
    private readonly bookings: BookingRepository,
    private readonly events: EventRepository,
    private readonly now: () => Date = () => new Date()
  ) {}

  async book(userId: string, eventId: string, tickets: number): Promise<BookingRecord> {
    const event = await this.events.findById(eventId);
    if (!event) throw new NotFoundError('Event not found');
    if (event.startsAt.getTime() <= this.now().getTime()) {
      throw new ValidationError('This event has already started');
    }
    validateTicketCount(tickets, event.seatsAvailable);

    const booking = await this.bookings.bookSeats({
      userId,
      eventId,
      tickets,
      // Price is locked in now, so later price changes never affect this booking.
      totalPrice: event.ticketPrice * tickets,
      bookedAt: this.now(),
    });
    // The seat check above can race with another user; the atomic repository call is the real guard.
    if (!booking) throw new ValidationError('Not enough seats available');
    return booking;
  }

  async cancel(userId: string, bookingId: string): Promise<BookingRecord> {
    const booking = await this.bookings.findById(bookingId);
    if (!booking) throw new NotFoundError('Booking not found');
    if (booking.userId !== userId) throw new ForbiddenError('You can only cancel your own bookings');
    if (booking.status === 'CANCELLED') throw new ConflictError('Booking is already cancelled');

    const event = await this.events.findById(booking.eventId);
    if (!event) throw new NotFoundError('Event not found');
    if (event.startsAt.getTime() <= this.now().getTime()) {
      throw new ValidationError('Cannot cancel after the event has started');
    }
    return this.bookings.cancel(bookingId);
  }

  listMine(userId: string): Promise<BookingRecord[]> {
    return this.bookings.listByUser(userId);
  }
}