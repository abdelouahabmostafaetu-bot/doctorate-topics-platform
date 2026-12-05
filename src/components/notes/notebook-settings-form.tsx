"use client";

import { type ChangeEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ImagePlus, Link2, Loader2, Pin, Upload, X } from "lucide-react";
import { BookCover } from "@/components/notes/book-cover";
import { NOTEBOOK_COLORS } from "@/lib/notes-colors";

type Props = {
  slug: string;
  initialTitle: string;
  initialSubject: string;
  initialDescription: string;
  initialColor: string;
  initialCoverUrl: string | null;
  initialPinned: boolean;
};

const inputClass =
  "w-full rounded-md border border-border bg-background px-2.5 py-1.5 text-xs text-foreground placeholder:text-muted-foreground outline-none focus:border-primary transition-colors";
const labelClass = "mb-1 block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground";

export function NotebookSettingsForm({
  slug,
  initialTitle,
  initialSubject,
  initialDescription,
  initialColor,
  initialCoverUrl,
  initialPinned,
}: Props) {
  const router = useRouter();
  const [title, setTitle] = useState(initialTitle);
  const [subject, setSubject] = useState(initialSubject);
  const [description, setDescription] = useState(initialDescription);
  const [color, setColor] = useState(initialColor);
  const [coverUrl, setCoverUrl] = useState(initialCoverUrl ?? "");
  const [isPinned, setIsPinned] = useState(initialPinned);
  const [coverTab, setCoverTab] = useState<"generated" | "url" | "upload">(
    initialCoverUrl ? "url" : "generated",
  );
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const handleUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("kind", "cover");
      const res = await fetch("/api/notebooks/upload", { method: "POST", body: fd });
      const data = (await res.json().catch(() => null)) as { success?: boolean; url?: string; error?: string } | null;
      if (!res.ok || !data?.success || !data.url) throw new Error(data?.error || "Upload failed");
      setCoverUrl(data.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Title is required.");
      return;
    }
    setSaving(true);
    setSaved(false);
    setError("");

    try {
      const res = await fetch(`/api/notebooks/${slug}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          subject: subject.trim() || "Mathematics",
          description: description.trim(),
          color,
          coverUrl: coverTab === "generated" ? "" : coverUrl.trim(),
          isPinned,
        }),
      });
      const data = (await res.json()) as { success?: boolean; error?: string };
      if (!res.ok || !data.success) throw new Error(data.error || "Failed to save settings");
      setSaved(true);
      router.refresh();
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const previewCover = coverTab !== "generated" && coverUrl.trim() ? coverUrl.trim() : "";

  return (
    <form onSubmit={handleSave} className="mb-8 rounded-xl border border-border bg-card p-4">
      <div className="grid gap-5 sm:grid-cols-[1fr_110px]">
        <div className="space-y-3">
          <div className="grid gap-2.5 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Notebook Title</label>
              <input value={title} onChange={(e) => setTitle(e.target.value)} className={inputClass} required />
            </div>
            <div>
              <label className={labelClass}>Subject</label>
              <input value={subject} onChange={(e) => setSubject(e.target.value)} className={inputClass} />
            </div>
          </div>

          <div>
            <label className={labelClass}>Description</label>
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional description…"
              className={inputClass}
            />
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className={labelClass + " !mb-0"}>Cover</span>
              <div className="flex items-center gap-1 rounded bg-muted p-0.5 text-[10px]">
                <button
                  type="button"
                  onClick={() => setCoverTab("generated")}
                  className={`rounded px-2 py-0.5 ${coverTab === "generated" ? "bg-background font-semibold text-foreground shadow-sm" : "text-muted-foreground"}`}
                >
                  Auto Color
                </button>
                <button
                  type="button"
                  onClick={() => setCoverTab("url")}
                  className={`inline-flex items-center gap-1 rounded px-2 py-0.5 ${coverTab === "url" ? "bg-background font-semibold text-foreground shadow-sm" : "text-muted-foreground"}`}
                >
                  <Link2 size={10} /> Link
                </button>
                <button
                  type="button"
                  onClick={() => setCoverTab("upload")}
                  className={`inline-flex items-center gap-1 rounded px-2 py-0.5 ${coverTab === "upload" ? "bg-background font-semibold text-foreground shadow-sm" : "text-muted-foreground"}`}
                >
                  <Upload size={10} /> Upload
                </button>
              </div>
            </div>

            {coverTab === "generated" && (
              <div className="flex flex-wrap gap-1.5">
                {NOTEBOOK_COLORS.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => setColor(c.value)}
                    title={c.name}
                    className="relative h-5 w-5 rounded transition-transform hover:scale-110"
                    style={{ backgroundColor: c.value }}
                  >
                    {color === c.value && (
                      <span className="absolute inset-0 flex items-center justify-center text-[9px] text-white">✓</span>
                    )}
                  </button>
                ))}
              </div>
            )}

            {coverTab === "url" && (
              <div className="flex items-center gap-1.5">
                <input
                  type="url"
                  value={coverUrl}
                  onChange={(e) => setCoverUrl(e.target.value)}
                  placeholder="https://example.com/cover.jpg"
                  className={inputClass}
                />
                {coverUrl && (
                  <button
                    type="button"
                    onClick={() => setCoverUrl("")}
                    className="rounded border border-border p-1.5 text-muted-foreground hover:text-foreground"
                  >
                    <X size={12} />
                  </button>
                )}
              </div>
            )}

            {coverTab === "upload" && (
              <div className="flex items-center gap-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-dashed border-border px-3 py-1.5 text-xs text-muted-foreground hover:border-primary hover:text-foreground">
                  {uploading ? <Loader2 size={12} className="animate-spin" /> : <ImagePlus size={12} />}
                  {uploading ? "Uploading…" : "Upload cover image"}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={handleUpload}
                    disabled={uploading}
                    className="hidden"
                  />
                </label>
                {coverUrl && (
                  <button type="button" onClick={() => setCoverUrl("")} className="text-[11px] text-red-400 hover:underline">
                    Clear image
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-muted-foreground">
              <input
                type="checkbox"
                checked={isPinned}
                onChange={(e) => setIsPinned(e.target.checked)}
                className="rounded border-border"
              />
              <Pin size={11} className="text-amber-500" />
              Pin to top
            </label>

            <button
              type="submit"
              disabled={saving || uploading}
              className="inline-flex h-7 items-center gap-1.5 rounded-md bg-primary px-3 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {saving ? <Loader2 size={12} className="animate-spin" /> : saved ? <Check size={12} /> : null}
              {saving ? "Saving…" : saved ? "Saved" : "Save Notebook"}
            </button>
          </div>

          {error && <p className="text-xs text-red-400">{error}</p>}
        </div>

        <div className="hidden sm:block">
          <p className={labelClass}>Cover</p>
          <div className="relative aspect-[3/4] w-full overflow-hidden rounded-r-md rounded-l-sm shadow ring-1 ring-black/10">
            {previewCover ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={previewCover} alt={title} className="h-full w-full object-cover" />
            ) : (
              <BookCover seed={slug} label={subject} color={color} />
            )}
          </div>
        </div>
      </div>
    </form>
  );
}
