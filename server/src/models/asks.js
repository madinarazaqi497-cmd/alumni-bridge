// CSE8603 | MADINA RAZAQI | 2877911 | niche-14
// SQL for the asks table (mentorship requests)
import { pool } from "../db.js";

const SELECT = `
  SELECT k.id, k.alumnus_id AS "alumnusId", k.student_id AS "studentId", k.goal, k.format, k.message,
         k.stage, k.reply, k.created_at AS "createdAt",
         s.full_name AS "studentName", s.email AS "studentEmail",
         a.user_id AS "mentorUserId", m.full_name AS "alumnusName"
  FROM asks k
  JOIN users  s ON s.id = k.student_id
  JOIN alumni a ON a.id = k.alumnus_id
  JOIN users  m ON m.id = a.user_id`;

// Only requests this user sent (student) or received (mentor)
export async function listAsksFor(userId, stage) {
  const { rows } = await pool.query(
    `${SELECT}
     WHERE (k.student_id = $1 OR a.user_id = $1) AND ($2::text IS NULL OR k.stage = $2)
     ORDER BY k.created_at DESC, k.id DESC`,
    [userId, stage || null]
  );
  return rows;
}

export async function findAsk(id) {
  const { rows } = await pool.query(`${SELECT} WHERE k.id = $1`, [id]);
  return rows[0];
}

export async function createAsk(studentId, { alumnusId, goal, format, message }) {
  const { rows } = await pool.query(
    `INSERT INTO asks (alumnus_id, student_id, goal, format, message)
     VALUES ($1, $2, $3, $4, $5) RETURNING id`,
    [alumnusId, studentId, goal, format, message.trim()]
  );
  return findAsk(rows[0].id);
}

// Returns undefined if the ask is no longer pending
export async function updatePendingAsk(id, { goal, format, message }) {
  const { rowCount } = await pool.query(
    "UPDATE asks SET goal = $2, format = $3, message = $4 WHERE id = $1 AND stage = 'pending'",
    [id, goal, format, message.trim()]
  );
  return rowCount ? findAsk(id) : undefined;
}

export async function deletePendingAsk(id) {
  const { rowCount } = await pool.query("DELETE FROM asks WHERE id = $1 AND stage = 'pending'", [id]);
  return rowCount === 1;
}

// Changes the stage AND the mentor's open slots together, in one transaction:
// either both are saved or neither is.
// Returns "ok", "changed" (someone else moved the ask first) or "full" (no open slots).
export async function moveAsk(ask, nextStage, reply) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const moved = await client.query(
      "UPDATE asks SET stage = $2, reply = CASE WHEN $3 = '' THEN reply ELSE $3 END WHERE id = $1 AND stage = $4",
      [ask.id, nextStage, reply, ask.stage]
    );
    if (moved.rowCount === 0) {
      await client.query("ROLLBACK");
      return "changed";
    }

    if (nextStage === "accepted") {
      const slot = await client.query(
        "UPDATE alumni SET open_slots = open_slots - 1 WHERE id = $1 AND open_slots > 0",
        [ask.alumnusId]
      );
      if (slot.rowCount === 0) {
        await client.query("ROLLBACK");
        return "full";
      }
    } else if (ask.stage === "accepted") {
      // a finished or cancelled mentorship gives the slot back
      await client.query("UPDATE alumni SET open_slots = open_slots + 1 WHERE id = $1", [ask.alumnusId]);
    }

    await client.query("COMMIT");
    return "ok";
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}
