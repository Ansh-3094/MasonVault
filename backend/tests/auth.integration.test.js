import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { test } from 'node:test';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { loadConfig } from '../src/config.js';
import User from '../src/models/User.js';

test('registers, authenticates, rotates and revokes refresh tokens', async () => {
  const config = loadConfig();
  const email = `masonvault-smoke-${randomUUID()}@example.invalid`;
  const password = 'MasonVaultSmoke123!';
  const lodgeNumber = `SMOKE-${randomUUID().slice(0, 8)}`;
  const app = createApp(config);

  await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 10000 });

  try {
    const client = request.agent(app);
    const health = await client.get('/api/health');
    assert.equal(health.status, 200);
    assert.equal(health.body.status, 'ok');

    const registration = await client.post('/api/auth/register').send({
      name: 'MasonVault Integration Test',
      email,
      password,
      lodgeNumber,
    });

    assert.equal(registration.status, 201);
    assert.equal(registration.body.user.email, email);
    assert.equal(registration.body.user.password, undefined);
    assert.equal(registration.body.user.refreshTokenHash, undefined);

    const duplicate = await client.post('/api/auth/register').send({
      name: 'MasonVault Integration Test',
      email,
      password,
      lodgeNumber,
    });
    assert.equal(duplicate.status, 409);

    const badLogin = await client.post('/api/auth/login').send({ email, password: 'incorrect' });
    assert.equal(badLogin.status, 401);
    assert.equal(badLogin.body.error, 'Invalid email or password.');

    const login = await client.post('/api/auth/login').send({ email, password });
    assert.equal(login.status, 200);
    assert.equal(typeof login.body.accessToken, 'string');
    assert.equal(login.body.user.email, email);
    assert.equal(login.body.user.password, undefined);
    assert.match(login.headers['set-cookie'].join(';'), /HttpOnly/i);

    const originalRefreshCookie = login.headers['set-cookie']
      .find((cookie) => cookie.startsWith('refreshToken='))
      .split(';')[0];

    const refresh = await client.post('/api/auth/refresh');
    assert.equal(refresh.status, 200);
    assert.equal(typeof refresh.body.accessToken, 'string');
    const rotatedRefreshCookie = refresh.headers['set-cookie']
      .find((cookie) => cookie.startsWith('refreshToken='))
      .split(';')[0];
    assert.notEqual(rotatedRefreshCookie, originalRefreshCookie);

    const reused = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', originalRefreshCookie);
    assert.equal(reused.status, 401);

    const logout = await client.post('/api/auth/logout');
    assert.equal(logout.status, 200);
    assert.equal(logout.body.message, 'Logged out successfully.');

    const afterLogout = await client.post('/api/auth/refresh');
    assert.equal(afterLogout.status, 401);

    const savedUser = await User.findOne({ email }).select('+password +refreshTokenHash');
    assert.ok(savedUser);
    assert.notEqual(savedUser.password, password);
    assert.equal(await bcrypt.compare(password, savedUser.password), true);
    assert.equal(savedUser.refreshTokenHash, undefined);
  } finally {
    await User.deleteOne({ email });
    await mongoose.disconnect();
  }
});
