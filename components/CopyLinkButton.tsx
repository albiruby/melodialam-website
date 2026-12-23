"use client";

import { useState } from "react";

const LABELS = {
  idle: "Salin tautan",
  done: "Tautan tersalin",
  failed: "Gagal, salin dari bilah alamat",
};

/** Copies the page's address and says whether it worked. */
export function CopyLinkButton({ className = "" }: { className?: string }) {
  const [state, setState] = useState<keyof typeof LABELS>("idle");

  return (
    <button
      type="button"
      aria-live="polite"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(window.location.href);
          setState("done");
        } catch {
          setState("failed");
        }
      }}
      className={className}
    >
      {LABELS[state]}
    </button>
  );
}
