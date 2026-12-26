// CSE8603 | MADINA RAZAQI | 2877911 | niche-14
import { Router } from "express";
import { wrap } from "../middleware/errors.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { validate, checkAlumnus, checkId } from "../middleware/validate.js";
import * as alumni from "../controllers/alumni.js";

const router = Router();
router.param("id", checkId);

// public
router.get("/", wrap(alumni.list));
router.get("/:id", wrap(alumni.getOne));
// only logged-in alumni
router.post("/", requireAuth, requireRole("alumnus"), validate(checkAlumnus), wrap(alumni.create));
router.put("/:id", requireAuth, requireRole("alumnus"), validate(checkAlumnus), wrap(alumni.update));
router.delete("/:id", requireAuth, requireRole("alumnus"), wrap(alumni.remove));
export default router;
