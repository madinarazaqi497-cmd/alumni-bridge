// CSE8603 | MADINA RAZAQI | 2877911 | niche-14
import { Router } from "express";
import { wrap } from "../middleware/errors.js";
import { pulse } from "../controllers/pulse.js";

const router = Router();
router.get("/", wrap(pulse));
export default router;
