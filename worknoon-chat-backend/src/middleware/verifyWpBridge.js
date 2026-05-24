import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

export function verifyWpBridge(req, _res, next) {
  if (!env.WP_BRIDGE_SECRET) {
    return next(ApiError.internal('WordPress bridge is not configured'));
  }

  const secret = req.headers['x-wp-bridge-secret'];
  if (!secret || secret !== env.WP_BRIDGE_SECRET) {
    return next(ApiError.unauthorized('Invalid WordPress bridge secret'));
  }

  next();
}
