import { Router } from 'express';
import { BookingController } from '../controllers/BookingController';
import { authenticate } from '../middleware/auth';
import { BookingService } from '../services/BookingService';

/** Everything under /api/bookings. Users only ever see and cancel their own bookings. */
export function createBookingRouter(bookingService: BookingService, jwtSecret: string): Router {
  const controller = new BookingController(bookingService);
  const router = Router();
  router.use(authenticate(jwtSecret));
  router.get('/me', controller.listMine);
  router.post('/:id/cancel', controller.cancel);
  return router;
}
