    import { createApp } from './app';
import { env } from './config/env';
import { prisma } from './config/prisma';
import { PrismaUserRepository } from './repositories/PrismaUserRepository';
import { AuthService } from './services/AuthService';

const authService = new AuthService(new PrismaUserRepository(prisma), env.jwtSecret);
const app = createApp({ authService });

app.listen(env.port, () => {
  console.log(`API running on http://localhost:${env.port}`);
});