// CSE8603 | MADINA RAZAQI | 2877911 | niche-14
// Runs db/schema.sql and then db/seed.sql. WARNING: it recreates all tables.
import { readFileSync } from "node:fs";
import { pool } from "../src/db.js";

const read = (name) => readFileSync(new URL(`../db/${name}`, import.meta.url), "utf8");

try {
  await pool.query(read("schema.sql"));
  await pool.query(read("seed.sql"));
  console.log("Database is ready: tables created and sample data added.");
} catch (err) {
  console.error("Database setup failed:", err.message || err.code);
  process.exitCode = 1;
} finally {
  await pool.end();
}
