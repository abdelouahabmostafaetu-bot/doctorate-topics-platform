"use client";

import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";

const Viewer = dynamic(() => import("./lector-viewer"), {
  ssr: false,
  loading: () => (
    <div
      role="status"
      className="flex h-[55vh] min-h-[300px] flex-col items-center justify-center gap-3 rounded-lg border border-border bg-[#525659] text-neutral-200 shadow-sm sm:h-[72vh] sm:min-h-[420px]"
    >
      <Loader2 className="h-8 w-8 animate-spin" aria-hidden="true" />
      <p className="text-sm">جارٍ تجهيز القارئ…</p>
    </div>
  ),
});

export function ForeignPdfReader({ url, sourceUrl }: { url: string; sourceUrl: string }) {
  return (
    <section className="mt-5" aria-label="قراءة الملف الأصلي">
      <h2 className="sr-only">الملف الأصلي</h2>
      <Viewer url={url} sourceUrl={sourceUrl} />
    </section>
  );
}
