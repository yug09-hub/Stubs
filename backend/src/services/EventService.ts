import { EventRecord, EventRepository, EventSearchFilters } from '../repositories/EventRepository';
import { ConflictError, NotFoundError, ValidationError } from '../errors/AppError';

export type EventInput = Omit<EventRecord, 'id'>;

export class EventService {
  constructor(
    private readonly events: EventRepository,
    private readonly now: () => Date = () => new Date()
  ) {}

  async create(input: EventInput): Promise<EventRecord> {
    const data = this.validate(input) as EventInput;
    if (await this.events.findByCode(data.code)) {
      throw new ConflictError(`Event code "${data.code}" already exists`);
    }
    return this.events.create(data);
  }

  async update(id: string, input: Partial<EventInput>): Promise<EventRecord> {
    await this.getOrThrow(id);
    const data = this.validate(input);
    if (data.code) {
      const existing = await this.events.findByCode(data.code);
      if (existing && existing.id !== id) {
        throw new ConflictError(`Event code "${data.code}" already exists`);
      }
    }
    return this.events.update(id, data);
  }

  async remove(id: string): Promise<void> {
    await this.getOrThrow(id);
    await this.events.delete(id);
  }

  listUpcoming(): Promise<EventRecord[]> {
    return this.events.listUpcoming(this.now());
  }

  search(filters: EventSearchFilters): Promise<EventRecord[]> {
    return this.events.search(filters, this.now());
  }

  async addSeats(id: string, seats: number): Promise<EventRecord> {
    if (!Number.isInteger(seats) || seats < 1) {
      throw new ValidationError('Seats to add must be a whole number of at least 1');
    }
    const event = await this.getOrThrow(id);
    return this.events.update(id, { seatsAvailable: event.seatsAvailable + seats });
  }

  private async getOrThrow(id: string): Promise<EventRecord> {
    const event = await this.events.findById(id);
    if (!event) throw new NotFoundError('Event not found');
    return event;
  }

  /** Checks only the fields that are present, so it works for create and partial updates. */
  private validate(input: Partial<EventInput>): Partial<EventInput> {
    const data = { ...input };
    for (const key of ['code', 'name', 'venue', 'category'] as const) {
      if (data[key] !== undefined) {
        data[key] = data[key]!.trim();
        if (!data[key]) throw new ValidationError(`${key} is required`);
      }
    }
    if (data.ticketPrice !== undefined && (!Number.isFinite(data.ticketPrice) || data.ticketPrice < 0)) {
      throw new ValidationError('Ticket price must be 0 or more');
    }
    if (data.seatsAvailable !== undefined && (!Number.isInteger(data.seatsAvailable) || data.seatsAvailable < 0)) {
      throw new ValidationError('Seats must be a whole number of 0 or more');
    }
    if (data.startsAt !== undefined && Number.isNaN(data.startsAt.getTime())) {
      throw new ValidationError('A valid date and time is required');
    }
    return data;
  }
}
