import { validateTicketCount } from '../../src/domain/ticketCount';
import { ValidationError } from '../../src/errors/AppError';

describe('validateTicketCount', () => {
  const seatsAvailable = 10;

  it('accepts a whole number between 1 and seats available', () => {
    expect(() => validateTicketCount(1, seatsAvailable)).not.toThrow();
    expect(() => validateTicketCount(10, seatsAvailable)).not.toThrow();
  });

  it.each([0, -3, 1.5, NaN])('rejects invalid count %p', (count) => {
    expect(() => validateTicketCount(count, seatsAvailable)).toThrow(ValidationError);
  });

  it('rejects more tickets than seats available', () => {
    expect(() => validateTicketCount(11, seatsAvailable)).toThrow(ValidationError);
  });
});