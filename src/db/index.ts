import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const connectionString =
  process.env.DATABASE_URL ?? "postgresql://ariardianto@localhost:5432/dakauri_web";

const globalForDb = globalThis as unknown as {
  __dakauriPgClient?: ReturnType<typeof postgres>;
};

const client =
  globalForDb.__dakauriPgClient ??
  postgres(connectionString, {
    prepare: false,
    max: process.env.NODE_ENV === "production" ? 10 : 5,
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.__dakauriPgClient = client;
}

export const db = drizzle(client, { schema });
export type Database = typeof db;
export { client as pgClient };
