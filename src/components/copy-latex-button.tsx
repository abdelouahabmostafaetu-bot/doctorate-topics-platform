"use client";

import { useEffect, useState } from "react";
import { Check, Copy, TriangleAlert } from "lucide-react";

type CopyStatus = "idle" | "copied" | "error";

export function CopyLatexButton({ value }: { value: string }) {
  const [status, setStatus] = useState<CopyStatus>("idle");

  useEffect(() => {
    if (status === "idle") return;
    const timeout = window.setTimeout(() => setStatus("idle"), 2000);
    return () => window.clearTimeout(timeout);
  }, [status]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setStatus("copied");
    } catch {
      setStatus("error");
    }
  }

  const message = status === "copied"
    ? "تم نسخ LaTeX"
    : status === "error"
      ? "تعذر نسخ LaTeX، تحقق من صلاحية الحافظة"
      : "نسخ LaTeX للتمرين";

  return (
    <>
      <button
        type="button"
        onClick={copy}
        aria-label={message}
        title={message}
        className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        {status === "copied" ? <Check size={13} aria-hidden="true" /> : status === "error" ? <TriangleAlert size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
      </button>
      <span className="sr-only" role="status" aria-live="polite">{status === "idle" ? "" : message}</span>
    </>
  );
}
