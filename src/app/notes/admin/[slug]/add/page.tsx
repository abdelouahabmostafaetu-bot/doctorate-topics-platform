"use client";

import { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Loader2 } from "lucide-react";
import { MarkdownEditor } from "@/components/notes/markdown-editor";
import { InstructionBox } from "@/components/notes/instruction-box";

type SaveState = "idle" | "saving" | "done" | "error";

const inputClass =
  "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary transition-colors duration-150";
const labelClass = "mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground";

export default function AddNotebookChapterPage() {
  const router = useRouter();
  const params = useParams<{ slug: string }>();
  const slug = params.slug;

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) {
      setErrorMsg("Content is required.");
      return;
    }

    setSaveState("saving");
    setErrorMsg("");

    try {
      const res = await fetch(`/api/notebooks/${slug}/pages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: title.trim(), content: content.trim() }),
      });
      const data = (await res.json()) as { success?: boolean; error?: string };
      if (!res.ok || !data.success) throw new Error(data.error ?? "Failed to add chapter.");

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
          <h1 className="font-serif text-2xl font-bold text-foreground">Add Chapter</h1>
          <p className="mt-1 text-xs text-muted-foreground">Chapter number will be assigned automatically.</p>
        </div>

        <InstructionBox
          title="Writing Tips for Your Research"
          storageKey="nb-add-page-instructions"
          items={[
            "Use Markdown for formatting — **bold**, *italic*, ## headings",
            "LaTeX is fully supported: $f(x)=x^2$ inline, $$\\int_a^b f(x)dx$$ display",
            "Document your theorems, lemmas, definitions and proofs clearly",
            "Add references with > blockquote formatting",
            "Insert images to illustrate your ideas and diagrams",
            "Each chapter appears as a separate chapter in your research book",
          ]}
        />

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className={labelClass}>
              Chapter Title <span className="font-normal normal-case">(optional)</span>
            </label>
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Introduction to Limits" className={inputClass} />
          </div>

          <div>
            <label className={labelClass}>Content *</label>
            <MarkdownEditor
              value={content}
              onChange={setContent}
              placeholder={"Write the chapter content using Markdown.\n\nLaTeX is fully supported:\n- Inline: $f(x) = x^2$\n- Display: $$\\int_a^b f(x)\\,dx$$"}
            />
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
                "Add Chapter"
              )}
            </button>
            <Link href={`/notes/admin/${slug}`} className="rounded-lg border border-border px-5 py-2.5 text-sm text-muted-foreground transition-colors hover:border-primary hover:text-primary">
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
