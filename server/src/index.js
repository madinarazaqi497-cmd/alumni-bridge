// CSE8603 | MADINA RAZAQI | 2877911 | niche-14
// Entry point: check the settings, then start listening
import "dotenv/config";
import { app, WATERMARK } from "./app.js";

const PORT = process.env.PORT || 4291; // 4 + hue 291

if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET is missing. Copy .env.example to .env and fill it in.");
  process.exit(1);
}

app.listen(PORT, () => {
  console.log(`${WATERMARK}\nAlumni Bridge API on http://localhost:${PORT}`);
});
