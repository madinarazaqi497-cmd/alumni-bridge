// CSE8603 | MADINA RAZAQI | 2877911 | niche-14
// Mentor directory and mentor profiles
import { HttpError } from "../middleware/errors.js";
import * as alumni from "../models/alumni.js";

export async function list(req, res) {
  const { search, field, available } = req.query;
  res.json(await alumni.listAlumni({ search, field, available: available === "true" }));
}

export async function getOne(req, res) {
  const alumnus = await alumni.findAlumnus(req.params.id);
  if (!alumnus) throw new HttpError(404, "Alumnus not found");
  res.json(alumnus);
}

export async function create(req, res) {
  if (await alumni.findAlumnusByUser(req.user.id)) throw new HttpError(409, "You already have a mentor profile");
  res.status(201).json(await alumni.createAlumnus(req.user.id, req.body));
}

// Only the owner can change or delete a profile
async function loadOwn(req) {
  const alumnus = await alumni.findAlumnus(req.params.id);
  if (!alumnus) throw new HttpError(404, "Alumnus not found");
  if (alumnus.userId !== req.user.id) throw new HttpError(403, "This is not your profile");
  return alumnus;
}

export async function update(req, res) {
  const alumnus = await loadOwn(req);
  res.json(await alumni.updateAlumnus(alumnus.id, req.body));
}

export async function remove(req, res) {
  const alumnus = await loadOwn(req);
  await alumni.deleteAlumnus(alumnus.id);
  res.status(204).end();
}
