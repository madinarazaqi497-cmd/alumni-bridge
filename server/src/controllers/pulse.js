// CSE8603 | MADINA RAZAQI | 2877911 | niche-14
// Summary numbers for the home page
import { pool } from "../db.js";

export async function pulse(_req, res) {
  const { rows } = await pool.query(`
    SELECT (SELECT COUNT(*)::int FROM alumni)                     AS "mentors",
           (SELECT COALESCE(SUM(open_slots), 0)::int FROM alumni) AS "openSlots",
           COUNT(*)::int                                          AS "totalAsks",
           COUNT(*) FILTER (WHERE stage = 'pending')::int         AS "pending",
           COUNT(*) FILTER (WHERE stage = 'accepted')::int        AS "accepted",
           COUNT(*) FILTER (WHERE stage = 'completed')::int       AS "completed"
    FROM asks`);
  res.json(rows[0]);
}
