import { createApp } from './app';
import { ensureAdmin } from './bootstrap/ensureAdmin';
import { env } from './config/env';
import { prisma } from './config/prisma';
import { PrismaBookingRepository } from './repositories/PrismaBookingRepository';
import { PrismaEventRepository } from './repositories/PrismaEventRepository';
import { PrismaUserRepository } from './repositories/PrismaUserRepository';
import { AuthService } from './services/AuthService';
import { BookingService } from './services/BookingService';
import { EventService } from './services/EventService';

async function main() {
  const users = new PrismaUserRepository(prisma);
  const events = new PrismaEventRepository(prisma);
  const bookings = new PrismaBookingRepository(prisma);

  if (env.adminEmail && env.adminPassword) {
    const result = await ensureAdmin(users, env.adminEmail, env.adminPassword);
    if (result === 'created') console.log(`Admin account created: ${env.adminEmail}`);
  }

  const app = createApp({
    authService: new AuthService(users, env.jwtSecret),
    eventService: new EventService(events),
    bookingService: new BookingService(bookings, events),
    jwtSecret: env.jwtSecret,
  });

  app.listen(env.port, () => {
    console.log(`API running on http://localhost:${env.port}`);
  });
}

main().catch((err) => {
  console.error('Failed to start the server', err);
  process.exit(1);
});
