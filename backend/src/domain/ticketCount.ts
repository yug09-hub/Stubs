import { ValidationError } from '../errors/AppError';

export function validateTicketCount(count: number, seatsAvailable: number): void {
  if (!Number.isInteger(count) || count < 1) {
    throw new ValidationError('Tickets must be a whole number of at least 1');
  }
  if (count > seatsAvailable) {
    throw new ValidationError(`Only ${seatsAvailable} seats available`);
  }
}