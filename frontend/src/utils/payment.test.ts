import { describe, expect, it } from 'vitest';
import {
  formatCardNumber,
  formatExpiry,
  isValidCardNumber,
  isValidCvv,
  isValidExpiry,
  isValidUpiId,
} from './payment';

const NOW = new Date('2026-12-13T10:00:00Z');

describe('isValidUpiId', () => {
  it('accepts a normal UPI id', () => {
    expect(isValidUpiId('yug@okhdfcbank')).toBe(true);
    expect(isValidUpiId('  name.surname@ybl ')).toBe(true);
  });
  it('rejects text without a handle', () => {
    expect(isValidUpiId('nope')).toBe(false);
    expect(isValidUpiId('name@')).toBe(false);
    expect(isValidUpiId('@ybl')).toBe(false);
  });
});

describe('isValidCardNumber', () => {
  it('accepts the standard 16 digit test card', () => {
    expect(isValidCardNumber('4111 1111 1111 1111')).toBe(true);
  });
  it('rejects a number that fails the checksum', () => {
    expect(isValidCardNumber('4111 1111 1111 1112')).toBe(false);
  });
  it('rejects letters and short numbers', () => {
    expect(isValidCardNumber('abcd efgh')).toBe(false);
    expect(isValidCardNumber('4111')).toBe(false);
  });
});

describe('formatCardNumber', () => {
  it('groups digits in fours and drops other characters', () => {
    expect(formatCardNumber('4111-1111 1111x1111')).toBe('4111 1111 1111 1111');
  });
  it('stops at 16 digits', () => {
    expect(formatCardNumber('41111111111111119999')).toBe('4111 1111 1111 1111');
  });
});

describe('expiry', () => {
  it('formats digits as MM/YY', () => {
    expect(formatExpiry('1230')).toBe('12/30');
    expect(formatExpiry('1')).toBe('1');
  });
  it('accepts a future date and the current month', () => {
    expect(isValidExpiry('12/30', NOW)).toBe(true);
    expect(isValidExpiry('12/26', NOW)).toBe(true);
  });
  it('rejects an expired card and impossible months', () => {
    expect(isValidExpiry('11/26', NOW)).toBe(false);
    expect(isValidExpiry('13/30', NOW)).toBe(false);
    expect(isValidExpiry('1/30', NOW)).toBe(false);
  });
});

describe('isValidCvv', () => {
  it('accepts 3 or 4 digits only', () => {
    expect(isValidCvv('123')).toBe(true);
    expect(isValidCvv('1234')).toBe(true);
    expect(isValidCvv('12')).toBe(false);
    expect(isValidCvv('12a')).toBe(false);
  });
});