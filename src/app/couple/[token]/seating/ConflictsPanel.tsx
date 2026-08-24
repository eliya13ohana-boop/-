"use client";

import { useState, useTransition } from "react";
import { UserX } from "lucide-react";

type Guest = { id: string; name: string };
type Conflict = { id: string; guestAName: string; guestBName: string };

export function ConflictsPanel({
  guests,
  conflicts,
  onAdd,
  onRemove,
}: {
  guests: Guest[];
  conflicts: Conflict[];
  onAdd: (guestAId: string, guestBId: string) => Promise<void>;
  onRemove: (conflictId: string) => Promise<void>;
}) {
  const [guestA, setGuestA] = useState("");
  const [guestB, setGuestB] = useState("");
  const [isPending, startTransition] = useTransition();

  return (
    <section className="bg-white rounded-2xl border border-slate-200 p-5">
      <h2 className="font-semibold text-slate-900 mb-1 flex items-center gap-2">
        <UserX size={17} className="text-indigo-600" />
        מי לא לשבת ליד מי
      </h2>
      <p className="text-xs text-slate-500 mb-3">
        הסידור האוטומטי לא ישבץ שני אנשים כאלה באותו שולחן.
      </p>
      <div className="flex flex-wrap gap-2 mb-3">
        <select
          value={guestA}
          onChange={(e) => setGuestA(e.target.value)}
          className="text-sm rounded-lg border border-slate-300 px-2 py-1.5"
        >
          <option value="">בחר/י מוזמן/ת</option>
          {guests.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>
        <span className="self-center text-slate-400 text-sm">לא לשבת ליד</span>
        <select
          value={guestB}
          onChange={(e) => setGuestB(e.target.value)}
          className="text-sm rounded-lg border border-slate-300 px-2 py-1.5"
        >
          <option value="">בחר/י מוזמן/ת</option>
          {guests.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>
        <button
          type="button"
          disabled={!guestA || !guestB || guestA === guestB || isPending}
          onClick={() =>
            startTransition(async () => {
              await onAdd(guestA, guestB);
              setGuestA("");
              setGuestB("");
            })
          }
          className="rounded-lg bg-slate-100 text-slate-700 text-sm font-medium px-3 py-1.5 hover:bg-slate-200 transition disabled:opacity-40"
        >
          הוספת הגבלה
        </button>
      </div>
      {conflicts.length > 0 && (
        <ul className="flex flex-col gap-1.5">
          {conflicts.map((c) => (
            <li
              key={c.id}
              className="flex items-center justify-between text-xs bg-rose-50 text-rose-700 rounded-lg px-3 py-1.5"
            >
              <span>
                {c.guestAName} 🚫 {c.guestBName}
              </span>
              <button
                type="button"
                disabled={isPending}
                onClick={() => startTransition(() => onRemove(c.id))}
                className="text-rose-400 hover:text-rose-700"
              >
                הסרה
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
