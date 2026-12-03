import http from 'node:http';
import { createApp } from './app.js';
import { connectDatabase, closeDatabaseConnection } from './config/database.js';
import { env } from './config/env.js';
import { logger } from './utils/logger.js';

const app = createApp();
const server = http.createServer(app);

const shutdown = async (signal: NodeJS.Signals | string) => {
  logger.warn(`Received ${signal}. Shutting down gracefully...`);

  server.close(async () => {
    await closeDatabaseConnection();
    process.exit(0);
  });
};

const startServer = async () => {
  try {
    await connectDatabase();
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown startup error';
    logger.error('MongoDB connection failed during startup. Server is shutting down.', { message });
    process.exit(1);
  }

  server.listen(env.PORT, () => {
    logger.info(`MIRROR 2K27 backend running on http://localhost:${env.PORT}`);
  });
};

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));

void startServer();
