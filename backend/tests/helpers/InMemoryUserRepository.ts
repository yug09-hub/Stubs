import { UserRepository, UserRecord } from '../../src/repositories/UserRepository';

/** Test double: lets API tests run without a real database. */
export class InMemoryUserRepository implements UserRepository {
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