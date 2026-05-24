import { Server } from 'socket.io';
import { corsOrigins } from '../config/env.js';
import { logger } from '../utils/logger.js';
import { setIO } from './emitter.js';
import { socketAuth } from './middleware/socketAuth.js';
import { registerSocketHandlers } from './handlers.js';

let io = null;

export function initSocketIO(httpServer) {
  io = new Server(httpServer, {
    cors: {
      origin: corsOrigins,
      credentials: true,
    },
    pingTimeout: 60000,
    pingInterval: 25000,
  });

  io.use(socketAuth);
  registerSocketHandlers(io);
  setIO(io);

  logger.info('Socket.IO initialized');
  return io;
}

export function closeSocketIO() {
  return new Promise((resolve) => {
    if (!io) return resolve();
    io.close(() => {
      io = null;
      setIO(null);
      logger.info('Socket.IO closed');
      resolve();
    });
  });
}

export { getIO } from './emitter.js';
