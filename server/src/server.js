import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { startDevDb, stopDevDb, useMemoryDb } from './config/devDb.js';

const start = async () => {
  try {
    // Must run before app.js/config are imported: dotenv snapshots process.env.
    await startDevDb();

    const { default: app } = await import('./app.js');
    const { connectDB, disconnectDB } = await import('./config/db.js');
    const { config } = await import('./config/env.js');

    await connectDB();

    if (useMemoryDb()) {
      const currentDir = path.dirname(fileURLToPath(import.meta.url));
      const seed = spawnSync(process.execPath, [path.join(currentDir, 'scripts/seed.js')], {
        env: { ...process.env, USE_IN_MEMORY_DB: 'false', MONGODB_URI: config.mongoUri },
        encoding: 'utf8',
      });
      if (seed.status !== 0) console.error('[aurelia] Demo seed failed:', seed.stderr || seed.stdout);
      else process.stdout.write(seed.stdout || '');
    }

    const server = app.listen(config.port, () => {
      console.log(`[aurelia] API ready at http://localhost:${config.port}/api/v1`);
    });
    const shutdown = async () => {
      server.close(async () => {
        await disconnectDB();
        await stopDevDb();
        process.exit(0);
      });
    };
    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } catch (error) {
    await stopDevDb();
    const safeMessage = String(error?.stack || error?.message || error)
      .replace(/mongodb(?:\+srv)?:\/\/[^\s"'`<>]+/gi, '[redacted MongoDB URI]');
    console.error('[aurelia] Failed to start:', safeMessage);
    process.exit(1);
  }
};

start();
