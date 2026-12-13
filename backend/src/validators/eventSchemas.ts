import { z } from 'zod';

const eventFields = {
  code: z.string().trim().min(1, 'Event code is required'),
  name: z.string().trim().min(1, 'Name is required'),
  venue: z.string().trim().min(1, 'Venue is required'),
  category: z.string().trim().min(1, 'Category is required'),
  startsAt: z.coerce.date({ message: 'A valid date and time is required' }),
  ticketPrice: z.coerce.number({ message: 'Ticket price must be a number' }),
  seatsAvailable: z.coerce.number({ message: 'Seats must be a number' }),
};

export const createEventSchema = z.object(eventFields);
export const updateEventSchema = z.object(eventFields).partial();

export const bookSchema = z.object({
  tickets: z.number({ message: 'tickets must be a number' }),
});

export const addSeatsSchema = z.object({
  seats: z.number({ message: 'seats must be a number' }),
});

export const searchSchema = z.object({
  q: z.string().trim().optional(),
  venue: z.string().trim().optional(),
  category: z.string().trim().optional(),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
  minPrice: z.coerce.number().optional(),
  maxPrice: z.coerce.number().optional(),
});
