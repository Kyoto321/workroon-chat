import http from 'http';
import app from './app.js';
import { env } from './config/env.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';
import { initSocketIO, closeSocketIO } from './sockets/index.js';
import { logger } from './utils/logger.js';

const server = http.createServer(app);

async function bootstrap() {
  try {
    await connectDatabase();
    initSocketIO(server);

    server.listen(env.PORT, () => {
      logger.info(`Server listening on port ${env.PORT} [${env.NODE_ENV}]`);
      logger.info(`Health: http://localhost:${env.PORT}/api/health`);
      logger.info(`Socket.IO: ws://localhost:${env.PORT}`);
    });
  } catch (err) {
    logger.fatal({ err }, 'Failed to start server');
    process.exit(1);
  }
}

async function shutdown(signal) {
  logger.info({ signal }, 'Shutting down gracefully');
  await closeSocketIO();
  server.close(async () => {
    await disconnectDatabase();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10000).unref();
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

bootstrap();
