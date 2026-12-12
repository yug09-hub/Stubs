export type BookingStatus = 'CONFIRMED' | 'CANCELLED';

export interface BookingRecord {
  id: string;
  userId: string;
  eventId: string;
  tickets: number;
  totalPrice: number;
  bookedAt: Date;
  status: BookingStatus;
}

/**
 * bookSeats and cancel must each be ONE atomic operation (a database transaction),
 * so two users can never take the same last seat.
 */
export interface BookingRepository {
  /** Returns null if there were not enough seats at the moment of booking. */
  bookSeats(data: Omit<BookingRecord, 'id' | 'status'>): Promise<BookingRecord | null>;
  findById(id: string): Promise<BookingRecord | null>;
  listByUser(userId: string): Promise<BookingRecord[]>;
  cancel(id: string): Promise<BookingRecord>;
}