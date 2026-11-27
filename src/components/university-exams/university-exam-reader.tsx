"use client";

import { Download, ExternalLink } from "lucide-react";

export function UniversityExamReader({
  source,
  collection,
  asset,
  title,
  sourceUrl,
}: {
  source: string;
  collection: string;
  asset: string;
  title: string;
  sourceUrl: string;
}) {
  const query = new URLSearchParams({ source, collection, asset });
  const pdfUrl = `/api/university-exams/pdf?${query.toString()}`;

  return (
    <section className="overflow-hidden rounded-lg border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-muted/30 px-4 py-2.5 text-xs">
        <span className="truncate font-semibold">{title}</span>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 font-medium text-primary-foreground transition hover:opacity-90"
          >
            <Download className="h-3.5 w-3.5" />
            فتح / تنزيل PDF
          </a>
          <a
            href={sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-muted-foreground transition hover:border-primary hover:text-primary"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            المصدر الرسمي
          </a>
        </div>
      </div>
      <iframe
        src={pdfUrl}
        title={title}
        className="h-[78vh] min-h-[520px] w-full border-0 bg-muted/10"
      />
    </section>
  );
}
