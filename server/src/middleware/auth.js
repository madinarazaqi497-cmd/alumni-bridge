// CSE8603 | MADINA RAZAQI | 2877911 | niche-14
import jwt from "jsonwebtoken";
import { HttpError } from "./errors.js";

// 401: we don't know who you are. Reads "Authorization: Bearer <token>"
export function requireAuth(req, _res, next) {
  const [type, token] = (req.headers.authorization || "").split(" ");
  if (type !== "Bearer" || !token) return next(new HttpError(401, "Please log in first"));
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: payload.id, role: payload.role };
    next();
  } catch {
    next(new HttpError(401, "Session is invalid or expired, please log in again"));
  }
}

// 403: we know who you are, but your role may not do this
export const requireRole = (role) => (req, _res, next) =>
  next(req.user.role === role ? undefined : new HttpError(403, `Only a user with role "${role}" can do this`));
