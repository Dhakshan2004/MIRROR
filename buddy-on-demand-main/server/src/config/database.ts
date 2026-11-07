import mongoose from 'mongoose';
import { env } from './env.js';
import { logger } from '../utils/logger.js';

const DATABASE_STATE_MAP: Record<number, string> = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

export const getDatabaseStatus = (): string => {
  const state = mongoose.connection.readyState;
  return DATABASE_STATE_MAP[state] ?? 'unknown';
};

export async function connectDatabase(): Promise<void> {
  if (mongoose.connection.readyState === 1) {
    logger.info('MongoDB already connected');
    return;
  }

  try {
    await mongoose.connect(env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    });

    logger.info('MongoDB connection established successfully');
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown MongoDB error';
    logger.error('MongoDB connection failed', { message });
    throw error;
  }
}

mongoose.connection.on('connected', () => {
  logger.info('MongoDB connected event fired');
});

mongoose.connection.on('error', (error) => {
  logger.error('MongoDB connection error event fired', { message: error.message });
});

mongoose.connection.on('disconnected', () => {
  logger.warn('MongoDB disconnected');
});

export async function closeDatabaseConnection(): Promise<void> {
  if (mongoose.connection.readyState === 0) {
    logger.info('MongoDB connection already closed');
    return;
  }

  await mongoose.disconnect();
  logger.info('MongoDB connection closed gracefully');
}
