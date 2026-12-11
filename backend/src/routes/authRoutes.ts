import { Router } from 'express';
import { AuthController } from '../controllers/AuthController';
import { AuthService } from '../services/AuthService';

export function createAuthRouter(authService: AuthService): Router {
  const controller = new AuthController(authService);
  const router = Router();
  router.post('/register', controller.register);
  router.post('/login', controller.login);
  return router;
}