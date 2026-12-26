// CSE8603 | MADINA RAZAQI | 2877911 | niche-14
// SQL for the users table. Values always go through $1, $2 (no SQL injection).
import { pool } from "../db.js";

// password_hash is NOT in this list, so it never reaches an API response
const PUBLIC = 'id, full_name AS "fullName", email, role';

export async function createUser({ fullName, email, passwordHash, role }) {
  const { rows } = await pool.query(
    `INSERT INTO users (full_name, email, password_hash, role)
     VALUES ($1, $2, $3, $4) RETURNING ${PUBLIC}`,
    [fullName, email, passwordHash, role]
  );
  return rows[0];
}

export async function findUserById(id) {
  const { rows } = await pool.query(`SELECT ${PUBLIC} FROM users WHERE id = $1`, [id]);
  return rows[0];
}

// Only for login: this one includes the hash so we can compare it
export async function findUserForLogin(email) {
  const { rows } = await pool.query(
    `SELECT ${PUBLIC}, password_hash AS "passwordHash" FROM users WHERE email = $1`,
    [email]
  );
  return rows[0];
}
