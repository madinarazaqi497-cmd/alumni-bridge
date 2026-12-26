// CSE8603 | MADINA RAZAQI | 2877911 | niche-14
// Input validation. Each check returns a list of messages (empty list = valid).
import { HttpError } from "./errors.js";

const GOALS = ["cv-review", "mock-interview", "career-advice", "project-feedback"];
const FORMATS = ["online", "on-campus", "chat"];
const ROLES = ["student", "alumnus"];
const STAGES = ["accepted", "declined", "completed"];

const text = (value, min, max) =>
  typeof value === "string" && value.trim().length >= min && value.trim().length <= max;
const isEmail = (value) => text(value, 5, 150) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

export function checkRegister(body) {
  const errors = [];
  if (!text(body.fullName, 2, 100)) errors.push("fullName must be 2-100 characters");
  if (!isEmail(body.email)) errors.push("email must be valid");
  // bcrypt only uses the first 72 bytes of a password
  if (typeof body.password !== "string" || body.password.length < 8 || Buffer.byteLength(body.password) > 72)
    errors.push("password must be 8-72 characters");
  if (!ROLES.includes(body.role)) errors.push(`role must be one of: ${ROLES.join(", ")}`);
  return errors;
}

export function checkLogin(body) {
  return typeof body.email === "string" && typeof body.password === "string"
    ? []
    : ["email and password are required"];
}

export function checkAlumnus(body) {
  const errors = [];
  if (!Number.isInteger(body.gradYear) || body.gradYear < 1960 || body.gradYear > 2026)
    errors.push("gradYear must be between 1960 and 2026");
  if (!text(body.company, 1, 100)) errors.push("company is required");
  if (!text(body.position, 1, 100)) errors.push("position is required");
  if (!Array.isArray(body.fields) || !body.fields.length || !body.fields.every((f) => text(f, 1, 30)))
    errors.push("choose at least one field");
  if (!text(body.about ?? "", 0, 1000)) errors.push("about must be under 1000 characters");
  if (!Number.isInteger(body.openSlots) || body.openSlots < 0 || body.openSlots > 10)
    errors.push("openSlots must be between 0 and 10");
  return errors;
}

export function checkAskText(body) {
  const errors = [];
  if (!GOALS.includes(body.goal)) errors.push(`goal must be one of: ${GOALS.join(", ")}`);
  if (!FORMATS.includes(body.format)) errors.push(`format must be one of: ${FORMATS.join(", ")}`);
  if (!text(body.message, 10, 2000)) errors.push("message must be 10-2000 characters");
  return errors;
}

export function checkNewAsk(body) {
  const errors = checkAskText(body);
  if (!Number.isInteger(body.alumnusId)) errors.unshift("alumnusId must be a number");
  return errors;
}

export function checkStage(body) {
  const errors = [];
  if (!STAGES.includes(body.stage)) errors.push(`stage must be one of: ${STAGES.join(", ")}`);
  if (!text(body.reply ?? "", 0, 1000)) errors.push("reply must be under 1000 characters");
  return errors;
}

// Turns a check into middleware: validate(checkLogin)
export const validate = (check) => (req, _res, next) => {
  const errors = check(req.body ?? {});
  next(errors.length ? new HttpError(400, errors.join("; ")) : undefined);
};

// Used with router.param("id"): /api/asks/abc → 400 instead of a database error
export function checkId(_req, _res, next, id) {
  const ok = /^\d+$/.test(id) && Number(id) <= 2147483647;
  next(ok ? undefined : new HttpError(400, "id must be a positive number"));
}
