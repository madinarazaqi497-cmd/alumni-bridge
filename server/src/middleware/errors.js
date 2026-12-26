// CSE8603 | MADINA RAZAQI | 2877911 | niche-14
// All errors end up here, so every response has the same shape: { error: "..." }

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// Express 4 does not catch errors from async functions, so we pass them to next()
export const wrap = (handler) => (req, res, next) => handler(req, res, next).catch(next);

export function notFound(_req, res) {
  res.status(404).json({ error: "Route not found" });
}

export function errorHandler(err, _req, res, _next) {
  if (err instanceof HttpError) return res.status(err.status).json({ error: err.message });
  if (err.type === "entity.parse.failed") return res.status(400).json({ error: "Body is not valid JSON" });
  if (err.code === "23505") return res.status(409).json({ error: "This record already exists" }); // PostgreSQL UNIQUE

  console.error(err);
  res.status(500).json({ error: "Server error" });
}
