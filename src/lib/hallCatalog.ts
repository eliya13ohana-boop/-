// Catalog of placeable 3D objects for the hall layout editor.
// "kind" selects the primitive-geometry renderer in HallLayoutEditor;
// footprint is in meters (width = X, depth = Z) used for the floor bounds check.

export type CatalogItem = {
  id: string;
  category: string;
  nameHe: string;
  kind: string;
  color: string;
  accent?: string;
  footprint: { width: number; depth: number };
};

export const CATALOG_CATEGORIES = [
  "שולחנות",
  "כיסאות",
  "במה ומוזיקה",
  "בר ומזון",
  "חופה",
  "טבע ודקור",
  "רחבה וריהוט",
] as const;

export const CATALOG: CatalogItem[] = [
  // שולחנות
  { id: "table-round-wood", category: "שולחנות", nameHe: "שולחן עגול עץ", kind: "table-round-real", color: "#8b5e3c", footprint: { width: 1.8, depth: 1.8 } },
  { id: "table-round-white", category: "שולחנות", nameHe: "שולחן עגול לבן", kind: "table-round", color: "#f5f1ea", footprint: { width: 1.8, depth: 1.8 } },
  { id: "table-round-glass", category: "שולחנות", nameHe: "שולחן עגול זכוכית", kind: "table-round", color: "#bcd4dc", footprint: { width: 1.8, depth: 1.8 } },
  { id: "table-rect-wood", category: "שולחנות", nameHe: "שולחן מלבני עץ", kind: "table-rect-real", color: "#8b5e3c", footprint: { width: 3, depth: 1.2 } },
  { id: "table-rect-white", category: "שולחנות", nameHe: "שולחן מלבני לבן", kind: "table-rect", color: "#f5f1ea", footprint: { width: 3, depth: 1.2 } },
  { id: "table-rect-glass", category: "שולחנות", nameHe: "שולחן מלבני זכוכית", kind: "table-rect", color: "#bcd4dc", footprint: { width: 3, depth: 1.2 } },
  { id: "table-rect-long-wood", category: "שולחנות", nameHe: "שולחן מלבני גדול עץ", kind: "table-rect-real", color: "#8b5e3c", footprint: { width: 4.5, depth: 1.3 } },
  { id: "table-rect-long-white", category: "שולחנות", nameHe: "שולחן מלבני גדול לבן", kind: "table-rect", color: "#f5f1ea", footprint: { width: 4.5, depth: 1.3 } },
  { id: "table-oval-wood", category: "שולחנות", nameHe: "שולחן אליפסה עץ", kind: "table-oval", color: "#8b5e3c", footprint: { width: 2.6, depth: 1.3 } },
  { id: "table-vip", category: "שולחנות", nameHe: "שולחן אבירים 👑", kind: "table-round", color: "#d4af37", footprint: { width: 2, depth: 2 } },

  // כיסאות
  { id: "chair-chiavari-gold", category: "כיסאות", nameHe: "כיסא שיאווארי זהב", kind: "chair", color: "#d4af37", footprint: { width: 0.45, depth: 0.45 } },
  { id: "chair-chiavari-white", category: "כיסאות", nameHe: "כיסא שיאווארי לבן", kind: "chair", color: "#f5f1ea", footprint: { width: 0.45, depth: 0.45 } },
  { id: "chair-tiffany", category: "כיסאות", nameHe: "כיסא טיפאני", kind: "chair", color: "#e8e3d8", footprint: { width: 0.45, depth: 0.45 } },
  { id: "chair-standard", category: "כיסאות", nameHe: "כיסא רגיל", kind: "chair-real", color: "#6b5b4d", footprint: { width: 0.45, depth: 0.45 } },

  // במה ומוזיקה
  { id: "stage", category: "במה ומוזיקה", nameHe: "במה", kind: "stage", color: "#5b4636", footprint: { width: 4, depth: 3 } },
  { id: "dj-booth", category: "במה ומוזיקה", nameHe: "עמדת DJ", kind: "booth", color: "#2b2b2b", footprint: { width: 1.6, depth: 0.8 } },
  { id: "piano-grand", category: "במה ומוזיקה", nameHe: "פסנתר כנף", kind: "piano-grand", color: "#1a1a1a", footprint: { width: 1.6, depth: 1.5 } },
  { id: "piano-upright", category: "במה ומוזיקה", nameHe: "פסנתר זקוף", kind: "piano-upright", color: "#1a1a1a", footprint: { width: 1.4, depth: 0.6 } },
  { id: "band-riser", category: "במה ומוזיקה", nameHe: "בימת נגנים", kind: "stage", color: "#6b5b4d", footprint: { width: 3, depth: 2 } },

  // בר ומזון
  { id: "bar-counter", category: "בר ומזון", nameHe: "בר משקאות", kind: "bar", color: "#3c2f2f", footprint: { width: 2.5, depth: 0.8 } },
  { id: "cake-table", category: "בר ומזון", nameHe: "שולחן עוגה", kind: "table-round", color: "#f5f1ea", footprint: { width: 1.2, depth: 1.2 } },
  { id: "gift-table", category: "בר ומזון", nameHe: "שולחן מתנות", kind: "table-rect", color: "#f5f1ea", footprint: { width: 1.6, depth: 0.8 } },
  { id: "buffet-table", category: "בר ומזון", nameHe: "שולחן בופה", kind: "table-rect-real", color: "#8b5e3c", footprint: { width: 3, depth: 0.9 } },

  // חופה
  { id: "chuppah-classic", category: "חופה", nameHe: "חופה קלאסית", kind: "chuppah", color: "#d4af37", footprint: { width: 2.5, depth: 2.5 } },
  { id: "chuppah-floral", category: "חופה", nameHe: "חופה פרחונית", kind: "chuppah", color: "#e58fa6", footprint: { width: 2.5, depth: 2.5 } },
  { id: "chuppah-modern", category: "חופה", nameHe: "חופה מודרנית פתוחה", kind: "chuppah", color: "#c9c2b6", footprint: { width: 2.8, depth: 2.8 } },

  // טבע ודקור
  { id: "grass-patch", category: "טבע ודקור", nameHe: "משטח דשא", kind: "grass", color: "#6fa25a", footprint: { width: 3, depth: 3 } },
  { id: "tree", category: "טבע ודקור", nameHe: "עץ / צמח", kind: "tree-real", color: "#4c7a3d", footprint: { width: 1, depth: 1 } },
  { id: "flower-arch", category: "טבע ודקור", nameHe: "קשת פרחים", kind: "arch", color: "#e58fa6", footprint: { width: 1.5, depth: 0.5 } },
  { id: "aisle-runner", category: "טבע ודקור", nameHe: "שביל הליכה", kind: "runner", color: "#e8e3d8", footprint: { width: 1.2, depth: 6 } },

  // רחבה וריהוט
  { id: "dance-floor", category: "רחבה וריהוט", nameHe: "רחבת ריקודים", kind: "dancefloor", color: "#d9cdb8", footprint: { width: 5, depth: 5 } },
  { id: "lounge-sofa", category: "רחבה וריהוט", nameHe: "ספת לאונג'", kind: "sofa-real", color: "#7a6a58", footprint: { width: 1.8, depth: 0.8 } },
  { id: "coffee-table", category: "רחבה וריהוט", nameHe: "שולחן קפה", kind: "table-rect-real", color: "#8b5e3c", footprint: { width: 0.9, depth: 0.6 } },
  { id: "photo-booth", category: "רחבה וריהוט", nameHe: "פינת צילום", kind: "booth", color: "#4a4458", footprint: { width: 1.6, depth: 1.6 } },
  { id: "led-screen", category: "רחבה וריהוט", nameHe: "מסך LED", kind: "screen", color: "#111318", footprint: { width: 2.4, depth: 0.2 } },
];

export function getCatalogItem(type: string): CatalogItem | undefined {
  return CATALOG.find((c) => c.id === type);
}
