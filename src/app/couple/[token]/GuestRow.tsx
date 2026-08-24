"use client";

import { useTransition } from "react";
import { CopyButton } from "./CopyButton";

type Tag = { id: string; name: string; color: string };

const STATUS_LABEL: Record<string, string> = {
  YES: "מגיע/ה",
  NO: "לא מגיע/ה",
  MAYBE: "אולי",
  PENDING: "ממתין לתשובה",
};

const STATUS_CLASS: Record<string, string> = {
  YES: "bg-emerald-50 text-emerald-700",
  NO: "bg-rose-50 text-rose-700",
  MAYBE: "bg-amber-50 text-amber-700",
  PENDING: "bg-slate-100 text-slate-600",
};

export function GuestRow({
  guest,
  tags,
  onSetTag,
  onSetPartySize,
  onSetName,
  onSetPhone,
  onDelete,
}: {
  guest: {
    id: string;
    name: string;
    phone: string | null;
    tagId: string | null;
    rsvpStatus: string;
    rsvpToken: string;
    partySize: number;
  };
  tags: Tag[];
  onSetTag: (guestId: string, tagId: string) => Promise<void>;
  onSetPartySize: (guestId: string, partySize: number) => Promise<void>;
  onSetName: (guestId: string, name: string) => Promise<void>;
  onSetPhone: (guestId: string, phone: string) => Promise<void>;
  onDelete: (guestId: string) => Promise<void>;
}) {
  const [isPending, startTransition] = useTransition();
  const tag = tags.find((t) => t.id === guest.tagId);

  return (
    <tr className="border-b border-slate-100 last:border-0">
      <td className="py-2 pr-2">
        <input
          type="text"
          defaultValue={guest.name}
          disabled={isPending}
          onBlur={(e) => {
            const v = e.target.value.trim();
            if (v && v !== guest.name) {
              startTransition(() => onSetName(guest.id, v));
            } else {
              e.target.value = guest.name;
            }
          }}
          className="w-32 text-sm text-slate-900 font-medium rounded-md border border-transparent hover:border-slate-300 focus:border-indigo-400 px-1.5 py-1 -mx-1.5"
        />
      </td>
      <td className="py-2 px-2">
        <input
          type="text"
          defaultValue={guest.phone ?? ""}
          placeholder="—"
          disabled={isPending}
          onBlur={(e) => {
            const v = e.target.value.trim();
            if (v !== (guest.phone ?? "")) {
              startTransition(() => onSetPhone(guest.id, v));
            }
          }}
          className="w-28 text-sm text-slate-500 rounded-md border border-transparent hover:border-slate-300 focus:border-indigo-400 px-1.5 py-1 -mx-1.5"
        />
      </td>
      <td className="py-2 px-2">
        <input
          type="number"
          min={1}
          defaultValue={guest.partySize}
          disabled={isPending}
          title={
            guest.rsvpStatus === "YES"
              ? "כמות שאושרה על ידי האורח"
              : "כמות משוערת (עד לאישור הגעה)"
          }
          onBlur={(e) => {
            const v = Math.max(1, parseInt(e.target.value, 10) || 1);
            if (v !== guest.partySize) {
              startTransition(() => onSetPartySize(guest.id, v));
            }
          }}
          className="w-14 text-xs rounded-md border border-slate-300 px-2 py-1 text-center"
        />
      </td>
      <td className="py-2 px-2">
        <select
          defaultValue={guest.tagId ?? ""}
          disabled={isPending}
          onChange={(e) =>
            startTransition(() => onSetTag(guest.id, e.target.value))
          }
          className="text-xs rounded-md border px-2 py-1"
          style={{
            borderColor: tag ? `${tag.color}55` : undefined,
            color: tag?.color,
          }}
        >
          <option value="">ללא קבוצה</option>
          {tags.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
      </td>
      <td className="py-2 px-2">
        <span
          className={`text-xs font-medium rounded-full px-2 py-1 ${STATUS_CLASS[guest.rsvpStatus]}`}
        >
          {STATUS_LABEL[guest.rsvpStatus]}
        </span>
      </td>
      <td className="py-2 px-2">
        <CopyButton path={`/rsvp/${guest.rsvpToken}`} />
      </td>
      <td className="py-2 pl-2 text-left">
        <button
          type="button"
          disabled={isPending}
          onClick={() => startTransition(() => onDelete(guest.id))}
          className="text-xs text-slate-400 hover:text-rose-600"
        >
          הסרה
        </button>
      </td>
    </tr>
  );
}
