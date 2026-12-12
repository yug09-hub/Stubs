import { Prisma, PrismaClient } from '@prisma/client';
import { EventRecord, EventRepository } from './EventRepository';

type DbEvent = Prisma.EventGetPayload<object>;

/** Prisma stores price as Decimal; the rest of the app uses plain numbers. */
function toRecord(e: DbEvent): EventRecord {
  return {
    id: e.id,
    code: e.code,
    name: e.name,
    venue: e.venue,
    category: e.category,
    startsAt: e.startsAt,
    ticketPrice: Number(e.ticketPrice),
    seatsAvailable: e.seatsAvailable,
  };
}

export class PrismaEventRepository implements EventRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findById(id: string) {
    const e = await this.prisma.event.findUnique({ where: { id } });
    return e ? toRecord(e) : null;
  }

  async findByCode(code: string) {
    const e = await this.prisma.event.findUnique({ where: { code } });
    return e ? toRecord(e) : null;
  }

  async create(data: Omit<EventRecord, 'id'>) {
    return toRecord(await this.prisma.event.create({ data }));
  }

  async update(id: string, data: Partial<Omit<EventRecord, 'id'>>) {
    return toRecord(await this.prisma.event.update({ where: { id }, data }));
  }

  async delete(id: string) {
    await this.prisma.event.delete({ where: { id } });
  }

  async listUpcoming(now: Date) {
    const events = await this.prisma.event.findMany({
      where: { startsAt: { gt: now } },
      orderBy: { startsAt: 'asc' },
    });
    return events.map(toRecord);
  }
}