import { AuthService } from '../../src/services/AuthService';
import { UserRepository, UserRecord } from '../../src/repositories/UserRepository';
import { ValidationError, ConflictError, UnauthorizedError } from '../../src/errors/AppError';

class InMemoryUserRepository implements UserRepository {
  users: UserRecord[] = [];
  async findByEmail(email: string) {
    return this.users.find((u) => u.email === email) ?? null;
  }
  async create(data: Omit<UserRecord, 'id'>) {
    const user = { ...data, id: String(this.users.length + 1) };
    this.users.push(user);
    return user;
  }
}

describe('AuthService', () => {
  let repo: InMemoryUserRepository;
  let service: AuthService;

  beforeEach(() => {
    repo = new InMemoryUserRepository();
    service = new AuthService(repo, 'test-secret');
  });

  it('registers a user and never returns the password hash', async () => {
    const result = await service.register({ name: 'Asha', email: 'asha@test.com', password: 'secret123' });
    expect(result.email).toBe('asha@test.com');
    expect(result).not.toHaveProperty('passwordHash');
    expect(repo.users[0].passwordHash).not.toBe('secret123');
  });

  it('rejects a duplicate email', async () => {
    await service.register({ name: 'Asha', email: 'asha@test.com', password: 'secret123' });
    await expect(
      service.register({ name: 'Other', email: 'asha@test.com', password: 'secret123' })
    ).rejects.toThrow(ConflictError);
  });

  it('rejects a short password', async () => {
    await expect(
      service.register({ name: 'Asha', email: 'asha@test.com', password: '123' })
    ).rejects.toThrow(ValidationError);
  });

  it('logs in with correct credentials and returns a token', async () => {
    await service.register({ name: 'Asha', email: 'asha@test.com', password: 'secret123' });
    const result = await service.login({ email: 'asha@test.com', password: 'secret123' });
    expect(typeof result.token).toBe('string');
  });

  it('rejects a wrong password', async () => {
    await service.register({ name: 'Asha', email: 'asha@test.com', password: 'secret123' });
    await expect(
      service.login({ email: 'asha@test.com', password: 'wrong-pass' })
    ).rejects.toThrow(UnauthorizedError);
  });
});