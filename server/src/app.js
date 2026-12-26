// CSE8603 | MADINA RAZAQI | 2877911 | niche-14
// Express app: middleware first, then routes, then error handling
import express from "express";
import cors from "cors";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import authRouter from "./routes/auth.js";
import alumniRouter from "./routes/alumni.js";
import asksRouter from "./routes/asks.js";
import pulseRouter from "./routes/pulse.js";
import { notFound, errorHandler } from "./middleware/errors.js";

export const WATERMARK = "CSE8603 | MADINA RAZAQI | 2877911 | niche-14";
export const app = express();

// CORS: only our own React client may call the API from a browser
app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5291" }));
app.use(express.json());

app.use((req, _res, next) => {
  console.log(`[bridge] ${req.method} ${req.originalUrl}`);
  next();
});

app.get("/api/health", (_req, res) => res.json({ ok: true, watermark: WATERMARK }));
app.use("/api/auth", authRouter);
app.use("/api/alumni", alumniRouter);
app.use("/api/asks", asksRouter);
app.use("/api/pulse", pulseRouter);
app.use("/api", notFound);

// After "npm run build" in client/, Express also serves the React app (used for deployment)
const dist = fileURLToPath(new URL("../../client/dist", import.meta.url));
if (existsSync(dist)) {
  app.use(express.static(dist));
  app.get("*", (_req, res) => res.sendFile("index.html", { root: dist }));
}

app.use(notFound);
app.use(errorHandler);
