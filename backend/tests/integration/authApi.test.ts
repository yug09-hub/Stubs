import request from 'supertest';
import { createApp } from '../../src/app';
import { AuthService } from '../../src/services/AuthService';
import { InMemoryUserRepository } from '../helpers/InMemoryUserRepository';

describe('Auth API', () => {
  let app: ReturnType<typeof createApp>;

  beforeEach(() => {
    const authService = new AuthService(new InMemoryUserRepository(), 'test-secret');
    app = createApp({ authService });
  });

  const validUser = { name: 'Asha', email: 'asha@test.com', password: 'secret123' };

  it('POST /api/auth/register creates a user (201) without exposing the hash', async () => {
    const res = await request(app).post('/api/auth/register').send(validUser);
    expect(res.status).toBe(201);
    expect(res.body.email).toBe('asha@test.com');
    expect(res.body).not.toHaveProperty('passwordHash');
  });

  it('POST /api/auth/register rejects a duplicate email (409)', async () => {
    await request(app).post('/api/auth/register').send(validUser);
    const res = await request(app).post('/api/auth/register').send(validUser);
    expect(res.status).toBe(409);
    expect(res.body.error).toBeDefined();
  });

  it('POST /api/auth/register rejects a malformed body (400)', async () => {
    const res = await request(app).post('/api/auth/register').send({ email: 'not-an-email' });
    expect(res.status).toBe(400);
  });

  it('POST /api/auth/login returns a token (200)', async () => {
    await request(app).post('/api/auth/register').send(validUser);
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: validUser.email, password: validUser.password });
    expect(res.status).toBe(200);
    expect(typeof res.body.token).toBe('string');
  });

  it('POST /api/auth/login rejects a wrong password (401)', async () => {
    await request(app).post('/api/auth/register').send(validUser);
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: validUser.email, password: 'wrong-pass' });
    expect(res.status).toBe(401);
  });
});