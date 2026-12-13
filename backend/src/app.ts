import cors from 'cors';
import express from 'express';
import { errorHandler } from './middleware/errorHandler';
import { createAuthRouter } from './routes/authRoutes';
import { createBookingRouter } from './routes/bookingRoutes';
import { createEventRouter } from './routes/eventRoutes';
import { AuthService } from './services/AuthService';
import { BookingService } from './services/BookingService';
import { EventService } from './services/EventService';

export interface AppDependencies {
  authService: AuthService;
  eventService: EventService;
  bookingService: BookingService;
  jwtSecret: string;
}

/** Builds the Express app. Dependencies are injected so tests can swap in fakes. */
export function createApp(deps: AppDependencies) {
  const app = express();
  app.use(cors());
  app.use(express.json());
  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });
  app.use('/api/auth', createAuthRouter(deps.authService));
  app.use('/api/events', createEventRouter(deps.eventService, deps.bookingService, deps.jwtSecret));
  app.use('/api/bookings', createBookingRouter(deps.bookingService, deps.jwtSecret));
  app.use(errorHandler);
  return app;
}
