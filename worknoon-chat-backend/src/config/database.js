import dns from 'dns';
import net from 'net';
import mongoose from 'mongoose';
import { env } from './env.js';
import { logger } from '../utils/logger.js';

function isLocalMongoAvailable() {
  return new Promise((resolve) => {
    const socket = net.createConnection(27017, '127.0.0.1');
    socket.setTimeout(1500);

    socket.on('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.on('error', () => {
      resolve(false);
    });
    socket.on('timeout', () => {
      socket.destroy();
      resolve(false);
    });
  });
}

async function tryLocalFallback() {
  if (!env.MONGODB_FALLBACK_LOCAL) return false;
  const isAvailable = await isLocalMongoAvailable();
  if (!isAvailable) {
    logger.warn('Local MongoDB is not listening on 127.0.0.1:27017');
    return false;
  }

  logger.info(
    { uri: env.MONGODB_LOCAL_URI },
    'Falling back to local MongoDB because Atlas connection failed'
  );
  await mongoose.connect(env.MONGODB_LOCAL_URI);
  return true;
}

export async function connectDatabase() {
  mongoose.set('strictQuery', true);

  if (env.MONGODB_URI.startsWith('mongodb+srv://')) {
    const dnsServers = env.MONGODB_DNS_SERVERS
      ? env.MONGODB_DNS_SERVERS.split(',').map((server) => server.trim()).filter(Boolean)
      : ['8.8.8.8', '1.1.1.1'];

    dns.setServers(dnsServers);
    logger.info({ dnsServers }, 'Configured DNS servers for MongoDB SRV lookup');
  }

  mongoose.connection.on('disconnected', () => {
    logger.warn('MongoDB disconnected');
  });

  mongoose.connection.on('error', (err) => {
    logger.error({ err }, 'MongoDB connection error');
  });

  try {
    await mongoose.connect(env.MONGODB_URI);
    logger.info('MongoDB connected');
  } catch (err) {
    if (env.MONGODB_FALLBACK_LOCAL) {
      logger.warn({ err }, 'Primary MongoDB connection failed, attempting local fallback');
      const didFallback = await tryLocalFallback();
      if (didFallback) {
        logger.info('MongoDB connected using local fallback');
        return;
      }
    }

    if (err?.code === 'ECONNREFUSED' && err?.syscall === 'querySrv') {
      logger.error(
        { err },
        'MongoDB Atlas SRV DNS lookup failed. Verify cluster name, network/DNS, Atlas IP access list, or use local MongoDB with MONGODB_URI=mongodb://127.0.0.1:27017/worknoon_chat'
      );
    }
    if (err?.name === 'MongoNetworkError' || err?.name === 'MongooseServerSelectionError') {
      logger.error(
        { err },
        'MongoDB network error. If you are on a restricted network, use local MongoDB or open Atlas port access.'
      );
    }
    throw err;
  }
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
  logger.info('MongoDB disconnected');
}
