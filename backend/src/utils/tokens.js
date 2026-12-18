import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';

export function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function createAccessToken(user, secret) {
  return jwt.sign({ sub: user.id, type: 'access' }, secret, { expiresIn: '15m' });
}

export function createRefreshToken(user, secret) {
  return jwt.sign(
    { sub: user.id, type: 'refresh', jti: crypto.randomUUID() },
    secret,
    { expiresIn: '7d' },
  );
}
