import cors from 'cors';
import express from 'express';
import { errorHandler } from './middleware/errorHandler';
import { createAuthRouter } from './routes/authRoutes';
import { AuthService } from './services/AuthService';

export interface AppDependencies {
  authService: AuthService;
}

/** Builds the Express app. Dependencies are injected so tests can swap in fakes. */
export function createApp(deps: AppDependencies) {
  const app = express();
  app.use(cors());
  app.use(express.json());
  app.use('/api/auth', createAuthRouter(deps.authService));
  app.use(errorHandler);
  return app;
}