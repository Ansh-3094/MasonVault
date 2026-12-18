import { test } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { loadConfig } from '../src/config.js';
import User from '../src/models/User.js';
import Product from '../src/models/Product.js';
import Order from '../src/models/Order.js';
import { validateLogin, validateRegistration } from '../src/validators/authValidators.js';
import { createAccessToken, createRefreshToken } from '../src/utils/tokens.js';
import jwt from 'jsonwebtoken';

const config = {
  port: 5000,
  mongoUri: 'mongodb://127.0.0.1:27017/company-project-test',
  jwtSecret: 'a'.repeat(32),
  jwtRefreshSecret: 'b'.repeat(32),
  corsOrigin: 'http://localhost:5173',
  nodeEnv: 'test',
};

test('requires database and sufficiently strong JWT configuration', () => {
  assert.throws(() => loadConfig({}), /MONGO_URI, JWT_SECRET, JWT_REFRESH_SECRET/);
  assert.throws(() => loadConfig({ MONGO_URI: 'mongodb://localhost/test', JWT_SECRET: 'short', JWT_REFRESH_SECRET: 'short' }), /at least 32/);
  assert.throws(() => loadConfig({
    MONGO_URI: 'mongodb://localhost/test',
    JWT_SECRET: 'a'.repeat(32),
    JWT_REFRESH_SECRET: 'b'.repeat(32),
    PORT: '70000',
  }), /PORT must be an integer/);
});

test('validates registration and login inputs', () => {
  assert.deepEqual(validateRegistration({
    name: ' Example ',
    email: 'EXAMPLE@example.com',
    password: 'StrongPassword123',
    lodgeNumber: '101',
  }), []);
  assert.ok(validateRegistration({ email: 'not-an-email', password: 'weak' }).length > 0);
  assert.equal(validateLogin({ email: 'user@example.com', password: 'x' }), true);
  assert.equal(validateLogin({ email: 'invalid', password: 'x' }), false);
  assert.ok(validateRegistration(null).length);
  assert.equal(validateLogin(null), false);
  assert.ok(validateRegistration({
    name: 'Example',
    email: 'example@example.com',
    password: `Aa1${'x'.repeat(70)}`,
    lodgeNumber: '101',
  }).length);
});

test('creates short-lived access and distinct seven-day refresh tokens', () => {
  const user = { id: 'user-id' };
  const access = jwt.verify(createAccessToken(user, config.jwtSecret), config.jwtSecret);
  const refreshOne = createRefreshToken(user, config.jwtRefreshSecret);
  const refreshTwo = createRefreshToken(user, config.jwtRefreshSecret);
  const refreshClaims = jwt.verify(refreshOne, config.jwtRefreshSecret);

  assert.equal(access.type, 'access');
  assert.equal(access.exp - access.iat, 15 * 60);
  assert.equal(refreshClaims.type, 'refresh');
  assert.equal(refreshClaims.exp - refreshClaims.iat, 7 * 24 * 60 * 60);
  assert.notEqual(refreshOne, refreshTwo);
});

test('model schemas enforce the expected validation and protect credentials', async () => {
  const user = new User({ name: 'A', email: 'bad', password: 'hash', lodgeNumber: '1' });
  await assert.rejects(user.validate(), (error) => {
    assert.ok(error.errors.email);
    return true;
  });
  assert.equal(user.role, 'user');
  assert.equal(user.toJSON().password, undefined);
  assert.equal(user.toJSON().refreshTokenHash, undefined);

  await assert.rejects(new Product({ name: 'X', description: 'X', price: -1, stock: 1 }).validate(), (error) => {
    assert.ok(error.errors.price);
    return true;
  });
  await assert.rejects(new Product({ name: 'X', description: 'X', price: 1, stock: 1.5 }).validate(), (error) => {
    assert.ok(error.errors.stock);
    return true;
  });
  await assert.rejects(new Order({ quantity: 0, totalAmount: -1 }).validate(), (error) => {
    assert.ok(error.errors.quantity);
    return true;
  });
});

test('exposes health and JSON 404 responses', async () => {
  const app = createApp(config);
  const health = await request(app).get('/api/health');
  assert.equal(health.status, 200);
  assert.deepEqual(health.body, {
    status: 'ok',
    message: 'Backend server is running',
  });

  const missing = await request(app).get('/not-found');
  assert.equal(missing.status, 404);
  assert.equal(missing.body.error, 'Route not found.');

  const malformedJson = await request(app)
    .post('/api/auth/login')
    .set('Content-Type', 'application/json')
    .send('{');
  assert.equal(malformedJson.status, 400);
});

test('rejects invalid authentication inputs without database access', async () => {
  const app = createApp(config);
  const registration = await request(app).post('/api/auth/register').send({ email: 'bad' });
  assert.equal(registration.status, 400);
  const login = await request(app).post('/api/auth/login').send({ email: 'bad', password: 'x' });
  assert.equal(login.status, 400);
  const refresh = await request(app).post('/api/auth/refresh');
  assert.equal(refresh.status, 401);
});
