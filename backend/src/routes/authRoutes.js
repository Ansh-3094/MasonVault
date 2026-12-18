import { Router } from 'express';
import { createAuthController } from '../controllers/authController.js';

export function createAuthRoutes(config) {
  const router = Router();
  const controller = createAuthController(config);

  router.post('/register', controller.register);
  router.post('/login', controller.login);
  router.post('/refresh', controller.refresh);
  router.post('/logout', controller.logout);
  return router;
}
