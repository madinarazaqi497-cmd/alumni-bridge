// CSE8603 | MADINA RAZAQI | 2877911 | niche-14
import { WATERMARK, HUE, ACCENT } from "../theme.js";

export default function WatermarkStrip() {
  return (
    <footer className="watermark-strip" data-testid="watermark">
      {WATERMARK} · seed hue {HUE} / accent {ACCENT}
    </footer>
  );
}
