"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Loader2 } from "lucide-react";
import { MarkdownEditor } from "@/components/notes/markdown-editor";
import { InstructionBox } from "@/components/notes/instruction-box";

type SaveState = "idle" | "saving" | "done" | "error";

const inputClass =
  "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary transition-colors duration-150";
const labelClass = "mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground";

export default function EditNotebookChapterPage() {
  const router = useRouter();
  const params = useParams<{ slug: string; pageNumber: string }>();
  const { slug, pageNumber } = params;

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [loadState, setLoadState] = useState<"loading" | "ready" | "error">("loading");
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    fetch(`/api/notebooks/${slug}/pages/${pageNumber}`)
      .then((r) => r.json())
      .then((d: { success?: boolean; data?: { title?: string; content?: string } }) => {
        if (d.success && d.data) {
          setTitle(d.data.title ?? "");
          setContent(d.data.content ?? "");
          setLoadState("ready");
        } else {
          setLoadState("error");
        }
      })
      .catch(() => setLoadState("error"));
  }, [slug, pageNumber]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) {
      setErrorMsg("Content is required.");
      return;
    }

    setSaveState("saving");
    setErrorMsg("");

    try {
      const res = await fetch(`/api/notebooks/${slug}/pages/${pageNumber}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: title.trim(), content: content.trim() }),
      });
      const data = (await res.json()) as { success?: boolean; error?: string };
      if (!res.ok || !data.success) throw new Error(data.error ?? "Failed to update chapter.");

      setSaveState("done");
      setTimeout(() => router.push(`/notes/admin/${slug}`), 800);
    } catch (err) {
      setSaveState("error");
      setErrorMsg(err instanceof Error ? err.message : "Something went wrong.");
    }
  };

  return (
    <div className="min-h-screen pb-20 pt-8">
      <div className="mx-auto max-w-3xl px-4 md:px-6">
        <div className="mb-8 border-b border-border pb-6">
          <Link href={`/notes/admin/${slug}`} className="mb-4 inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-primary">
            <ArrowLeft size={13} /> Back
          </Link>
          <h1 className="font-serif text-2xl font-bold text-foreground">Edit Chapter {pageNumber}</h1>
        </div>

        {loadState === "loading" && (
          <div className="flex items-center gap-2 py-10 text-sm text-muted-foreground">
            <Loader2 size={14} className="animate-spin" /> Loading chapter…
          </div>
        )}

        {loadState === "error" && <p className="py-8 text-sm text-red-400">Could not load chapter data.</p>}

        <InstructionBox
          title="Editing Your Research Chapter"
          storageKey="nb-edit-page-instructions"
          items={[
            "Review and refine your mathematical arguments",
            "LaTeX: $\\sum_{n=1}^{\\infty}$ inline, $$\\lim_{x\\to 0}$$ display",
            "Use --- for horizontal rules between sections",
            "Preview your changes before saving",
          ]}
        />

        {loadState === "ready" && (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className={labelClass}>
                Chapter Title <span className="font-normal normal-case">(optional)</span>
              </label>
              <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Continuity and Limits" className={inputClass} />
            </div>

            <div>
              <label className={labelClass}>Content *</label>
              <MarkdownEditor value={content} onChange={setContent} placeholder="Edit chapter content…" />
            </div>

            {saveState === "error" && errorMsg && (
              <p className="rounded-lg border border-red-500/30 bg-red-950/15 px-4 py-2.5 text-sm text-red-300">{errorMsg}</p>
            )}

            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                disabled={saveState === "saving" || saveState === "done"}
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                {saveState === "saving" ? (
                  <>
                    <Loader2 size={14} className="animate-spin" /> Saving…
                  </>
                ) : saveState === "done" ? (
                  <>
                    <CheckCircle2 size={14} /> Saved!
                  </>
                ) : (
                  "Save Changes"
                )}
              </button>
              <Link href={`/notes/admin/${slug}`} className="rounded-lg border border-border px-5 py-2.5 text-sm text-muted-foreground transition-colors hover:border-primary hover:text-primary">
                Cancel
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
