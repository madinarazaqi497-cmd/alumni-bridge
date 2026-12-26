// CSE8603 | MADINA RAZAQI | 2877911 | niche-14
// One shared PostgreSQL connection pool for the whole server
import "dotenv/config";
import pg from "pg";

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is missing. Copy .env.example to .env and fill it in.");
  process.exit(1);
}

export const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

// Hosted databases close idle connections; log it instead of crashing
pool.on("error", (err) => console.error("[db]", err.message));
