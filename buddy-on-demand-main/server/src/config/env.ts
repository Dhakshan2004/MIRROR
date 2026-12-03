import path from 'node:path';
import dotenv from 'dotenv';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

type AppEnv = {
  PORT: number;
  NODE_ENV: 'development' | 'production' | 'test';
  MONGODB_URI: string;
  FRONTEND_URL: string;
  ADMIN_ACCESS_CODE: string;
};

const envValues = process.env as Record<string, string | undefined>;

const isProduction = envValues['NODE_ENV'] === 'production';
const requiredEnvKeys = isProduction
  ? (['MONGODB_URI', 'FRONTEND_URL', 'ADMIN_ACCESS_CODE'] as const)
  : (['MONGODB_URI', 'FRONTEND_URL'] as const);

const missingKeys = requiredEnvKeys.filter((key) => !envValues[key]);

if (missingKeys.length > 0 && isProduction) {
  throw new Error(`[server/env] Missing required production environment variables: ${missingKeys.join(', ')}`);
}

if (missingKeys.length > 0) {
  console.warn(
    `[server/env] Missing recommended environment variables: ${missingKeys.join(', ')}. Default values will be used.`,
  );
}

export const env: AppEnv = {
  PORT: Number(envValues['PORT'] ?? 5000),
  NODE_ENV: (envValues['NODE_ENV'] as AppEnv['NODE_ENV']) ?? 'development',
  MONGODB_URI: envValues['MONGODB_URI'] ?? 'mongodb://127.0.0.1:27017/mirror_2k27',
  FRONTEND_URL: envValues['FRONTEND_URL'] ?? 'http://localhost:5173',
  ADMIN_ACCESS_CODE: envValues['ADMIN_ACCESS_CODE'] ?? '',
};
