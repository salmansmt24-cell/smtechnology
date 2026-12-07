import { Pool } from "pg";
const globalForPg = globalThis as unknown as { renesaPool?: Pool };
export const db = globalForPg.renesaPool ?? new Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false }, max: 5, idleTimeoutMillis: 10000, connectionTimeoutMillis: 10000 });
if (process.env.NODE_ENV !== "production") globalForPg.renesaPool = db;
