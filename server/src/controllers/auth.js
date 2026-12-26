// CSE8603 | MADINA RAZAQI | 2877911 | niche-14
// Register, login, current user
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { HttpError } from "../middleware/errors.js";
import { createUser, findUserById, findUserForLogin } from "../models/users.js";

// The token stores only id and role, never the password
const makeToken = (user) =>
  jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "2h" });

export async function register(req, res) {
  const email = req.body.email.trim().toLowerCase();
  if (await findUserForLogin(email)) throw new HttpError(409, "This email is already registered");

  const passwordHash = await bcrypt.hash(req.body.password, 10);
  const user = await createUser({
    fullName: req.body.fullName.trim(), email, passwordHash, role: req.body.role
  });
  res.status(201).json({ token: makeToken(user), user });
}

export async function login(req, res) {
  const found = await findUserForLogin(req.body.email.trim().toLowerCase());
  const ok = found && (await bcrypt.compare(req.body.password, found.passwordHash));
  // same message for both cases, so nobody can find out which emails exist
  if (!ok) throw new HttpError(401, "Wrong email or password");

  const { passwordHash, ...user } = found;
  res.json({ token: makeToken(user), user });
}

export async function me(req, res) {
  const user = await findUserById(req.user.id);
  if (!user) throw new HttpError(401, "This account no longer exists");
  res.json(user);
}
