import bcrypt from 'bcryptjs';
import { ensureAdmin } from '../../src/bootstrap/ensureAdmin';
import { InMemoryUserRepository } from '../helpers/InMemoryUserRepository';

describe('ensureAdmin', () => {
  let users: InMemoryUserRepository;
  beforeEach(() => {
    users = new InMemoryUserRepository();
  });

  it('creates an admin with a hashed password when none exists', async () => {
    const result = await ensureAdmin(users, 'Admin@Example.com', 'admin123');
    expect(result).toBe('created');
    expect(users.users[0]).toMatchObject({ email: 'admin@example.com', role: 'ADMIN' });
    expect(users.users[0].passwordHash).not.toBe('admin123');
    expect(await bcrypt.compare('admin123', users.users[0].passwordHash)).toBe(true);
  });

  it('does nothing when the account already exists, so restarts are safe', async () => {
    await ensureAdmin(users, 'admin@example.com', 'admin123');
    expect(await ensureAdmin(users, 'admin@example.com', 'different')).toBe('exists');
    expect(users.users).toHaveLength(1);
  });
});
