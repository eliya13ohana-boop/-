"use client";

import { useEffect, useState } from "react";

/** Shows the full absolute URL for a relative path, with a copy button. */
export function CopyLink({ path }: { path: string }) {
  const [url, setUrl] = useState(path);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // Browser-only value (window.location) — can't be known during SSR.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUrl(`${window.location.origin}${path}`);
  }, [path]);

  return (
    <span className="inline-flex items-center gap-2 flex-wrap">
      <span className="font-mono text-slate-700 break-all select-all">{url}</span>
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(url);
          } catch {
            window.prompt("העתיקו את הקישור:", url);
          }
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        }}
        className="text-xs font-medium text-indigo-600 hover:text-indigo-800 shrink-0"
      >
        {copied ? "הועתק ✓" : "העתקה"}
      </button>
    </span>
  );
}
