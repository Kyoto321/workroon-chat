import { User } from '../models/User.js';
import { emitPresenceUpdate } from './emitter.js';
import { logger } from '../utils/logger.js';

/** @type {Map<string, Set<string>>} userId → socketIds */
const onlineSockets = new Map();

export function registerSocket(userId, socketId) {
  const key = userId.toString();
  if (!onlineSockets.has(key)) {
    onlineSockets.set(key, new Set());
  }
  onlineSockets.get(key).add(socketId);
}

export function unregisterSocket(userId, socketId) {
  const key = userId.toString();
  const sockets = onlineSockets.get(key);
  if (!sockets) return false;

  sockets.delete(socketId);
  if (sockets.size === 0) {
    onlineSockets.delete(key);
    return true;
  }
  return false;
}

export function isUserOnline(userId) {
  return onlineSockets.has(userId.toString());
}

export async function setUserOnline(user) {
  user.isOnline = true;
  user.lastSeen = new Date();
  await user.save();
  emitPresenceUpdate(user, true);
}

export async function setUserOffline(user) {
  user.isOnline = false;
  user.lastSeen = new Date();
  await user.save();
  emitPresenceUpdate(user, false);
}

export async function handleConnect(user, socketId) {
  const wasOffline = !isUserOnline(user._id);
  registerSocket(user._id, socketId);

  if (wasOffline) {
    await setUserOnline(user);
    logger.debug({ userId: user._id }, 'User came online');
  }
}

export async function handleDisconnect(user, socketId) {
  const isLastSocket = unregisterSocket(user._id, socketId);

  if (isLastSocket) {
    await setUserOffline(user);
    logger.debug({ userId: user._id }, 'User went offline');
  }
}

export async function refreshHeartbeat(user) {
  user.lastSeen = new Date();
  await user.save({ validateBeforeSave: false });
}
