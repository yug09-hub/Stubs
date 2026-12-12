import { PrismaClient } from '@prisma/client';
import { UserRecord, UserRepository } from './UserRepository';

/** Real database implementation of UserRepository (the tests use an in-memory one). */
export class PrismaUserRepository implements UserRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findByEmail(email: string): Promise<UserRecord | null> {
    return this.prisma.user.findUnique({ where: { email } });
  }

  async create(data: Omit<UserRecord, 'id'>): Promise<UserRecord> {
    return this.prisma.user.create({ data });
  }
}