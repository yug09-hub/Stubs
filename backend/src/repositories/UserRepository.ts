export interface UserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: 'USER' | 'ADMIN';
}

/** Contract for user storage. AuthService depends on this, not on Prisma. */
export interface UserRepository {
  findByEmail(email: string): Promise<UserRecord | null>;
  create(data: Omit<UserRecord, 'id'>): Promise<UserRecord>;
}