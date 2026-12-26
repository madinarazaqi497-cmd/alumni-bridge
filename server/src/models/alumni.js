// CSE8603 | MADINA RAZAQI | 2877911 | niche-14
// SQL for the alumni table (mentor profiles), joined with users for the name
import { pool } from "../db.js";

const SELECT = `
  SELECT a.id, a.user_id AS "userId", u.full_name AS "fullName", a.grad_year AS "gradYear",
         a.company, a.position, a.fields, a.about, a.open_slots AS "openSlots"
  FROM alumni a JOIN users u ON u.id = a.user_id`;

export async function listAlumni({ search, field, available }) {
  const where = [];
  const values = [];
  if (search) {
    values.push(`%${search}%`);
    where.push(`concat_ws(' ', u.full_name, a.company, a.position, a.about) ILIKE $${values.length}`);
  }
  if (field) {
    values.push(field);
    where.push(`$${values.length} = ANY(a.fields)`);
  }
  if (available) where.push("a.open_slots > 0");

  const filter = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const { rows } = await pool.query(`${SELECT} ${filter} ORDER BY u.full_name`, values);
  return rows;
}

export async function findAlumnus(id) {
  const { rows } = await pool.query(`${SELECT} WHERE a.id = $1`, [id]);
  return rows[0];
}

export async function findAlumnusByUser(userId) {
  const { rows } = await pool.query(`${SELECT} WHERE a.user_id = $1`, [userId]);
  return rows[0];
}

export async function createAlumnus(userId, p) {
  const { rows } = await pool.query(
    `INSERT INTO alumni (user_id, grad_year, company, position, fields, about, open_slots)
     VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
    [userId, p.gradYear, p.company.trim(), p.position.trim(), p.fields, (p.about ?? "").trim(), p.openSlots]
  );
  return findAlumnus(rows[0].id);
}

export async function updateAlumnus(id, p) {
  await pool.query(
    `UPDATE alumni SET grad_year = $2, company = $3, position = $4, fields = $5, about = $6, open_slots = $7
     WHERE id = $1`,
    [id, p.gradYear, p.company.trim(), p.position.trim(), p.fields, (p.about ?? "").trim(), p.openSlots]
  );
  return findAlumnus(id);
}

export async function deleteAlumnus(id) {
  await pool.query("DELETE FROM alumni WHERE id = $1", [id]);
}
