import {
  authenticateUser,
  registerUser,
  revokeRefreshToken,
  rotateRefreshToken,
} from '../services/authService.js';
import { AppError } from '../utils/AppError.js';
import { validateLogin, validateRegistration } from '../validators/authValidators.js';

const COOKIE_NAME = 'refreshToken';

function cookieOptions(config) {
  return {
    httpOnly: true,
    secure: config.nodeEnv === 'production',
    sameSite: 'strict',
    path: '/api/auth',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
}

export function createAuthController(config) {
  return {
    async register(req, res, next) {
      try {
        const errors = validateRegistration(req.body);
        if (errors.length) throw new AppError(400, errors.join(' '));
        const user = await registerUser(req.body);
        res.status(201).json({ user });
      } catch (error) {
        next(error);
      }
    },

    async login(req, res, next) {
      try {
        if (!validateLogin(req.body)) throw new AppError(400, 'A valid email and password are required.');
        const result = await authenticateUser(req.body, config);
        res.cookie(COOKIE_NAME, result.refreshToken, cookieOptions(config));
        res.json({ accessToken: result.accessToken, user: result.user });
      } catch (error) {
        next(error);
      }
    },

    async refresh(req, res, next) {
      try {
        const token = req.cookies?.[COOKIE_NAME];
        if (!token) throw new AppError(401, 'Refresh token is required.');
        const result = await rotateRefreshToken(token, config);
        res.cookie(COOKIE_NAME, result.refreshToken, cookieOptions(config));
        res.json({ accessToken: result.accessToken, user: result.user });
      } catch (error) {
        next(error);
      }
    },

    async logout(req, res, next) {
      try {
        await revokeRefreshToken(req.cookies?.[COOKIE_NAME]);
        res.clearCookie(COOKIE_NAME, { ...cookieOptions(config), maxAge: undefined });
        res.json({ message: 'Logged out successfully.' });
      } catch (error) {
        next(error);
      }
    },

  };
}
