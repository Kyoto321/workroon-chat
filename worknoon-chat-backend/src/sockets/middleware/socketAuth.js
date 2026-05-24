import { User } from '../../models/User.js';
import { verifyAccessToken } from '../../utils/token.js';
import { logger } from '../../utils/logger.js';

export async function socketAuth(socket, next) {
  try {
    const token =
      socket.handshake.auth?.token ||
      socket.handshake.query?.token ||
      extractBearer(socket.handshake.headers?.authorization);

    if (!token) {
      return next(new Error('Authentication token required'));
    }

    const payload = verifyAccessToken(token);
    const user = await User.findById(payload.sub);

    if (!user || !user.isActive) {
      return next(new Error('User not found or inactive'));
    }

    socket.data.user = user;
    next();
  } catch (err) {
    logger.warn({ err: err.message }, 'Socket authentication failed');
    next(new Error('Invalid or expired token'));
  }
}

function extractBearer(header) {
  if (!header || typeof header !== 'string') return null;
  return header.startsWith('Bearer ') ? header.slice(7) : null;
}
