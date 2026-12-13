import { Router } from 'express';
import { BookingController } from '../controllers/BookingController';
import { EventController } from '../controllers/EventController';
import { authenticate, requireAdmin } from '../middleware/auth';
import { BookingService } from '../services/BookingService';
import { EventService } from '../services/EventService';

/** Everything under /api/events. All routes need a login; write routes also need an admin. */
export function createEventRouter(eventService: EventService, bookingService: BookingService, jwtSecret: string): Router {
  const events = new EventController(eventService);
  const bookings = new BookingController(bookingService);
  const router = Router();

  router.use(authenticate(jwtSecret));
  router.get('/', events.list);
  router.get('/search', events.search); // must stay above '/:id' routes
  router.post('/', requireAdmin, events.create);
  router.put('/:id', requireAdmin, events.update);
  router.delete('/:id', requireAdmin, events.remove);
  router.post('/:id/add-seats', requireAdmin, events.addSeats);
  router.post('/:id/book', bookings.book);
  return router;
}
