"use client";

import { useState } from "react";

export function CopyButton({ path, label }: { path: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <button
      type="button"
      onClick={async () => {
        const url = `${window.location.origin}${path}`;
        try {
          await navigator.clipboard.writeText(url);
        } catch {
          window.prompt("העתיקו את הקישור:", url);
        }
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
      className="text-xs font-medium text-indigo-600 hover:text-indigo-800 whitespace-nowrap"
    >
      {copied ? "הועתק ✓" : label ?? "העתקת קישור"}
    </button>
  );
}
