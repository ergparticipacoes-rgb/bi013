import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI!;

if (!MONGODB_URI) throw new Error("❌ MONGODB_URI não configurada");

/** Banco único da plataforma (users, properties, …) */
export const DB_NAME = "bi013";

type MongooseCache = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

const globalForMongoose = globalThis as unknown as { __mongooseBi013?: MongooseCache };

function getCache(): MongooseCache {
  if (!globalForMongoose.__mongooseBi013) {
    globalForMongoose.__mongooseBi013 = { conn: null, promise: null };
  }
  return globalForMongoose.__mongooseBi013;
}

/**
 * Garante uma única conexão Mongoose por runtime (Next.js / hot reload).
 * Com `bufferCommands: false`, só podemos enfileirar comandos após `readyState === 1`.
 */
export async function connectMongo(): Promise<typeof mongoose> {
  const cached = getCache();

  if (mongoose.connection.readyState === 1) {
    cached.conn = mongoose;
    return mongoose;
  }

  if (mongoose.connection.readyState === 2) {
    await mongoose.connection.asPromise();
    cached.conn = mongoose;
    return mongoose;
  }

  if (cached.conn && mongoose.connection.readyState === 0) {
    cached.conn = null;
    cached.promise = null;
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(MONGODB_URI, {
        bufferCommands: false,
        dbName: DB_NAME,
        maxPoolSize: 10,
      })
      .then((m) => m);
  }

  try {
    await cached.promise;
  } catch (e) {
    cached.promise = null;
    cached.conn = null;
    throw e;
  }

  /* Após connect(), garantir estado connected (evita race com bufferCommands: false). */
  if (Number(mongoose.connection.readyState) !== 1) {
    await mongoose.connection.asPromise();
  }

  cached.conn = mongoose;
  return mongoose;
}

export const connectDB = connectMongo;
