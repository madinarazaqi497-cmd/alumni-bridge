// CSE8603 | MADINA RAZAQI | 2877911 | niche-14
import { Router } from "express";
import { wrap } from "../middleware/errors.js";
import { requireAuth } from "../middleware/auth.js";
import { validate, checkRegister, checkLogin } from "../middleware/validate.js";
import * as auth from "../controllers/auth.js";

const router = Router();
router.post("/register", validate(checkRegister), wrap(auth.register));
router.post("/login", validate(checkLogin), wrap(auth.login));
router.get("/me", requireAuth, wrap(auth.me));
export default router;
