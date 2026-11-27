import dotenv from 'dotenv';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const serverDir = path.resolve(currentDir, '../..');

let memoryServer;

/** Opt-in local database for development. Never enabled by default or in production. */
export const useMemoryDb = () =>
  process.env.NODE_ENV !== 'production' && String(process.env.USE_IN_MEMORY_DB || '').trim().toLowerCase() === 'true';

/**
 * Start a local MongoDB whose files live in server/.mongo-data so demo data
 * survives restarts. Sets MONGODB_URI before the app/config modules are loaded.
 */
export async function startDevDb() {
  // env.js loads the .env files later, so read the flag here first.
  dotenv.config({ path: path.join(serverDir, '.env'), override: true });
  if (!useMemoryDb() || memoryServer) return;

  process.env.MONGOMS_START_TIMEOUT = process.env.MONGOMS_START_TIMEOUT || '120000';
  const { MongoMemoryServer } = await import('mongodb-memory-server');
  // Keep data outside OneDrive: syncing MongoDB data files makes mongod unresponsive.
  const dbPath = path.join(os.tmpdir(), 'aurelia-mongo-data');
  await fs.mkdir(dbPath, { recursive: true });

  memoryServer = await MongoMemoryServer.create({ instance: { dbPath } });
  process.env.MONGODB_URI = memoryServer.getUri('aurelia');
  console.log('[aurelia] Local development MongoDB started (data kept in the system temp folder)');
}

export async function stopDevDb() {
  if (!memoryServer) return;
  // Keep the dbPath directory: its contents are reused on the next start.
  await memoryServer.stop({ doCleanup: false });
  memoryServer = undefined;
}
