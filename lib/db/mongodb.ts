import { MongoClient, Db } from "mongodb";

const uri = process.env.MONGODB_URI || "";
const dbName = process.env.MONGODB_DB || "gravity_studio_localDB";

export const CMS_COLLECTIONS = [
  "pages",
  "projects",
  "services",
  "industries",
  "clients",
  "blogs",
  "seo",
  "geo",
  "tracking",
  "profiles",
  "inquiries",
  "inquiry_templates",
  "update_logs",
  "communication_settings",
  "admin_roles",
  "admin_users",
  "password_reset_otps",
] as const;

interface MongoGlobalCache {
  conn: { client: MongoClient; db: Db } | null;
  promise: Promise<{ client: MongoClient; db: Db }> | null;
}

declare global {
  // eslint-disable-next-line no-var
  var _mongoCache: MongoGlobalCache | undefined;
}

let cached = global._mongoCache;

if (!cached) {
  cached = global._mongoCache = { conn: null, promise: null };
}

/**
 * Get cached MongoDB connection instance for Next.js App Router / Server Actions
 */
export async function connectToDatabase(): Promise<{ client: MongoClient | null; db: Db | null; isConnected: boolean; error?: string }> {
  if (!uri) {
    return {
      client: null,
      db: null,
      isConnected: false,
      error: "MONGODB_URI is not set. Please configure MONGODB_URI in your environment or .env.local file.",
    };
  }

  if (cached?.conn) {
    return {
      client: cached.conn.client,
      db: cached.conn.db,
      isConnected: true,
    };
  }

  if (!cached?.promise) {
    const opts = {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    };

    cached!.promise = MongoClient.connect(uri, opts).then((client) => {
      const db = client.db(dbName);
      return { client, db };
    });
  }

  try {
    cached!.conn = await cached!.promise;
    return {
      client: cached!.conn.client,
      db: cached!.conn.db,
      isConnected: true,
    };
  } catch (err: any) {
    cached!.promise = null;
    return {
      client: null,
      db: null,
      isConnected: false,
      error: err?.message || "Failed to establish MongoDB connection.",
    };
  }
}

/**
 * Test live MongoDB connection
 */
export async function testMongoConnection(): Promise<{
  success: boolean;
  message: string;
  pingMs?: number;
  database?: string;
  collections?: { name: string; count: number }[];
}> {
  const startTime = Date.now();
  const conn = await connectToDatabase();

  if (!conn.isConnected || !conn.db) {
    return {
      success: false,
      database: dbName,
      message: conn.error || "Could not connect to MongoDB server.",
    };
  }

  try {
    await conn.db.command({ ping: 1 });
    const pingMs = Date.now() - startTime;
    const cols = await conn.db.listCollections().toArray();
    const collections = await Promise.all(
      cols.map(async (c) => ({
        name: c.name,
        count: await conn.db!.collection(c.name).countDocuments(),
      }))
    );

    return {
      success: true,
      message: `Connected successfully to MongoDB database "${dbName}" in ${pingMs}ms.`,
      pingMs,
      database: dbName,
      collections,
    };
  } catch (err: any) {
    return {
      success: false,
      database: dbName,
      message: `Ping failed: ${err.message}`,
    };
  }
}

/**
 * Initialize all 10 separate empty collections in the new MongoDB database (0 documents inserted)
 */
export async function initEmptyCollections(): Promise<{
  success: boolean;
  database: string;
  created: string[];
  existing: string[];
  error?: string;
}> {
  const conn = await connectToDatabase();
  if (!conn.isConnected || !conn.db) {
    return {
      success: false,
      database: dbName,
      created: [],
      existing: [],
      error: conn.error || "Could not connect to MongoDB.",
    };
  }

  try {
    const existingList = (await conn.db.listCollections().toArray()).map((c) => c.name);
    const created: string[] = [];

    for (const colName of CMS_COLLECTIONS) {
      if (!existingList.includes(colName)) {
        await conn.db.createCollection(colName);
        created.push(colName);
      }
    }

    return {
      success: true,
      database: dbName,
      created,
      existing: existingList,
    };
  } catch (err: any) {
    return {
      success: false,
      database: dbName,
      created: [],
      existing: [],
      error: err?.message || "Failed to initialize collections.",
    };
  }
}

