// CSE8603 | MADINA RAZAQI | 2877911 | niche-14
import { Router } from "express";
import { wrap } from "../middleware/errors.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { validate, checkNewAsk, checkAskText, checkStage, checkId } from "../middleware/validate.js";
import * as asks from "../controllers/asks.js";

const router = Router();
router.param("id", checkId);
router.use(requireAuth); // every route below needs a login

router.get("/", wrap(asks.list));
router.post("/", requireRole("student"), validate(checkNewAsk), wrap(asks.create));
router.put("/:id", requireRole("student"), validate(checkAskText), wrap(asks.update));
router.patch("/:id/stage", requireRole("alumnus"), validate(checkStage), wrap(asks.changeStage));
router.delete("/:id", requireRole("student"), wrap(asks.remove));
export default router;
