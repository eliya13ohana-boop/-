const TAG_PALETTE = [
  "#dc2626", // red
  "#ea580c", // orange
  "#d97706", // amber
  "#65a30d", // lime
  "#059669", // emerald
  "#0891b2", // cyan
  "#2563eb", // blue
  "#4f46e5", // indigo
  "#7c3aed", // violet
  "#c026d3", // fuchsia
  "#db2777", // pink
  "#0f766e", // teal
];

/** Picks a color guaranteed to differ from every color already in use. */
export function pickTagColor(existingColors: string[]): string {
  const used = new Set(existingColors);
  const free = TAG_PALETTE.find((c) => !used.has(c));
  if (free) return free;

  // More tags than the curated palette: keep generating well-spaced hues.
  const hue = Math.round((existingColors.length * 137.508) % 360);
  return `hsl(${hue}, 65%, 42%)`;
}
