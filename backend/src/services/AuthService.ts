import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { UserRepository } from '../repositories/UserRepository';
import { ConflictError, UnauthorizedError, ValidationError } from '../errors/AppError';

interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

interface LoginInput {
  email: string;
  password: string;
}

const MIN_PASSWORD_LENGTH = 6;

export class AuthService {
  constructor(
    private readonly users: UserRepository,
    private readonly jwtSecret: string
  ) {}

  async register(input: RegisterInput) {
    if (input.password.length < MIN_PASSWORD_LENGTH) {
      throw new ValidationError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters`);
    }
    const email = input.email.trim().toLowerCase();
    if (await this.users.findByEmail(email)) {
      throw new ConflictError('Email is already registered');
    }
    const passwordHash = await bcrypt.hash(input.password, 10);
    const user = await this.users.create({
      name: input.name.trim(),
      email,
      passwordHash,
      role: 'USER',
    });
    return { id: user.id, name: user.name, email: user.email, role: user.role };
  }

  async login(input: LoginInput) {
    const user = await this.users.findByEmail(input.email.trim().toLowerCase());
    // Same message for unknown email and wrong password, so attackers can't tell which was wrong.
    if (!user || !(await bcrypt.compare(input.password, user.passwordHash))) {
      throw new UnauthorizedError('Invalid email or password');
    }
    const token = jwt.sign({ sub: user.id, role: user.role }, this.jwtSecret, { expiresIn: '1d' });
    return { token, user: { id: user.id, name: user.name, email: user.email, role: user.role } };
  }
}