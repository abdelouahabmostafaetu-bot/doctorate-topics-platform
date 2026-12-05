"use client";

import { type ChangeEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, ImagePlus, Link2, Loader2, Pin, Sparkles, Upload, X } from "lucide-react";
import { BookCover } from "@/components/notes/book-cover";
import { NOTEBOOK_COLORS } from "@/lib/notes-colors";

type SaveState = "idle" | "saving" | "done" | "error";
type CoverMode = "generated" | "url" | "upload";

const SUBJECT_PRESETS = [
  "Algebra",
  "Group Theory",
  "Real Analysis",
  "Functional Analysis",
  "Topology",
  "Dynamical Systems",
  "Probability",
];

const STARTER_TEMPLATES = [
  { id: "blank", label: "Blank chapter", hint: "Clean heading ready for writing" },
  { id: "resume", label: "Course Résumé", hint: "Definitions, Main Theorems & Examples" },
  { id: "theorems", label: "Theorem & Proof", hint: "Structured Theorem / Lemma / Proof blocks" },
  { id: "research", label: "Research Notes", hint: "Motivation, Key Ideas & Open Questions" },
] as const;

const inputClass =
  "w-full rounded-md border border-border bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground outline-none focus:border-primary transition-colors duration-150";
const labelClass = "mb-1 block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground";

