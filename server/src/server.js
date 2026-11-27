import app from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import { config, redactSecrets } from './config/env.js';

const start = async () => {
  try {
    await connectDB();
    const server = app.listen(config.port, () => {
      console.log(`[aurelia] API ready at http://localhost:${config.port}/api/v1`);
    });
    const shutdown = async () => {
      server.close(async () => {
        await disconnectDB();
        process.exit(0);
      });
    };
    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } catch (error) {
    console.error('[aurelia] Failed to start:', redactSecrets(error?.stack || error?.message || error));
    process.exit(1);
  }
};

start();
