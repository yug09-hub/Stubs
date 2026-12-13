import { NextFunction, Request, Response } from 'express';
import { idParam } from './params';
import '../middleware/auth'; // loads the type that adds req.user
import { BookingService } from '../services/BookingService';
import { bookSchema } from '../validators/eventSchemas';

/** HTTP layer for bookings. Always acts as the logged-in user, never a user id from the body. */
export class BookingController {
  constructor(private readonly bookings: BookingService) {}

  book = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { tickets } = bookSchema.parse(req.body);
      res.status(201).json(await this.bookings.book(req.user!.id, idParam(req), tickets));
    } catch (err) {
      next(err);
    }
  };

  listMine = async (req: Request, res: Response, next: NextFunction) => {
    try {
      res.json(await this.bookings.listMine(req.user!.id));
    } catch (err) {
      next(err);
    }
  };

  cancel = async (req: Request, res: Response, next: NextFunction) => {
    try {
      res.json(await this.bookings.cancel(req.user!.id, idParam(req)));
    } catch (err) {
      next(err);
    }
  };
}
