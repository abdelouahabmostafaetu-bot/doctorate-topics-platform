"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function DzNewsAdminActions({ sourceUrl, closed }: { sourceUrl: string; closed: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function act(action: "delete" | "toggleClosed") {
    if (busy) return;
    if (action === "delete" && !window.confirm("هل تريد حذف هذا الإعلان؟")) return;
    setBusy(true);
    try {
      const res = await fetch("/api/admin/dz-news", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sourceUrl, action }),
      });
      if (res.ok) router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-1.5 flex items-center gap-2 text-muted-foreground">
      <button
        type="button"
        disabled={busy}
        onClick={() => act("toggleClosed")}
        title={closed ? "إعادة فتح التسجيل" : "تحديد: انتهى وقت التسجيل"}
        aria-label={closed ? "إعادة فتح التسجيل" : "تحديد: انتهى وقت التسجيل"}
        className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] transition hover:bg-muted ${closed ? "text-amber-600 dark:text-amber-400" : "hover:text-amber-600"}`}
      >
        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
        <span>{closed ? "مغلق" : "انتهى التسجيل"}</span>
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={() => act("delete")}
        title="حذف الإعلان"
        aria-label="حذف الإعلان"
        className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] transition hover:bg-destructive/10 hover:text-destructive"
      >
        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 6h18" />
          <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
          <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
        </svg>
        <span>حذف</span>
      </button>
    </div>
  );
}
