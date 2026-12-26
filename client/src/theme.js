// CSE8603 | MADINA RAZAQI | 2877911 | niche-14
// Personal seed: ID2 = 11, M = 10 (October), L = R = 18
//   Hue    = (11 × 11 + 10 × 17) mod 360 = 291
//   Accent = (291 + 55 + 18) mod 360     = 4
export const WATERMARK = "CSE8603 | MADINA RAZAQI | 2877911 | niche-14";
export const HUE = 291;
export const ACCENT = 4;

// Every colour in the app comes from HUE or ACCENT
const tokens = {
  "--hue": String(HUE),
  "--accent-hue": String(ACCENT),
  "--plum": `hsl(${HUE} 55% 38%)`,
  "--plum-deep": `hsl(${HUE} 50% 22%)`,
  "--plum-soft": `hsl(${HUE} 60% 94%)`,
  "--ember": `hsl(${ACCENT} 78% 52%)`,
  "--ember-soft": `hsl(${ACCENT} 85% 95%)`,
  "--canvas": `hsl(${HUE} 30% 98%)`,
  "--ink": `hsl(${HUE} 25% 14%)`,
  "--ink-muted": `hsl(${HUE} 12% 42%)`,
  "--line": `hsl(${HUE} 25% 88%)`
};

export function applyTheme(root = document.documentElement) {
  Object.entries(tokens).forEach(([name, value]) => root.style.setProperty(name, value));
}
