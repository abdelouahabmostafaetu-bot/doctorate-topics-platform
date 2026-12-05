"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { BookOpen, Loader2, Pencil, Pin, Plus, Search, Trash2, X } from "lucide-react";
import { BookCover } from "@/components/notes/book-cover";

export type NotebookSummary = {
  id: string;
  slug: string;
  title: string;
  subject: string;
  description: string;
  color: string;
  coverUrl?: string | null;
  isPinned?: boolean;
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

function BookCard({
  notebook,
  onDeleted,
  onTogglePin,
}: {
  notebook: NotebookSummary;
  onDeleted: (slug: string) => void;
  onTogglePin: (slug: string, nextPinned: boolean) => void;
}) {
  const subject = normalizeSubject(notebook.subject);
  const [imgBroken, setImgBroken] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [pinning, setPinning] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const showCustomCover = Boolean(notebook.coverUrl && !imgBroken);

  const handleConfirmDelete = async () => {
    setDeleting(true);
    setErrorMsg("");
    try {
      const res = await fetch(`/api/notebooks/${notebook.slug}`, { method: "DELETE" });
      const data = (await res.json().catch(() => null)) as { success?: boolean; error?: string } | null;
      if (!res.ok || !data?.success) {
        throw new Error(data?.error || "Delete failed");
      }
      onDeleted(notebook.slug);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Delete failed");
      setDeleting(false);
    }
  };

  const handlePin = async () => {
    if (pinning) return;
    const nextPinned = !notebook.isPinned;
    setPinning(true);
    onTogglePin(notebook.slug, nextPinned);
    try {
      const res = await fetch(`/api/notebooks/${notebook.slug}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPinned: nextPinned }),
      });
      if (!res.ok) onTogglePin(notebook.slug, !nextPinned);
    } catch {
      onTogglePin(notebook.slug, !nextPinned);
    } finally {
      setPinning(false);
    }
  };

  return (
    <div className="group relative flex flex-col">
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-r-md rounded-l-sm shadow-sm ring-1 ring-black/10 transition duration-200 ease-out group-hover:-translate-y-0.5 group-hover:shadow-lg motion-reduce:transform-none">
        <Link
          href={`/notes/notebook/${notebook.slug}`}
          className="block h-full w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          title={notebook.description || notebook.title}
        >
          {showCustomCover ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={notebook.coverUrl ?? ""}
              alt={notebook.title}
              onError={() => setImgBroken(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <BookCover seed={notebook.slug || notebook.id} label={subject} color={notebook.color} />
          )}

          {/* شريط عنوان خفيف أسفل الغلاف */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent px-2.5 pb-6 pt-8">
            <p className="line-clamp-2 text-[12px] font-semibold leading-snug text-white drop-shadow">
              {notebook.title}
            </p>
          </div>
        </Link>

        {/* شارة التثبيت الصغيرة في الزاوية العليا */}
        <button
          type="button"
          onClick={handlePin}
          title={notebook.isPinned ? "Unpin notebook" : "Pin to top"}
          aria-label={notebook.isPinned ? "Unpin notebook" : "Pin notebook"}
          className={`absolute right-1.5 top-1.5 z-10 flex h-5 w-5 items-center justify-center rounded-full backdrop-blur-sm transition ${
            notebook.isPinned
              ? "bg-amber-500/90 text-white shadow-sm"
              : "bg-black/40 text-white/75 opacity-0 hover:bg-black/65 hover:text-white group-hover:opacity-100 focus:opacity-100"
          }`}
        >
          <Pin size={10} className={notebook.isPinned ? "fill-current" : ""} />
        </button>

        {/* أيقونات صغيرة احترافية أسفل الغلاف للتعديل والحذف */}
        <div className="absolute inset-x-1.5 bottom-1.5 z-10 flex items-center justify-between">
          <span className="rounded bg-black/45 px-1.5 py-0.5 text-[9px] font-medium text-white/90 backdrop-blur-sm">
            {notebook.pageCount} ch
          </span>

          <div className="flex items-center gap-1 rounded bg-black/55 px-1 py-0.5 backdrop-blur-sm transition-opacity sm:opacity-85 sm:group-hover:opacity-100">
            <Link
              href={`/notes/admin/${notebook.slug}`}
              title="Edit notebook & chapters"
              aria-label={`Edit ${notebook.title}`}
              className="flex h-4 w-4 items-center justify-center rounded text-white/85 transition-colors hover:bg-white/20 hover:text-white"
            >
              <Pencil size={10} />
            </Link>
            <button
              type="button"
              onClick={() => {
                setErrorMsg("");
                setConfirmDelete(true);
              }}
              title="Delete notebook"
              aria-label={`Delete ${notebook.title}`}
              className="flex h-4 w-4 items-center justify-center rounded text-white/85 transition-colors hover:bg-red-500/80 hover:text-white"
            >
              <Trash2 size={10} />
            </button>
          </div>
        </div>

        {/* نافذة تأكيد الحذف (Yes / No) مباشرة فوق الغلاف */}
        {confirmDelete && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/85 p-3 text-center backdrop-blur-sm">
            <p className="text-[11px] font-semibold leading-snug text-white">
              Delete this notebook?
            </p>
            <p className="mt-0.5 line-clamp-1 text-[10px] text-white/70">
              All {notebook.pageCount} chapter{notebook.pageCount !== 1 ? "s" : ""} will be removed.
            </p>
            {errorMsg && <p className="mt-1 text-[10px] text-red-300">{errorMsg}</p>}
            <div className="mt-2.5 flex items-center gap-1.5">
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="inline-flex h-6 items-center gap-1 rounded bg-red-600 px-2.5 text-[11px] font-semibold text-white transition hover:bg-red-500 disabled:opacity-60"
              >
                {deleting ? <Loader2 size={10} className="animate-spin" /> : null}
                Yes
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => setConfirmDelete(false)}
                className="inline-flex h-6 items-center rounded border border-white/25 bg-white/10 px-2.5 text-[11px] font-medium text-white transition hover:bg-white/20"
              >
                No
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="mt-1.5 px-0.5">
        <p className="truncate text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          {subject}
        </p>
      </div>
    </div>
  );
}

export function NotebooksExplorer({ notebooks: initialNotebooks }: { notebooks: NotebookSummary[] }) {
  const router = useRouter();
  const [items, setItems] = useState<NotebookSummary[]>(initialNotebooks);
  const [subject, setSubject] = useState("all");
  const [sort, setSort] = useState<SortKey>("newest");
  const [search, setSearch] = useState("");

  const handleDeleted = (slug: string) => {
    setItems((prev) => prev.filter((nb) => nb.slug !== slug));
    router.refresh();
  };

  const handleTogglePin = (slug: string, nextPinned: boolean) => {
    setItems((prev) => prev.map((nb) => (nb.slug === slug ? { ...nb, isPinned: nextPinned } : nb)));
  };

  const subjects = useMemo(() => {
    const counts = new Map<string, number>();
    for (const nb of items) {
      const key = normalizeSubject(nb.subject);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return Array.from(counts.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [items]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = items.filter((nb) => {
      if (subject !== "all" && normalizeSubject(nb.subject) !== subject) return false;
      if (!q) return true;
      return (
        nb.title.toLowerCase().includes(q) ||
        nb.subject.toLowerCase().includes(q) ||
        nb.description.toLowerCase().includes(q)
      );
    });

    filtered.sort((a, b) => {
      // الكتب المثبّتة تظهر في المقدمة دائمًا
      const pinDiff = Number(Boolean(b.isPinned)) - Number(Boolean(a.isPinned));
      if (pinDiff !== 0) return pinDiff;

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
  }, [items, subject, sort, search]);

  const chipClass = (active: boolean) =>
    `inline-flex h-6 items-center rounded-full border px-2.5 text-[11px] font-medium transition-colors ${
      active
        ? "border-primary bg-primary text-primary-foreground"
        : "border-border text-muted-foreground hover:border-primary/50 hover:text-foreground"
    }`;

  return (
    <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6 md:py-10">
      <header className="flex items-end justify-between gap-3 border-b border-border pb-4">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Research Journal
          </p>
          <h1 className="mt-1 font-serif text-2xl font-bold text-foreground sm:text-3xl">My Notebooks</h1>
        </div>

        {/* زر وحيد صغير وأنيق لإضافة دفتر جديد (تمت إزالة Manage) */}
        <Link
          href="/notes/admin/create"
          className="inline-flex h-7 shrink-0 items-center gap-1 rounded-md bg-primary px-2.5 text-xs font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-90"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          Add notebook
        </Link>
      </header>

      {items.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {subjects.length > 1 && (
              <>
                <button type="button" onClick={() => setSubject("all")} className={chipClass(subject === "all")}>
                  All ({items.length})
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

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2 top-1/2 h-3 w-3 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter..."
                aria-label="Filter notebooks"
                className="h-7 w-36 rounded-md border border-border bg-background pl-6 pr-6 text-xs text-foreground outline-none transition-all focus:w-48 focus:border-primary"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label="Clear search"
                >
                  <X size={11} />
                </button>
              )}
            </div>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              aria-label="Sort notebooks"
              className="h-7 rounded-md border border-border bg-background px-2 text-xs text-foreground outline-none focus:border-primary"
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.key} value={o.key}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {items.length === 0 ? (
        <div className="mt-10 flex flex-col items-center justify-center rounded-lg border border-dashed border-border px-6 py-14 text-center">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <BookOpen className="h-5 w-5" aria-hidden="true" />
          </span>
          <p className="mt-3 text-xs text-muted-foreground">No notebooks yet.</p>
          <Link
            href="/notes/admin/create"
            className="mt-4 inline-flex h-7 items-center gap-1 rounded-md bg-primary px-2.5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add notebook
          </Link>
        </div>
      ) : visible.length === 0 ? (
        <div className="mt-10 text-center text-xs text-muted-foreground">
          No notebooks match your filter.{" "}
          <button
            type="button"
            onClick={() => {
              setSubject("all");
              setSearch("");
            }}
            className="text-primary underline"
          >
            Reset
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-3 gap-x-3.5 gap-y-6 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7">
          {visible.map((nb) => (
            <BookCard
              key={nb.id}
              notebook={nb}
              onDeleted={handleDeleted}
              onTogglePin={handleTogglePin}
            />
          ))}
        </div>
      )}
    </div>
  );
}
