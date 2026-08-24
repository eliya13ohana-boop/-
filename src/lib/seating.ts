export type SeatGuest = {
  id: string;
  tagId: string | null;
  tagName: string;
  partySize: number;
};

export type SeatTable = {
  id: string;
  name: string;
  capacity: number;
};

export type SeatingConflictPair = {
  guestAId: string;
  guestBId: string;
};

export type SeatingResult = {
  assignments: Record<string, string>; // guestId -> tableId
  warnings: string[];
};

/**
 * Greedy best-fit-by-group arrangement: keeps guests who share a tag at the
 * same table where possible, and never splits a single party (a guest row's
 * partySize) across tables. Splits a group across tables (largest
 * remaining-capacity first) only when the whole group doesn't fit together,
 * and skips tables that would seat a party next to someone they conflict with.
 */
export function autoArrange(
  guests: SeatGuest[],
  tables: SeatTable[],
  conflicts: SeatingConflictPair[] = []
): SeatingResult {
  const remaining = new Map<string, number>();
  for (const t of tables) remaining.set(t.id, t.capacity);

  const conflictMap = new Map<string, Set<string>>();
  for (const { guestAId, guestBId } of conflicts) {
    if (!conflictMap.has(guestAId)) conflictMap.set(guestAId, new Set());
    if (!conflictMap.has(guestBId)) conflictMap.set(guestBId, new Set());
    conflictMap.get(guestAId)!.add(guestBId);
    conflictMap.get(guestBId)!.add(guestAId);
  }

  const seatedAt = new Map<string, Set<string>>(); // tableId -> guestIds seated there
  for (const t of tables) seatedAt.set(t.id, new Set());

  function hasConflictAt(tableId: string, guestId: string): boolean {
    const enemies = conflictMap.get(guestId);
    if (!enemies || enemies.size === 0) return false;
    const occupants = seatedAt.get(tableId);
    if (!occupants) return false;
    for (const occupant of occupants) if (enemies.has(occupant)) return true;
    return false;
  }

  function place(guestId: string, tableId: string, size: number) {
    seatedAt.get(tableId)!.add(guestId);
    remaining.set(tableId, remaining.get(tableId)! - size);
  }

  const groups = new Map<
    string,
    { name: string; guests: SeatGuest[]; weight: number }
  >();
  for (const g of guests) {
    const key = g.tagId ?? "__none__";
    if (!groups.has(key)) groups.set(key, { name: g.tagName, guests: [], weight: 0 });
    const group = groups.get(key)!;
    group.guests.push(g);
    group.weight += g.partySize;
  }

  const sortedGroups = [...groups.values()].sort((a, b) => b.weight - a.weight);

  const assignments: Record<string, string> = {};
  const warnings: string[] = [];
  const unassigned: SeatGuest[] = [];

  for (const group of sortedGroups) {
    const groupHasConflict = group.guests.some((g) => conflictMap.has(g.id));
    const fitTableId = groupHasConflict
      ? null
      : bestFitTable(remaining, group.weight);

    if (fitTableId) {
      for (const g of group.guests) {
        assignments[g.id] = fitTableId;
        place(g.id, fitTableId, g.partySize);
      }
      continue;
    }

    if (group.guests.length > 1) {
      warnings.push(
        `הקבוצה "${group.name}" (${group.weight} אנשים) לא נכנסה כולה לשולחן אחד ופוצלה בין כמה שולחנות.`
      );
    }

    const byPartyDesc = [...group.guests].sort((a, b) => b.partySize - a.partySize);
    for (const g of byPartyDesc) {
      const tableId = bestFitTable(
        remaining,
        g.partySize,
        (id) => !hasConflictAt(id, g.id)
      );
      if (tableId) {
        assignments[g.id] = tableId;
        place(g.id, tableId, g.partySize);
      } else {
        unassigned.push(g);
      }
    }
  }

  if (unassigned.length > 0) {
    const names = unassigned.length;
    warnings.push(
      `לא נמצא מקום מתאים ל-${names} מוזמנים (בגלל חוסר מקום או התנגשות ישיבה). הוסיפו שולחן נוסף או בדקו את הגבלות הישיבה.`
    );
  }

  return { assignments, warnings };
}

function bestFitTable(
  remaining: Map<string, number>,
  size: number,
  filter?: (tableId: string) => boolean
): string | null {
  let best: string | null = null;
  let bestCap = Infinity;
  for (const [tableId, cap] of remaining) {
    if (cap >= size && cap < bestCap && (!filter || filter(tableId))) {
      best = tableId;
      bestCap = cap;
    }
  }
  return best;
}
