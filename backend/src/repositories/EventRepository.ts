export interface EventSearchFilters {
  q?: string;
  venue?: string;
  category?: string;
  from?: Date;
  to?: Date;
  minPrice?: number;
  maxPrice?: number;
}

export interface EventRecord {
  id: string;
  code: string;
  name: string;
  venue: string;
  category: string;
  startsAt: Date;
  ticketPrice: number;
  seatsAvailable: number;
}

/** Contract for event storage. EventService depends on this, not on Prisma. */
export interface EventRepository {
  findById(id: string): Promise<EventRecord | null>;
  findByCode(code: string): Promise<EventRecord | null>;
  create(data: Omit<EventRecord, 'id'>): Promise<EventRecord>;
  update(id: string, data: Partial<Omit<EventRecord, 'id'>>): Promise<EventRecord>;
  delete(id: string): Promise<void>;
  listUpcoming(now: Date): Promise<EventRecord[]>;
  search(filters: EventSearchFilters, now: Date): Promise<EventRecord[]>;
}
