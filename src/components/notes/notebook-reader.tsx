"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowUp, List, Pencil, Plus, Printer, Settings, X } from "lucide-react";

export type ReaderSection = {
  pageNumber: number;
  title: string;
  content: ReactNode;
};

type NotebookReaderProps = {
  slug: string;
  title: string;
  subject: string;
  description?: string;
  color?: string;
  sections: ReaderSection[];
};

export function NotebookReader({ slug, title, subject, description, color, sections }: NotebookReaderProps) {
  const [activeId, setActiveId] = useState("");
  const [progress, setProgress] = useState(0);
  const [tocOpen, setTocOpen] = useState(false);
  const articleRef = useRef<HTMLDivElement>(null);

  // شريط تقدم القراءة
  useEffect(() => {
    const onScroll = () => {
      const el = articleRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      const scrolled = Math.min(Math.max(-rect.top, 0), Math.max(total, 1));
      setProgress(total > 0 ? (scrolled / total) * 100 : 100);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // تتبّع الفصل الحالي في فهرس المحتويات
  useEffect(() => {
    const headings = sections.map((s) => document.getElementById(`chapter-${s.pageNumber}`));
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
            break;
          }
        }
      },
      { rootMargin: "-80px 0px -70% 0px", threshold: 0 },
    );
    headings.forEach((h) => h && observer.observe(h));
    return () => observer.disconnect();
  }, [sections]);

  const handleTocClick = useCallback(() => setTocOpen(false), []);

  const toc = (
    <nav aria-label="Chapters" className="flex flex-col gap-0.5">
      {sections.map((s) => {
        const id = `chapter-${s.pageNumber}`;
        const isActive = activeId === id;
        return (
          <a
            key={id}
            href={`#${id}`}
            onClick={handleTocClick}
            className={`flex items-baseline gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] leading-snug transition-colors ${
              isActive
                ? "bg-accent font-medium text-primary"
                : "text-muted-foreground hover:bg-accent hover:text-foreground"
            }`}
            aria-current={isActive ? "true" : undefined}
          >
            <span className={`shrink-0 font-mono text-[11px] tabular-nums ${isActive ? "text-primary" : "text-muted-foreground/70"}`}>
              {String(s.pageNumber).padStart(2, "0")}
            </span>
            <span className="min-w-0">{s.title || `Chapter ${s.pageNumber}`}</span>
          </a>
        );
      })}
    </nav>
  );

  return (
    <div ref={articleRef}>
      <div
        className="notes-no-print fixed inset-x-0 top-0 z-50 h-0.5 bg-transparent"
        role="progressbar"
        aria-label="Reading progress"
        aria-valuenow={Math.round(progress)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className="h-full bg-primary transition-[width] duration-150 ease-out" style={{ width: `${progress}%` }} />
      </div>

      <header className="border-b border-border pb-8">
        <div className="flex items-center gap-2">
          {color && <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: color }} aria-hidden="true" />}
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">{subject}</p>
        </div>
        <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
          <h1 className="font-serif text-3xl font-bold leading-tight text-foreground md:text-4xl [text-wrap:balance]">
            {title}
          </h1>
          <div className="notes-no-print flex flex-wrap items-center gap-2">
            <Link
              href={`/notes/admin/${slug}/add`}
              className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              <Plus size={13} aria-hidden="true" />
              Add Chapter
            </Link>
            <Link
              href={`/notes/admin/${slug}`}
              className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary hover:text-primary"
            >
              <Settings size={13} aria-hidden="true" />
              Manage
            </Link>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary hover:text-primary"
              title="Print or save this book as PDF"
            >
              <Printer size={13} aria-hidden="true" />
              Print / Save PDF
            </button>
          </div>
        </div>
        {description && (
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground [text-wrap:pretty]">{description}</p>
        )}
        <p className="mt-4 text-xs text-muted-foreground">
          {sections.length} chapter{sections.length !== 1 ? "s" : ""}
        </p>
      </header>

      {sections.length > 1 && (
        <div className="notes-no-print sticky top-14 z-40 -mx-4 border-b border-border bg-background/95 px-4 py-2 backdrop-blur-sm md:-mx-6 md:px-6 lg:hidden">
          <button
            type="button"
            onClick={() => setTocOpen((o) => !o)}
            className="inline-flex items-center gap-2 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
            aria-expanded={tocOpen}
            aria-controls="mobile-toc"
          >
            {tocOpen ? <X size={14} aria-hidden="true" /> : <List size={14} aria-hidden="true" />}
            Chapters
          </button>
          {tocOpen && (
            <div id="mobile-toc" className="mt-2 max-h-72 overflow-y-auto border-t border-border pb-1 pt-2">
              {toc}
            </div>
          )}
        </div>
      )}

      <div className="flex gap-10 pt-8 lg:pt-10">
        {sections.length > 1 && (
          <aside className="notes-no-print hidden w-56 shrink-0 lg:block">
            <div className="sticky top-24">
              <p className="mb-3 px-2.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Chapters
              </p>
              <div className="max-h-[calc(100vh-10rem)] overflow-y-auto">{toc}</div>
            </div>
          </aside>
        )}

        <div className="min-w-0 flex-1">
          {sections.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border px-6 py-16 text-center">
              <p className="text-sm text-muted-foreground">This book has no chapters yet.</p>
              <Link
                href={`/notes/admin/${slug}/add`}
                className="notes-no-print mt-4 inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
              >
                <Plus size={14} aria-hidden="true" />
                Add First Chapter
              </Link>
            </div>
          ) : (
            sections.map((s, i) => (
              <section
                key={s.pageNumber}
                id={`chapter-${s.pageNumber}`}
                aria-labelledby={`chapter-${s.pageNumber}-title`}
                className={`scroll-mt-28 ${i > 0 ? "mt-12 border-t border-border pt-10" : ""}`}
              >
                <div className="notes-no-print mb-3 flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                    Chapter {String(s.pageNumber).padStart(2, "0")}
                    {s.title ? ` — ${s.title}` : ""}
                  </span>
                  <Link
                    href={`/notes/admin/${slug}/edit/${s.pageNumber}`}
                    className="inline-flex items-center gap-1 rounded border border-border px-2 py-0.5 text-[11px] text-muted-foreground transition-colors hover:border-primary hover:text-primary"
                  >
                    <Pencil size={11} aria-hidden="true" />
                    Edit
                  </Link>
                </div>
                <h2 id={`chapter-${s.pageNumber}-title`} className="sr-only">
                  {s.title || `Chapter ${s.pageNumber}`}
                </h2>
                {s.content}
              </section>
            ))
          )}

          {sections.length > 1 && (
            <div className="notes-no-print mt-14 flex justify-center border-t border-border pt-8">
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border px-4 py-2 text-xs text-muted-foreground transition-colors hover:border-primary hover:text-primary"
              >
                <ArrowUp size={13} aria-hidden="true" />
                Back to top
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
