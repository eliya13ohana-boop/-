"use client";

import { useState, useTransition } from "react";
import { runAutoArrange } from "./actions";
import { AlertTriangle, CheckCircle2, Loader2, Sparkles } from "lucide-react";

export function AutoArrangeButton({ token }: { token: string }) {
  const [isPending, startTransition] = useTransition();
  const [warnings, setWarnings] = useState<string[] | null>(null);

  return (
    <div className="flex flex-col items-end gap-2">
      <button
        disabled={isPending}
        onClick={() =>
          startTransition(async () => {
            const w = await runAutoArrange(token);
            setWarnings(w);
          })
        }
        className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold px-4 py-2 hover:bg-indigo-700 transition disabled:opacity-50"
      >
        {isPending ? (
          <>
            <Loader2 size={16} className="animate-spin" /> מסדר...
          </>
        ) : (
          <>
            <Sparkles size={16} /> סידור אוטומטי חכם
          </>
        )}
      </button>
      {warnings && warnings.length > 0 && (
        <div className="max-w-sm bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-800 flex flex-col gap-1.5">
          {warnings.map((w, i) => (
            <p key={i} className="flex items-start gap-1.5">
              <AlertTriangle size={13} className="shrink-0 mt-0.5" /> {w}
            </p>
          ))}
        </div>
      )}
      {warnings && warnings.length === 0 && (
        <p className="text-xs text-emerald-700 flex items-center gap-1.5">
          <CheckCircle2 size={14} /> כולם סודרו בהצלחה, בלי פשרות
        </p>
      )}
    </div>
  );
}
