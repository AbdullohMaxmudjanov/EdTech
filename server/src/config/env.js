import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Resolve env files relative to this module, not the process working directory.
const currentDir = path.dirname(fileURLToPath(import.meta.url));
const serverDir = path.resolve(currentDir, '../..');
const workspaceRoot = path.resolve(serverDir, '..');

// Snapshot values that were already provided by the process/CI/deployment.
// These must win over either .env file.
const processEnvSnapshot = { ...process.env };

// Load workspace defaults first, then server/.env so server-specific values win.
dotenv.config({ path: path.join(workspaceRoot, '.env'), override: true });
dotenv.config({ path: path.join(serverDir, '.env'), override: true });

// Restore real environment variables after loading the files.
for (const [key, value] of Object.entries(processEnvSnapshot)) {
  if (value !== undefined) process.env[key] = value;
}

export const config = {
  port: Number(process.env.PORT || 5000),
  mongoUri: process.env.MONGODB_URI || '',
  jwtSecret: process.env.JWT_SECRET || 'dev-only-insecure-secret-change-me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  nodeEnv: process.env.NODE_ENV || 'development',
};

/** Remove connection strings and credential-like values from diagnostic text. */
export const redactSecrets = (value) =>
  String(value ?? '')
    .replace(/mongodb(?:\+srv)?:\/\/[^\s"'`<>]+/gi, '[redacted MongoDB URI]')
    .replace(/\b(password|pwd|token|secret)\s*[=:]\s*[^\s,;}]+/gi, '$1=[redacted]');

if (config.nodeEnv === 'production' && config.jwtSecret.includes('dev-only')) {
  console.warn('[aurelia] WARNING: JWT_SECRET is still the development fallback value.');
}
