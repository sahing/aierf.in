import mongoose from 'mongoose';

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose | null> | null;
  lastAttemptTime: number;
  lastError: string | null;
}

declare global {
  var mongooseCache: MongooseCache | undefined;
}

let cached = global.mongooseCache;

if (!cached) {
  cached = global.mongooseCache = { conn: null, promise: null, lastAttemptTime: 0, lastError: null };
}

export function getMongoLastError(): string | null {
  return cached?.lastError || null;
}

export async function connectToDatabase(forceRetry: boolean = false): Promise<typeof mongoose | null> {
  const uri = process.env.MONGODB_URI?.trim();

  // Validate that MONGODB_URI exists and starts with a valid MongoDB connection scheme
  if (!uri || (!uri.startsWith('mongodb://') && !uri.startsWith('mongodb+srv://'))) {
    cached!.lastError = 'MONGODB_URI is not configured with a valid mongodb:// or mongodb+srv:// scheme.';
    return null;
  }

  // Check if Mongoose is already connected
  if (mongoose.connection.readyState === 1) {
    cached!.conn = mongoose;
    cached!.lastError = null;
    return mongoose;
  }

  if (cached?.conn) {
    return cached.conn;
  }

  // If a previous connection attempt failed recently (within 30 seconds) and forceRetry is false, skip re-connecting
  const COOLDOWN_MS = 30000;
  const timeSinceLastAttempt = Date.now() - (cached?.lastAttemptTime || 0);
  if (!forceRetry && cached?.lastError && timeSinceLastAttempt < COOLDOWN_MS) {
    return null;
  }

  if (forceRetry) {
    cached!.promise = null;
    cached!.lastError = null;
  }

  if (!cached?.promise) {
    cached!.lastAttemptTime = Date.now();

    const opts = {
      bufferCommands: false,
      serverSelectionTimeoutMS: 5000,
    };

    cached!.promise = mongoose
      .connect(uri, opts)
      .then((m) => {
        console.log('MongoDB connected successfully with Mongoose.');
        cached!.conn = m;
        cached!.lastError = null;
        return m;
      })
      .catch((err) => {
        const errMsg = err?.message || String(err);
        cached!.lastError = errMsg;
        cached!.promise = null;
        cached!.conn = null;

        if (errMsg.includes('auth') || errMsg.includes('authentication')) {
          console.info('MongoDB database authentication notice: Running in Local Persistence mode.');
        } else {
          console.info('MongoDB connection note: Running in Local Persistence mode.');
        }
        return null;
      });
  }

  try {
    const conn = await cached!.promise;
    if (conn) {
      cached!.conn = conn;
      cached!.lastError = null;
    } else {
      cached!.promise = null;
      cached!.conn = null;
    }
    return cached!.conn;
  } catch (e: any) {
    cached!.lastError = e?.message || String(e);
    cached!.promise = null;
    cached!.conn = null;
    return null;
  }
}



