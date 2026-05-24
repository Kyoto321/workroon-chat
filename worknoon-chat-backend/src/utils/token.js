import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { ApiError } from './ApiError.js';

export function signAccessToken(userId) {
  if (!env.JWT_SECRET) {
    throw ApiError.internal('JWT_SECRET is not configured');
  }
  return jwt.sign({ sub: userId }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN,
  });
}

export function verifyAccessToken(token) {
  if (!env.JWT_SECRET) {
    throw ApiError.internal('JWT_SECRET is not configured');
  }
  return jwt.verify(token, env.JWT_SECRET);
}
