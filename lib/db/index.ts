import "server-only";

import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import { getServerEnv } from "@/lib/env";

import * as schema from "./schema";

type Database = NodePgDatabase<typeof schema>;

const globalForDatabase = globalThis as unknown as {
  semacPool?: Pool;
  semacDb?: Database;
};

export function getPool(): Pool {
  if (!globalForDatabase.semacPool) {
    globalForDatabase.semacPool = new Pool({
      connectionString: getServerEnv().DATABASE_URL,
      max: 3,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 10_000,
      ssl:
        process.env.NODE_ENV === "production"
          ? { rejectUnauthorized: false }
          : undefined,
    });
  }

  return globalForDatabase.semacPool;
}

export function getDb(): Database {
  globalForDatabase.semacDb ??= drizzle(getPool(), { schema });
  return globalForDatabase.semacDb;
}
