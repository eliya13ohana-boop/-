"use client";

import { useState, useTransition } from "react";

/**
 * Deleting an event permanently wipes its guest list, RSVPs and seating —
 * three deliberate steps guard against an accidental click: acknowledge,
 * type the couple's name to confirm, then a final native confirm dialog.
 */
export function DeleteEventButton({
  coupleNames,
  action,
}: {
  coupleNames: string;
  action: () => Promise<void>;
}) {
  const [expanded, setExpanded] = useState(false);
  const [acknowledged, setAcknowledged] = useState(false);
  const [typedName, setTypedName] = useState("");
  const [isPending, startTransition] = useTransition();
  const nameMatches = typedName.trim() === coupleNames.trim();

  if (!expanded) {
    return (
      <button
        type="button"
        onClick={() => setExpanded(true)}
        className="text-xs font-medium text-rose-600 hover:text-rose-800"
      >
        מחיקת אירוע
      </button>
    );
  }

  return (
    <div className="w-full rounded-lg border border-rose-200 bg-rose-50 p-3 flex flex-col gap-2.5">
      <p className="text-xs text-rose-700">
        פעולה זו תמחק לצמיתות את כל רשימת המוזמנים, אישורי ההגעה וסידור ההושבה
        של <strong>{coupleNames}</strong>. לא ניתן לשחזר את זה.
      </p>

      <label className="flex items-center gap-2 text-xs text-rose-700">
        <input
          type="checkbox"
          checked={acknowledged}
          onChange={(e) => setAcknowledged(e.target.checked)}
        />
        אני מבין/ה שהפעולה בלתי הפיכה
      </label>

      <div className="flex flex-col gap-1">
        <label className="text-[11px] text-rose-600">
          להקלדה לאישור: <strong>{coupleNames}</strong>
        </label>
        <input
          type="text"
          disabled={!acknowledged}
          value={typedName}
          onChange={(e) => setTypedName(e.target.value)}
          placeholder={coupleNames}
          className="rounded-md border border-rose-300 px-2 py-1.5 text-sm disabled:opacity-50 disabled:bg-rose-50/50"
        />
      </div>

      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => {
            setExpanded(false);
            setAcknowledged(false);
            setTypedName("");
          }}
          className="text-xs text-slate-500 hover:text-slate-800"
        >
          ביטול
        </button>
        <button
          type="button"
          disabled={!acknowledged || !nameMatches || isPending}
          onClick={() => {
            if (
              !window.confirm(
                `אישור אחרון: למחוק לצמיתות את האירוע של ${coupleNames}?`
              )
            ) {
              return;
            }
            startTransition(() => action());
          }}
          className="rounded-lg bg-rose-600 text-white text-xs font-semibold px-3 py-1.5 hover:bg-rose-700 disabled:opacity-40 disabled:cursor-not-allowed transition"
        >
          {isPending ? "מוחק…" : "מחיקה סופית"}
        </button>
      </div>
    </div>
  );
}
