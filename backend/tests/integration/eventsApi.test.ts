import request from 'supertest';
import { buildTestApp, sampleEvent } from '../helpers/buildTestApp';

describe('Events API', () => {
  let ctx: ReturnType<typeof buildTestApp>;
  let userToken: string;
  let adminToken: string;

  beforeEach(async () => {
    ctx = buildTestApp();
    userToken = await ctx.tokenFor('user@test.com');
    adminToken = await ctx.tokenFor('admin@test.com', true);
  });

  const createEvent = (body: object = sampleEvent, token = adminToken) =>
    request(ctx.app).post('/api/events').set(ctx.bearer(token)).send(body);

  it('GET /health answers without a token', async () => {
    const res = await request(ctx.app).get('/health');
    expect(res.status).toBe(200);
  });

  it('rejects requests without a token (401)', async () => {
    expect((await request(ctx.app).get('/api/events')).status).toBe(401);
  });

  describe('POST /api/events', () => {
    it('lets an admin create an event (201)', async () => {
      const res = await createEvent();
      expect(res.status).toBe(201);
      expect(res.body.code).toBe('CON-001');
      expect(res.body.id).toBeDefined();
    });

    it('blocks a normal user (403)', async () => {
      expect((await createEvent(sampleEvent, userToken)).status).toBe(403);
    });

    it('rejects a duplicate event code (409)', async () => {
      await createEvent();
      const res = await createEvent({ ...sampleEvent, name: 'Other' });
      expect(res.status).toBe(409);
      expect(res.body.error).toMatch(/already exists/);
    });

    it('rejects a malformed body (400)', async () => {
      expect((await createEvent({ code: 'X' })).status).toBe(400);
    });

    it('rejects a negative price (400)', async () => {
      expect((await createEvent({ ...sampleEvent, ticketPrice: -5 })).status).toBe(400);
    });
  });

  describe('GET /api/events', () => {
    it('lists only upcoming events, soonest first', async () => {
      await createEvent({ ...sampleEvent, code: 'LATE', startsAt: '2026-12-25T10:00:00.000Z' });
      await createEvent({ ...sampleEvent, code: 'PAST', startsAt: '2026-12-01T10:00:00.000Z' });
      await createEvent({ ...sampleEvent, code: 'SOON' });
      const res = await request(ctx.app).get('/api/events').set(ctx.bearer(userToken));
      expect(res.status).toBe(200);
      expect(res.body.map((e: { code: string }) => e.code)).toEqual(['SOON', 'LATE']);
    });
  });

  describe('GET /api/events/search', () => {
    beforeEach(async () => {
      await createEvent({ ...sampleEvent, code: 'A', name: 'Rock Night', ticketPrice: 500 });
      await createEvent({ ...sampleEvent, code: 'B', name: 'Jazz Evening', category: 'theatre', venue: 'Opera House', ticketPrice: 1500 });
    });
    const search = (query: string) => request(ctx.app).get(`/api/events/search?${query}`).set(ctx.bearer(userToken));

    it('searches by name, ignoring case', async () => {
      const res = await search('q=rock');
      expect(res.body.map((e: { code: string }) => e.code)).toEqual(['A']);
    });

    it('filters by category and by venue', async () => {
      expect((await search('category=theatre')).body).toHaveLength(1);
      expect((await search('venue=opera')).body[0].code).toBe('B');
    });

    it('filters by price range', async () => {
      expect((await search('minPrice=1000')).body.map((e: { code: string }) => e.code)).toEqual(['B']);
      expect((await search('maxPrice=1000')).body.map((e: { code: string }) => e.code)).toEqual(['A']);
    });

    it('filters by date range', async () => {
      const res = await search('from=2026-12-21T00:00:00.000Z');
      expect(res.body).toHaveLength(0);
    });

    it('rejects an invalid date (400)', async () => {
      expect((await search('from=not-a-date')).status).toBe(400);
    });
  });

  describe('PUT, DELETE and add-seats (admin only)', () => {
    let id: string;
    beforeEach(async () => {
      id = (await createEvent()).body.id;
    });

    it('updates an event', async () => {
      const res = await request(ctx.app).put(`/api/events/${id}`).set(ctx.bearer(adminToken)).send({ name: 'Renamed' });
      expect(res.status).toBe(200);
      expect(res.body.name).toBe('Renamed');
    });

    it('rejects changing the code to one already in use (409)', async () => {
      await createEvent({ ...sampleEvent, code: 'TAKEN' });
      const res = await request(ctx.app).put(`/api/events/${id}`).set(ctx.bearer(adminToken)).send({ code: 'TAKEN' });
      expect(res.status).toBe(409);
    });

    it('returns 404 when updating a missing event', async () => {
      const res = await request(ctx.app).put('/api/events/missing').set(ctx.bearer(adminToken)).send({ name: 'x' });
      expect(res.status).toBe(404);
    });

    it('blocks a normal user from updating (403)', async () => {
      const res = await request(ctx.app).put(`/api/events/${id}`).set(ctx.bearer(userToken)).send({ name: 'x' });
      expect(res.status).toBe(403);
    });

    it('deletes an event (204)', async () => {
      const res = await request(ctx.app).delete(`/api/events/${id}`).set(ctx.bearer(adminToken));
      expect(res.status).toBe(204);
      expect(ctx.events.events).toHaveLength(0);
    });

    it('blocks a normal user from deleting (403)', async () => {
      expect((await request(ctx.app).delete(`/api/events/${id}`).set(ctx.bearer(userToken))).status).toBe(403);
    });

    it('adds seats', async () => {
      const res = await request(ctx.app).post(`/api/events/${id}/add-seats`).set(ctx.bearer(adminToken)).send({ seats: 50 });
      expect(res.status).toBe(200);
      expect(res.body.seatsAvailable).toBe(60);
    });

    it('rejects invalid seat counts (400)', async () => {
      const res = await request(ctx.app).post(`/api/events/${id}/add-seats`).set(ctx.bearer(adminToken)).send({ seats: 0 });
      expect(res.status).toBe(400);
    });

    it('blocks a normal user from adding seats (403)', async () => {
      const res = await request(ctx.app).post(`/api/events/${id}/add-seats`).set(ctx.bearer(userToken)).send({ seats: 5 });
      expect(res.status).toBe(403);
    });
  });
});
