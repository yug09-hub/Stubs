import { EventService } from '../../src/services/EventService';
import { InMemoryEventRepository } from '../helpers/InMemoryEventRepository';
import { ConflictError, NotFoundError, ValidationError } from '../../src/errors/AppError';

const NOW = new Date('2026-12-12T10:00:00Z');
const FUTURE = new Date('2026-12-20T18:00:00Z');
const PAST = new Date('2026-12-01T18:00:00Z');

const validEvent = {
  code: 'CON-001',
  name: 'Rock Night',
  venue: 'City Arena',
  category: 'concert',
  startsAt: FUTURE,
  ticketPrice: 500,
  seatsAvailable: 100,
};

describe('EventService', () => {
  let repo: InMemoryEventRepository;
  let service: EventService;

  beforeEach(() => {
    repo = new InMemoryEventRepository();
    service = new EventService(repo, () => NOW);
  });

  describe('create', () => {
    it('creates an event', async () => {
      const event = await service.create(validEvent);
      expect(event.id).toBeDefined();
      expect(event.code).toBe('CON-001');
    });

    it('rejects a duplicate event code', async () => {
      await service.create(validEvent);
      await expect(service.create({ ...validEvent, name: 'Other' })).rejects.toThrow(ConflictError);
    });

    it.each([
      ['negative price', { ticketPrice: -1 }],
      ['fractional seats', { seatsAvailable: 2.5 }],
      ['negative seats', { seatsAvailable: -5 }],
      ['empty name', { name: '  ' }],
      ['invalid date', { startsAt: new Date('nope') }],
    ])('rejects %s', async (_label, override) => {
      await expect(service.create({ ...validEvent, ...override })).rejects.toThrow(ValidationError);
    });
  });

  describe('update', () => {
    it('updates an event', async () => {
      const event = await service.create(validEvent);
      const updated = await service.update(event.id, { name: 'Rock Night 2' });
      expect(updated.name).toBe('Rock Night 2');
    });

    it('allows an event to keep its own code', async () => {
      const event = await service.create(validEvent);
      await expect(service.update(event.id, { code: 'CON-001' })).resolves.toBeDefined();
    });

    it('rejects a code already used by another event', async () => {
      await service.create(validEvent);
      const second = await service.create({ ...validEvent, code: 'CON-002' });
      await expect(service.update(second.id, { code: 'CON-001' })).rejects.toThrow(ConflictError);
    });

    it('throws NotFound for a missing event', async () => {
      await expect(service.update('missing', { name: 'x' })).rejects.toThrow(NotFoundError);
    });
  });

  describe('remove', () => {
    it('deletes an event', async () => {
      const event = await service.create(validEvent);
      await service.remove(event.id);
      expect(repo.events).toHaveLength(0);
    });

    it('throws NotFound for a missing event', async () => {
      await expect(service.remove('missing')).rejects.toThrow(NotFoundError);
    });
  });

  describe('listUpcoming', () => {
    it('returns only future events, soonest first', async () => {
      await service.create({ ...validEvent, code: 'A', startsAt: new Date('2026-12-25T10:00:00Z') });
      await service.create({ ...validEvent, code: 'B', startsAt: PAST });
      await service.create({ ...validEvent, code: 'C', startsAt: FUTURE });
      const list = await service.listUpcoming();
      expect(list.map((e) => e.code)).toEqual(['C', 'A']);
    });
  });

  describe('addSeats', () => {
    it('adds seats to an event', async () => {
      const event = await service.create(validEvent);
      const updated = await service.addSeats(event.id, 50);
      expect(updated.seatsAvailable).toBe(150);
    });

    it.each([0, -5, 1.5])('rejects %p seats', async (seats) => {
      const event = await service.create(validEvent);
      await expect(service.addSeats(event.id, seats)).rejects.toThrow(ValidationError);
    });
  });
});

describe('EventService.search', () => {
  it('returns only upcoming events that match the filters', async () => {
    const repo = new InMemoryEventRepository();
    const service = new EventService(repo, () => NOW);
    await service.create({ ...validEvent, code: 'A', name: 'Rock Night' });
    await service.create({ ...validEvent, code: 'B', name: 'Rock Past', startsAt: PAST });
    await service.create({ ...validEvent, code: 'C', name: 'Jazz', category: 'theatre' });
    const found = await service.search({ q: 'rock' });
    expect(found.map((e) => e.code)).toEqual(['A']);
  });
});
