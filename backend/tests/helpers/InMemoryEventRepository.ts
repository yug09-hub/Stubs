import { EventRecord, EventRepository } from '../../src/repositories/EventRepository';

/** Test double so event rules can be tested without a database. */
export class InMemoryEventRepository implements EventRepository {
  events: EventRecord[] = [];

  async findById(id: string) {
    return this.events.find((e) => e.id === id) ?? null;
  }

  async findByCode(code: string) {
    return this.events.find((e) => e.code === code) ?? null;
  }

  async create(data: Omit<EventRecord, 'id'>) {
    const event = { ...data, id: String(this.events.length + 1) };
    this.events.push(event);
    return event;
  }

  async update(id: string, data: Partial<Omit<EventRecord, 'id'>>) {
    const event = this.events.find((e) => e.id === id)!;
    Object.assign(event, data);
    return event;
  }

  async delete(id: string) {
    this.events = this.events.filter((e) => e.id !== id);
  }

  async listUpcoming(now: Date) {
    return this.events
      .filter((e) => e.startsAt.getTime() > now.getTime())
      .sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime());
  }
}