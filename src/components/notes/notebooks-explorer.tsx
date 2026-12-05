"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { BookOpen, Plus, Settings } from "lucide-react";
import { BookCover } from "@/components/notes/book-cover";

export type NotebookSummary = {
  id: string;
  slug: string;
  title: string;
  subject: string;
  description: string;
  color: string;
  pageCount: number;
  createdAt: string;
};

type SortKey = "newest" | "oldest" | "title" | "chapters";

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: "newest", label: "Newest" },
  { key: "oldest", label: "Oldest" },
  { key: "title", label: "Title A–Z" },
  { key: "chapters", label: "Most chapters" },
];

function normalizeSubject(subject: string | undefined | null): string {
  const trimmed = (subject ?? "").trim();
  return trimmed || "General";
}

function BookCard({ notebook }: { notebook: NotebookSummary }) {
  const subject = normalizeSubject(notebook.subject);
  return (
    <Link
      href={`/notes/notebook/${notebook.slug}`}
      className="group flex flex-col focus-visible:outline-none"
      title={notebook.description || notebook.title}
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-r-md rounded-l-sm shadow-md ring-1 ring-black/10 transition duration-200 ease-out group-hover:-translate-y-1 group-hover:shadow-xl group-focus-visible:ring-2 group-focus-visible:ring-primary motion-reduce:transform-none">
        <BookCover seed={notebook.slug || notebook.id} label={subject} color={notebook.color} />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-2.5 pb-2 pt-8">
          <p className="line-clamp-2 text-[13px] font-semibold leading-snug text-white drop-shadow">
            {notebook.title}
          </p>
        </div>
      </div>
      <div className="mt-2 px-0.5">
        <p className="truncate text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          {subject}
        </p>
        <p className="text-xs text-muted-foreground">
          {notebook.pageCount} chapter{notebook.pageCount !== 1 ? "s" : ""}
        </p>
      </div>
    </Link>
  );
}

export function NotebooksExplorer({ notebooks }: { notebooks: NotebookSummary[] }) {
  const [subject, setSubject] = useState("all");
  const [sort, setSort] = useState<SortKey>("newest");

  const subjects = useMemo(() => {
    const counts = new Map<string, number>();
    for (const nb of notebooks) {
      const key = normalizeSubject(nb.subject);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return Array.from(counts.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [notebooks]);

  const visible = useMemo(() => {
    const filtered =
      subject === "all" ? [...notebooks] : notebooks.filter((nb) => normalizeSubject(nb.subject) === subject);
    filtered.sort((a, b) => {
      switch (sort) {
        case "oldest":
          return a.createdAt.localeCompare(b.createdAt);
        case "title":
          return a.title.localeCompare(b.title);
        case "chapters":
          return b.pageCount - a.pageCount || a.title.localeCompare(b.title);
        default:
          return b.createdAt.localeCompare(a.createdAt);
      }
    });
    return filtered;
  }, [notebooks, subject, sort]);

  const chipClass = (active: boolean) =>
    `inline-flex min-h-[32px] items-center rounded-full border px-3 text-xs font-medium transition-colors ${
      active
        ? "border-primary bg-primary text-primary-foreground"
        : "border-border text-muted-foreground hover:border-primary/50 hover:text-foreground"
    }`;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 md:py-12">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
        <div className="max-w-2xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Research Journal
          </p>
          <h1 className="mt-2 font-serif text-3xl font-bold text-foreground sm:text-4xl">My Notebooks</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Theories, theorems, definitions, and observations from ongoing research in mathematics.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Link
            href="/notes/admin/create"
            className="inline-flex min-h-[40px] items-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            New notebook
          </Link>
          <Link
            href="/notes/admin"
            aria-label="Manage notebooks"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-border px-3 text-sm font-medium text-muted-foreground transition-colors hover:border-primary hover:text-primary"
          >
            <Settings className="h-4 w-4" aria-hidden="true" />
            Manage
          </Link>
        </div>
      </header>

      {notebooks.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {subjects.length > 1 && (
              <>
                <button type="button" onClick={() => setSubject("all")} className={chipClass(subject === "all")}>
                  All ({notebooks.length})
                </button>
                {subjects.map(([name, count]) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => setSubject((prev) => (prev === name ? "all" : name))}
                    className={chipClass(subject === name)}
                  >
                    {name} ({count})
                  </button>
                ))}
              </>
            )}
          </div>
          <label className="flex items-center gap-2 text-xs text-muted-foreground">
            Sort
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              className="rounded-md border border-border bg-background px-2 py-1.5 text-xs text-foreground outline-none focus:border-primary"
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.key} value={o.key}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}

      {notebooks.length === 0 ? (
        <div className="mt-12 flex flex-col items-center justify-center rounded-lg border border-dashed border-border px-6 py-16 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <BookOpen className="h-7 w-7" aria-hidden="true" />
          </span>
          <p className="mt-5 text-sm text-muted-foreground">No notebooks yet.</p>
          <Link
            href="/notes/admin/create"
            className="mt-6 inline-flex min-h-[40px] items-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Create first notebook
          </Link>
        </div>
      ) : visible.length === 0 ? (
        <div className="mt-12 text-center text-sm text-muted-foreground">
          No notebooks match this subject.{" "}
          <button type="button" onClick={() => setSubject("all")} className="text-primary underline">
            Clear filter
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-3 gap-x-4 gap-y-7 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6">
          {visible.map((nb) => (
            <BookCard key={nb.id} notebook={nb} />
          ))}
          {subject === "all" && (
            <Link
              href="/notes/admin/create"
              className="flex aspect-[3/4] flex-col items-center justify-center gap-2 rounded-md border border-dashed border-border p-3 text-xs font-medium text-muted-foreground transition-colors hover:border-primary hover:text-primary"
            >
              <Plus className="h-5 w-5" aria-hidden="true" />
              New
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
