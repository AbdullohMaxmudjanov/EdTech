import mongoose from 'mongoose';
import { config, redactSecrets } from './env.js';

export async function connectDB(uri = config.mongoUri) {
  mongoose.set('strictQuery', true);

  if (!uri) {
    throw new Error('MONGODB_URI is not configured. Set it in server/.env or your deployment environment.');
  }

  try {
    await mongoose.connect(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 15000,
    });
    console.log(`[aurelia] Connected to MongoDB (${config.nodeEnv})`);
  } catch (error) {
    const safeMessage = redactSecrets(error?.message || error);
    console.error('[aurelia] MongoDB connection failed:', safeMessage);
    throw new Error(`MongoDB connection failed: ${safeMessage}`);
  }

  return mongoose.connection;
}

export async function disconnectDB() {
  await mongoose.disconnect();
}
