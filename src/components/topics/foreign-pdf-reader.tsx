"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { BookOpen, ExternalLink, X } from "lucide-react";

const Viewer = dynamic(() => import("./lector-viewer"), {
  ssr: false,
  loading: () => <p role="status" className="p-6 text-center text-sm text-muted-foreground">جارٍ تجهيز القارئ…</p>,
});

export function ForeignPdfReader({ url, sourceUrl }: { url: string; sourceUrl: string }) {
  const [open, setOpen] = useState(false);
  return (
    <section className="mt-5 overflow-hidden rounded-lg border border-border bg-card" aria-label="قراءة الملف الأصلي">
      <div className="flex flex-wrap items-center justify-between gap-3 p-4">
        <div>
          <h2 className="text-sm font-semibold">الملف الأصلي</h2>
          <p className="mt-1 text-sm text-muted-foreground">اقرأ موضوع الامتحان داخل الموقع.</p>
        </div>
        <div className="flex items-center gap-2">
          <a href={sourceUrl} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex min-h-11 items-center gap-1.5 rounded-md border px-3 text-sm text-muted-foreground hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
            <ExternalLink className="h-3 w-3" aria-hidden="true" /> المصدر
          </a>
          <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="inline-flex min-h-11 items-center gap-1.5 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
            {open ? <X className="h-3 w-3" aria-hidden="true" /> : <BookOpen className="h-3 w-3" aria-hidden="true" />}
            {open ? "إغلاق" : "قراءة الملف"}
          </button>
        </div>
      </div>
      {open && <div className="border-t"><Viewer url={url} sourceUrl={sourceUrl} /></div>}
    </section>
  );
}
