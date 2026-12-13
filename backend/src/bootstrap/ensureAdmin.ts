import bcrypt from 'bcryptjs';
import { UserRepository } from '../repositories/UserRepository';

/**
 * Makes sure one admin account exists. Safe to run on every start: if the email is already
 * registered it does nothing, so it never overwrites a password or creates duplicates.
 */
export async function ensureAdmin(
  users: UserRepository,
  email: string,
  password: string
): Promise<'created' | 'exists'> {
  const normalised = email.trim().toLowerCase();
  if (await users.findByEmail(normalised)) return 'exists';
  await users.create({
    name: 'Admin',
    email: normalised,
    passwordHash: await bcrypt.hash(password, 10),
    role: 'ADMIN',
  });
  return 'created';
}
