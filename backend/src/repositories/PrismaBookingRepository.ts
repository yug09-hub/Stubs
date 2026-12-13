import { Booking, PrismaClient } from '@prisma/client';
import { BookingRecord, BookingRepository } from './BookingRepository';

function toRecord(b: Booking): BookingRecord {
  return {
    id: b.id,
    userId: b.userId,
    eventId: b.eventId,
    tickets: b.tickets,
    totalPrice: Number(b.totalPrice),
    bookedAt: b.bookedAt,
    status: b.status,
  };
}

export class PrismaBookingRepository implements BookingRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async bookSeats(data: Omit<BookingRecord, 'id' | 'status' | 'event'>) {
    return this.prisma.$transaction(async (tx) => {
      // Conditional update: only decrements if enough seats remain right now.
      const updated = await tx.event.updateMany({
        where: { id: data.eventId, seatsAvailable: { gte: data.tickets } },
        data: { seatsAvailable: { decrement: data.tickets } },
      });
      if (updated.count === 0) return null;
      const booking = await tx.booking.create({ data });
      return toRecord(booking);
    });
  }

  async findById(id: string) {
    const b = await this.prisma.booking.findUnique({ where: { id } });
    return b ? toRecord(b) : null;
  }

  async listByUser(userId: string) {
    const list = await this.prisma.booking.findMany({
      where: { userId },
      orderBy: { bookedAt: 'desc' },
      include: { event: { select: { code: true, name: true, venue: true, startsAt: true } } },
    });
    return list.map((b) => ({ ...toRecord(b), event: b.event }));
  }

  async cancel(id: string) {
    return this.prisma.$transaction(async (tx) => {
      // Only flips CONFIRMED -> CANCELLED once, so seats are never returned twice.
      const claimed = await tx.booking.updateMany({
        where: { id, status: 'CONFIRMED' },
        data: { status: 'CANCELLED' },
      });
      const booking = await tx.booking.findUniqueOrThrow({ where: { id } });
      if (claimed.count === 1) {
        await tx.event.update({
          where: { id: booking.eventId },
          data: { seatsAvailable: { increment: booking.tickets } },
        });
      }
      return toRecord(booking);
    });
  }
}
