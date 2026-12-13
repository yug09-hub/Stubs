export type BookingStatus = 'CONFIRMED' | 'CANCELLED';

/** The few event fields the "My bookings" page shows next to each booking. */
export interface BookingEventSummary {
  code: string;
  name: string;
  venue: string;
  startsAt: Date;
}

export interface BookingRecord {
  id: string;
  userId: string;
  eventId: string;
  tickets: number;
  totalPrice: number;
  bookedAt: Date;
  status: BookingStatus;
  /** Filled in by listByUser only. */
  event?: BookingEventSummary;
}

/**
 * bookSeats and cancel must each be ONE atomic operation (a database transaction),
 * so two users can never take the same last seat.
 */
export interface BookingRepository {
  /** Returns null if there were not enough seats at the moment of booking. */
  bookSeats(data: Omit<BookingRecord, 'id' | 'status' | 'event'>): Promise<BookingRecord | null>;
  findById(id: string): Promise<BookingRecord | null>;
  /** Newest first, each booking carrying its event summary. */
  listByUser(userId: string): Promise<BookingRecord[]>;
  cancel(id: string): Promise<BookingRecord>;
}
