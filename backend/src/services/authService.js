import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { createAccessToken, createRefreshToken, hashToken } from '../utils/tokens.js';
import { normalizeEmail } from '../validators/authValidators.js';

const SALT_ROUNDS = 12;

function safeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    lodgeNumber: user.lodgeNumber,
    role: user.role,
  };
}

function makeTokenPair(user, config) {
  const accessToken = createAccessToken(user, config.jwtSecret);
  const refreshToken = createRefreshToken(user, config.jwtRefreshSecret);
  return { accessToken, refreshToken };
}

export async function registerUser(input) {
  const email = normalizeEmail(input.email);
  const existing = await User.exists({ email });
  if (existing) throw new AppError(409, 'An account with this email already exists.');

  const password = await bcrypt.hash(input.password, SALT_ROUNDS);
  try {
    const user = await User.create({
      name: input.name.trim(),
      email,
      password,
      lodgeNumber: input.lodgeNumber.trim(),
    });
    return safeUser(user);
  } catch (error) {
    if (error?.code === 11000) throw new AppError(409, 'An account with this email already exists.');
    throw error;
  }
}

export async function authenticateUser(input, config) {
  const user = await User.findOne({ email: normalizeEmail(input.email) }).select('+password');
  if (!user || !(await bcrypt.compare(input.password, user.password))) {
    throw new AppError(401, 'Invalid email or password.');
  }

  const tokens = makeTokenPair(user, config);
  user.refreshTokenHash = hashToken(tokens.refreshToken);
  await user.save();
  return { user: safeUser(user), ...tokens };
}

export async function rotateRefreshToken(token, config) {
  let claims;
  try {
    claims = jwt.verify(token, config.jwtRefreshSecret);
  } catch {
    throw new AppError(401, 'Invalid or expired refresh token.');
  }
  if (claims.type !== 'refresh' || typeof claims.sub !== 'string') {
    throw new AppError(401, 'Invalid or expired refresh token.');
  }

  const oldHash = hashToken(token);
  const user = await User.findById(claims.sub);
  if (!user) throw new AppError(401, 'Invalid or expired refresh token.');
  const tokens = makeTokenPair(user, config);
  const updated = await User.findOneAndUpdate(
    { _id: user._id, refreshTokenHash: oldHash },
    { $set: { refreshTokenHash: hashToken(tokens.refreshToken) } },
    { returnDocument: 'after' },
  );
  if (!updated) throw new AppError(401, 'Invalid or expired refresh token.');
  return { user: safeUser(updated), ...tokens };
}

export async function revokeRefreshToken(token) {
  if (!token) return;
  let claims;
  try {
    claims = jwt.decode(token);
  } catch {
    return;
  }
  if (!claims || typeof claims.sub !== 'string') return;
  await User.updateOne(
    { _id: claims.sub, refreshTokenHash: hashToken(token) },
    { $unset: { refreshTokenHash: 1 } },
  );
}
