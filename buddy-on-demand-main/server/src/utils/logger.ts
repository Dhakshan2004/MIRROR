type LogLevel = 'info' | 'warn' | 'error';

const formatTimestamp = () => new Date().toISOString();

const log = (level: LogLevel, message: string, meta?: unknown) => {
  const payload = meta !== undefined ? ` ${JSON.stringify(meta)}` : '';
  const prefix = `[${formatTimestamp()}] [${level.toUpperCase()}]`;
  console.log(`${prefix} ${message}${payload}`);
};

export const logger = {
  info: (message: string, meta?: unknown) => log('info', message, meta),
  warn: (message: string, meta?: unknown) => log('warn', message, meta),
  error: (message: string, meta?: unknown) => log('error', message, meta),
};
