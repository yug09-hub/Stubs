import { NextFunction, Request, Response } from 'express';
import { idParam } from './params';
import { EventService } from '../services/EventService';
import {
  addSeatsSchema,
  createEventSchema,
  searchSchema,
  updateEventSchema,
} from '../validators/eventSchemas';

/** HTTP layer for events: validates input, calls EventService, shapes the response. */
export class EventController {
  constructor(private readonly events: EventService) {}

  list = async (_req: Request, res: Response, next: NextFunction) => {
    try {
      res.json(await this.events.listUpcoming());
    } catch (err) {
      next(err);
    }
  };

  search = async (req: Request, res: Response, next: NextFunction) => {
    try {
      res.json(await this.events.search(searchSchema.parse(req.query)));
    } catch (err) {
      next(err);
    }
  };

  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      res.status(201).json(await this.events.create(createEventSchema.parse(req.body)));
    } catch (err) {
      next(err);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction) => {
    try {
      res.json(await this.events.update(idParam(req), updateEventSchema.parse(req.body)));
    } catch (err) {
      next(err);
    }
  };

  remove = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.events.remove(idParam(req));
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  };

  addSeats = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { seats } = addSeatsSchema.parse(req.body);
      res.json(await this.events.addSeats(idParam(req), seats));
    } catch (err) {
      next(err);
    }
  };
}
