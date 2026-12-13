import request from 'supertest';
import { buildTestApp, sampleEvent } from '../helpers/buildTestApp';

describe('Bookings API', () => {
  let ctx: ReturnType<typeof buildTestApp>;
  let userToken: string;
  let otherToken: string;
  let eventId: string;

  beforeEach(async () => {
    ctx = buildTestApp();
    userToken = await ctx.tokenFor('user@test.com');
    otherToken = await ctx.tokenFor('other@test.com');
    const { startsAt, ...rest } = sampleEvent;
    eventId = (await ctx.events.create({ ...rest, startsAt: new Date(startsAt) })).id;
  });

  const book = (tickets: unknown, token = userToken, id = eventId) =>
    request(ctx.app).post(`/api/events/${id}/book`).set(ctx.bearer(token)).send({ tickets });
  const seatsLeft = () => ctx.events.events.find((e) => e.id === eventId)!.seatsAvailable;

  describe('POST /api/events/:id/book', () => {
    it('books tickets (201), stores the total price and reduces seats', async () => {
      const res = await book(2);
      expect(res.status).toBe(201);
      expect(res.body.status).toBe('CONFIRMED');
      expect(res.body.totalPrice).toBe(1000);
      expect(seatsLeft()).toBe(8);
    });

    it.each([0, -1, 1.5])('rejects %p tickets (400) and leaves seats unchanged', async (count) => {
      expect((await book(count)).status).toBe(400);
      expect(seatsLeft()).toBe(10);
    });

    it('rejects a non-numeric ticket count (400)', async () => {
      expect((await book('two')).status).toBe(400);
    });

    it('rejects more tickets than seats (400)', async () => {
      expect((await book(11)).status).toBe(400);
      expect(seatsLeft()).toBe(10);
    });

    it('rejects an event that already started (400)', async () => {
      const past = await ctx.events.create({ ...sampleEvent, code: 'OLD', startsAt: new Date('2026-12-01T10:00:00Z') });
      expect((await book(1, userToken, past.id)).status).toBe(400);
    });

    it('returns 404 for a missing event', async () => {
      expect((await book(1, userToken, 'missing')).status).toBe(404);
    });

    it('requires a token (401)', async () => {
      const res = await request(ctx.app).post(`/api/events/${eventId}/book`).send({ tickets: 1 });
      expect(res.status).toBe(401);
    });
  });

  describe('GET /api/bookings/me', () => {
    it('lists only my bookings, each with its event details', async () => {
      await book(1);
      await book(1, otherToken);
      const res = await request(ctx.app).get('/api/bookings/me').set(ctx.bearer(userToken));
      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(1);
      expect(res.body[0].event).toMatchObject({ code: 'CON-001', name: 'Rock Night', venue: 'City Arena' });
      expect(res.body[0].event.startsAt).toBeDefined();
    });
  });

  describe('POST /api/bookings/:id/cancel', () => {
    const cancel = (id: string, token = userToken) =>
      request(ctx.app).post(`/api/bookings/${id}/cancel`).set(ctx.bearer(token));

    it('cancels a booking and returns the seats', async () => {
      const id = (await book(3)).body.id;
      const res = await cancel(id);
      expect(res.status).toBe(200);
      expect(res.body.status).toBe('CANCELLED');
      expect(seatsLeft()).toBe(10);
    });

    it("rejects cancelling someone else's booking (403)", async () => {
      const id = (await book(1)).body.id;
      expect((await cancel(id, otherToken)).status).toBe(403);
    });

    it('rejects cancelling twice (409)', async () => {
      const id = (await book(1)).body.id;
      await cancel(id);
      expect((await cancel(id)).status).toBe(409);
      expect(seatsLeft()).toBe(10);
    });

    it('returns 404 for a missing booking', async () => {
      expect((await cancel('missing')).status).toBe(404);
    });
  });
});
