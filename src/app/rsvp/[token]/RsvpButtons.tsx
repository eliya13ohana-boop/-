"use client";

import { useState, useTransition } from "react";
import { setRsvpStatus, confirmYes } from "./actions";

const OTHER_OPTIONS: { value: "MAYBE" | "NO"; label: string; className: string }[] = [
  { value: "MAYBE", label: "עדיין לא יודע/ת", className: "bg-amber-500 hover:bg-amber-600" },
  { value: "NO", label: "לא אוכל להגיע", className: "bg-rose-500 hover:bg-rose-600" },
];

export function RsvpButtons({
  token,
  initialStatus,
  initialPartySize,
}: {
  token: string;
  initialStatus: string;
  initialPartySize: number;
}) {
  const [status, setStatus] = useState(initialStatus);
  const [partySize, setPartySize] = useState(initialPartySize);
  const [askingCount, setAskingCount] = useState(false);
  const [countInput, setCountInput] = useState(String(initialPartySize));
  const [isPending, startTransition] = useTransition();

  if (askingCount) {
    return (
      <div className="flex flex-col gap-3">
        <p className="text-sm text-slate-700 font-medium">
          כמה מגיעים בסך הכל? (כולל אתכם)
        </p>
        <input
          type="number"
          min={1}
          inputMode="numeric"
          value={countInput}
          onChange={(e) => setCountInput(e.target.value)}
          autoFocus
          className="w-full text-center text-2xl font-bold rounded-xl border border-slate-300 py-3"
        />
        <button
          disabled={isPending}
          onClick={() =>
            startTransition(async () => {
              const size = Math.max(1, parseInt(countInput, 10) || 1);
              await confirmYes(token, size);
              setPartySize(size);
              setStatus("YES");
              setAskingCount(false);
            })
          }
          className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 transition"
        >
          אישור 🎉
        </button>
        <button
          disabled={isPending}
          onClick={() => setAskingCount(false)}
          className="text-xs text-slate-400 hover:text-slate-600"
        >
          ביטול
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <button
        disabled={isPending}
        onClick={() => {
          setCountInput(String(partySize));
          setAskingCount(true);
        }}
        className={`w-full rounded-xl text-white font-semibold py-3 transition bg-emerald-600 hover:bg-emerald-700 ${
          status === "YES" ? "ring-4 ring-offset-2 ring-slate-300" : ""
        }`}
      >
        כן, מגיע/ה בשמחה 🎉
      </button>
      {OTHER_OPTIONS.map((opt) => (
        <button
          key={opt.value}
          disabled={isPending}
          onClick={() =>
            startTransition(async () => {
              await setRsvpStatus(token, opt.value);
              setStatus(opt.value);
            })
          }
          className={`w-full rounded-xl text-white font-semibold py-3 transition ${opt.className} ${
            status === opt.value ? "ring-4 ring-offset-2 ring-slate-300" : ""
          }`}
        >
          {opt.label}
        </button>
      ))}

      {status === "YES" && (
        <p className="text-center text-sm text-slate-500 mt-1">
          מגיעים {partySize} {partySize === 1 ? "איש" : "אנשים"}.{" "}
          <button
            onClick={() => {
              setCountInput(String(partySize));
              setAskingCount(true);
            }}
            className="underline text-emerald-700 font-medium"
          >
            עדכון כמות
          </button>
        </p>
      )}
      {status !== "PENDING" && status !== "YES" && (
        <p className="text-center text-sm text-slate-500 mt-1">
          התשובה נשמרה, אפשר לשנות אותה בכל רגע.
        </p>
      )}
    </div>
  );
}
