// CSE8603 | MADINA RAZAQI | 2877911 | niche-14
// Mentorship requests: students write them, mentors answer them
import { HttpError } from "../middleware/errors.js";
import { findAlumnus } from "../models/alumni.js";
import * as asks from "../models/asks.js";

// Allowed stage changes
const STAGE_FLOW = {
  pending: ["accepted", "declined"],
  accepted: ["completed", "declined"],
  declined: [],
  completed: []
};

export async function list(req, res) {
  res.json(await asks.listAsksFor(req.user.id, req.query.stage));
}

export async function create(req, res) {
  const alumnus = await findAlumnus(req.body.alumnusId);
  if (!alumnus) throw new HttpError(404, "Alumnus not found");
  if (alumnus.openSlots <= 0) throw new HttpError(409, "This alumnus has no open slots");
  try {
    res.status(201).json(await asks.createAsk(req.user.id, req.body));
  } catch (err) {
    // UNIQUE index one_active_ask
    if (err.code === "23505") throw new HttpError(409, "You already have an active request to this mentor");
    throw err;
  }
}

async function loadAsk(req, ownerKey) {
  const ask = await asks.findAsk(req.params.id);
  if (!ask) throw new HttpError(404, "Request not found");
  if (ask[ownerKey] !== req.user.id) throw new HttpError(403, "This is not your request");
  return ask;
}

// Student edits the text while the request is still pending
export async function update(req, res) {
  const ask = await loadAsk(req, "studentId");
  const updated = await asks.updatePendingAsk(ask.id, req.body);
  if (!updated) throw new HttpError(409, "Only pending requests can be edited");
  res.json(updated);
}

// Mentor accepts / declines / completes
export async function changeStage(req, res) {
  const ask = await loadAsk(req, "mentorUserId");
  const { stage, reply = "" } = req.body;
  if (!STAGE_FLOW[ask.stage].includes(stage))
    throw new HttpError(409, `Cannot move from "${ask.stage}" to "${stage}"`);

  const result = await asks.moveAsk(ask, stage, reply.trim());
  if (result === "full") throw new HttpError(409, "No open slots left");
  if (result === "changed") throw new HttpError(409, "This request was already changed, please reload");
  res.json(await asks.findAsk(ask.id));
}

// Student withdraws a pending request
export async function remove(req, res) {
  const ask = await loadAsk(req, "studentId");
  if (!(await asks.deletePendingAsk(ask.id))) throw new HttpError(409, "Only pending requests can be withdrawn");
  res.status(204).end();
}