export default function CreateNotebookPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("Mathematics");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState<string>(NOTEBOOK_COLORS[0].value);
  const [isPinned, setIsPinned] = useState(false);

  // خيارات الغلاف (مولّد تلقائيًا أو رابط صورة أو رفع صورة)
  const [coverMode, setCoverMode] = useState<CoverMode>("generated");
  const [coverUrl, setCoverUrl] = useState("");
  const [uploadingCover, setUploadingCover] = useState(false);

  // إعداد الفصل الأول تلقائيًا
  const [firstChapterTitle, setFirstChapterTitle] = useState("Introduction");
  const [template, setTemplate] = useState<string>("blank");
  const [openEditorAfter, setOpenEditorAfter] = useState(true);

  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const handleCoverUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCover(true);
    setErrorMsg("");

    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("kind", "cover");

      const res = await fetch("/api/notebooks/upload", { method: "POST", body: fd });
      const data = (await res.json().catch(() => null)) as { success?: boolean; url?: string; error?: string } | null;
      if (!res.ok || !data?.success || !data.url) {
        throw new Error(data?.error || "Failed to upload cover image.");
      }
      setCoverUrl(data.url);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Cover upload failed.");
    } finally {
      setUploadingCover(false);
      e.target.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMsg("Notebook title is required.");
      return;
    }

    const effectiveCoverUrl = coverMode === "generated" ? "" : coverUrl.trim();

    setSaveState("saving");
    setErrorMsg("");

    try {
      const res = await fetch("/api/notebooks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          subject: subject.trim() || "Mathematics",
          description: description.trim(),
          color,
          coverUrl: effectiveCoverUrl,
          isPinned,
          firstChapterTitle: firstChapterTitle.trim() || "Chapter 1",
          template,
        }),
      });
      const data = (await res.json()) as {
        success?: boolean;
        error?: string;
        data?: { slug?: string; firstChapterNumber?: number };
      };
      if (!res.ok || !data.success || !data.data?.slug) {
        throw new Error(data.error ?? "Failed to create notebook.");
      }

      const slug = data.data.slug;
      const chNum = data.data.firstChapterNumber ?? 1;
      setSaveState("done");
      setTimeout(() => {
        router.push(openEditorAfter ? `/notes/admin/${slug}/edit/${chNum}` : `/notes/notebook/${slug}`);
      }, 450);
    } catch (err) {
      setSaveState("error");
      setErrorMsg(err instanceof Error ? err.message : "Something went wrong.");
    }
  };

  const previewCoverUrl = coverMode !== "generated" && coverUrl.trim() ? coverUrl.trim() : "";

  return (
    <div className="min-h-screen pb-16 pt-7">
      <div className="mx-auto max-w-3xl px-4 md:px-6">
        <div className="mb-6 border-b border-border pb-4">
          <Link
            href="/notes"
            className="mb-2 inline-flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-primary"
          >
            <ArrowLeft size={12} /> Back to Notebooks
          </Link>
          <h1 className="font-serif text-2xl font-bold text-foreground">New Notebook</h1>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Creates your notebook and automatically sets up Chapter 1 so you can start writing immediately.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="grid gap-7 md:grid-cols-[1fr_170px]">
          <div className="space-y-5">
            {/* العنوان والتخصص */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Notebook Title *</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Théorie des groupes"
                  className={inputClass}
                  required
                />
              </div>
              <div>
                <label className={labelClass}>Subject</label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g. Algebra"
                  className={inputClass}
                />
              </div>
            </div>

            {/* اختصارات سريعة للتخصص */}
            <div className="flex flex-wrap gap-1.5">
              {SUBJECT_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setSubject(preset)}
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] transition-colors ${
                    subject === preset
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border text-muted-foreground hover:border-primary/50 hover:text-foreground"
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>

            <div>
              <label className={labelClass}>
                Short Description <span className="font-normal normal-case">(optional)</span>
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief summary of topics covered in this notebook…"
                rows={2}
                className={`${inputClass} resize-none`}
              />
            </div>

            {/* الفصل الأول التلقائي */}
            <div className="rounded-lg border border-border bg-muted/35 p-3.5 space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                <Sparkles size={13} className="text-primary" />
                First Chapter (created automatically)
              </div>

              <div>
                <label className={labelClass}>Chapter 1 Name *</label>
                <input
                  type="text"
                  value={firstChapterTitle}
                  onChange={(e) => setFirstChapterTitle(e.target.value)}
                  placeholder="e.g. 1. Définitions et sous-groupes"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Chapter Starter Layout</label>
                <div className="grid grid-cols-2 gap-1.5">
                  {STARTER_TEMPLATES.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTemplate(t.id)}
                      className={`rounded-md border p-2 text-left transition-colors ${
                        template === t.id
                          ? "border-primary bg-primary/10 text-foreground"
                          : "border-border bg-background text-muted-foreground hover:border-primary/40"
                      }`}
                    >
                      <p className="text-[11px] font-semibold text-foreground">{t.label}</p>
                      <p className="text-[10px] text-muted-foreground line-clamp-1">{t.hint}</p>
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex cursor-pointer items-center gap-2 pt-0.5 text-xs text-muted-foreground">
                <input
                  type="checkbox"
                  checked={openEditorAfter}
                  onChange={(e) => setOpenEditorAfter(e.target.checked)}
                  className="rounded border-border"
                />
                Open Chapter 1 editor immediately after creating
              </label>
            </div>

            {/* إعدادات الغلاف (توليد لوني أو رابط أو رفع صورة) */}
            <div className="rounded-lg border border-border p-3.5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className={labelClass + " !mb-0"}>Notebook Cover (optional image)</span>
                <div className="flex items-center gap-1 rounded-md bg-muted p-0.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setCoverMode("generated")}
                    className={`rounded px-2 py-0.5 transition ${
                      coverMode === "generated" ? "bg-background font-semibold text-foreground shadow-sm" : "text-muted-foreground"
                    }`}
                  >
                    Auto Cover
                  </button>
                  <button
                    type="button"
                    onClick={() => setCoverMode("url")}
                    className={`inline-flex items-center gap-1 rounded px-2 py-0.5 transition ${
                      coverMode === "url" ? "bg-background font-semibold text-foreground shadow-sm" : "text-muted-foreground"
                    }`}
                  >
                    <Link2 size={10} /> Link
                  </button>
                  <button
                    type="button"
                    onClick={() => setCoverMode("upload")}
                    className={`inline-flex items-center gap-1 rounded px-2 py-0.5 transition ${
                      coverMode === "upload" ? "bg-background font-semibold text-foreground shadow-sm" : "text-muted-foreground"
                    }`}
                  >
                    <Upload size={10} /> Upload
                  </button>
                </div>
              </div>

              {coverMode === "generated" && (
                <div className="flex flex-wrap items-center gap-2">
                  {NOTEBOOK_COLORS.map((c) => (
                    <button
                      key={c.value}
                      type="button"
                      onClick={() => setColor(c.value)}
                      title={c.name}
                      className="relative h-6 w-6 rounded transition-transform hover:scale-110"
                      style={{ backgroundColor: c.value }}
                    >
                      {color === c.value && (
                        <span className="absolute inset-0 flex items-center justify-center text-[10px] text-white">✓</span>
                      )}
                    </button>
                  ))}
                </div>
              )}

              {coverMode === "url" && (
                <div className="flex items-center gap-1.5">
                  <input
                    type="url"
                    value={coverUrl}
                    onChange={(e) => setCoverUrl(e.target.value)}
                    placeholder="https://example.com/book-cover.jpg"
                    className={inputClass}
                  />
                  {coverUrl && (
                    <button
                      type="button"
                      onClick={() => setCoverUrl("")}
                      className="rounded border border-border p-2 text-muted-foreground hover:text-foreground"
                      title="Clear URL"
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>
              )}

              {coverMode === "upload" && (
                <div className="space-y-2">
                  <label className="flex cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-border bg-muted/30 px-3 py-3 text-xs text-muted-foreground transition hover:border-primary hover:text-foreground">
                    {uploadingCover ? (
                      <>
                        <Loader2 size={13} className="animate-spin" /> Uploading cover…
                      </>
                    ) : (
                      <>
                        <ImagePlus size={14} /> Choose cover image (JPG, PNG, WEBP — max 5 MB)
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      onChange={handleCoverUpload}
                      disabled={uploadingCover}
                      className="hidden"
                    />
                  </label>
                  {coverUrl && (
                    <div className="flex items-center justify-between rounded bg-muted px-2.5 py-1 text-[11px] text-muted-foreground">
                      <span className="truncate">{coverUrl}</span>
                      <button type="button" onClick={() => setCoverUrl("")} className="ml-2 text-red-400 hover:underline">
                        Remove
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* خيار تثبيت الدفتر في الأعلى */}
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
              <input
                type="checkbox"
                checked={isPinned}
                onChange={(e) => setIsPinned(e.target.checked)}
                className="rounded border-border"
              />
              <Pin size={12} className="text-amber-500" />
              Pin this notebook to the top of My Notebooks
            </label>

            {saveState === "error" && errorMsg && (
              <p className="rounded-md border border-red-500/30 bg-red-950/15 px-3 py-2 text-xs text-red-300">
                {errorMsg}
              </p>
            )}

            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="submit"
                disabled={saveState === "saving" || saveState === "done" || uploadingCover}
                className="inline-flex h-8 items-center gap-1.5 rounded-md bg-primary px-4 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                {saveState === "saving" ? (
                  <>
                    <Loader2 size={13} className="animate-spin" /> Creating…
                  </>
                ) : saveState === "done" ? (
                  <>
                    <CheckCircle2 size={13} /> Created!
                  </>
                ) : (
                  "Create Notebook"
                )}
              </button>
              <Link
                href="/notes"
                className="inline-flex h-8 items-center rounded-md border border-border px-3.5 text-xs text-muted-foreground transition-colors hover:border-primary hover:text-primary"
              >
                Cancel
              </Link>
            </div>
          </div>

          {/* معاينة حية مصغّرة لغلاف الدفتر */}
          <div className="mx-auto w-36 md:mx-0 md:w-full">
            <p className={labelClass}>Cover Preview</p>
            <div className="relative aspect-[3/4] w-full overflow-hidden rounded-r-md rounded-l-sm shadow-md ring-1 ring-black/10">
              {previewCoverUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={previewCoverUrl} alt="Cover preview" className="h-full w-full object-cover" />
              ) : (
                <BookCover seed={title || "notebook"} label={subject || "M"} color={color} />
              )}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent px-2.5 pb-2.5 pt-8">
                <p className="line-clamp-2 text-[12px] font-semibold leading-snug text-white drop-shadow">
                  {title || "Notebook Title"}
                </p>
                <p className="mt-0.5 truncate text-[9px] text-white/75">
                  Ch 1: {firstChapterTitle || "Chapter 1"}
                </p>
              </div>
            </div>
            <p className="mt-1.5 truncate text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              {subject || "Mathematics"}
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
