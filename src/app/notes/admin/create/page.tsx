"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Loader2 } from "lucide-react";
import { InstructionBox } from "@/components/notes/instruction-box";
import { NOTEBOOK_COLORS } from "@/lib/notes-colors";

type SaveState = "idle" | "saving" | "done" | "error";

const inputClass =
  "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary transition-colors duration-150";
const labelClass = "mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground";

export default function CreateNotebookPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("Mathematics");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState<string>(NOTEBOOK_COLORS[0].value);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMsg("Title is required.");
      return;
    }

    setSaveState("saving");
    setErrorMsg("");

    try {
      const res = await fetch("/api/notebooks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: title.trim(), subject, description, color }),
      });
      const data = (await res.json()) as { success?: boolean; error?: string; data?: { slug?: string } };
      if (!res.ok || !data.success) throw new Error(data.error ?? "Failed to create book.");

      setSaveState("done");
      setTimeout(() => router.push(`/notes/admin/${data.data?.slug ?? ""}`), 800);
    } catch (err) {
      setSaveState("error");
      setErrorMsg(err instanceof Error ? err.message : "Something went wrong.");
    }
  };

  return (
    <div className="min-h-screen pb-20 pt-8">
      <div className="mx-auto max-w-xl px-4 md:px-6">
        <div className="mb-8 border-b border-border pb-6">
          <Link href="/notes/admin" className="mb-4 inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-primary">
            <ArrowLeft size={13} /> Back
          </Link>
          <h1 className="font-serif text-2xl font-bold text-foreground">Create Book</h1>
        </div>

        <InstructionBox
          title="Creating a Research Book"
          storageKey="nb-create-instructions"
          items={[
            'Give your book a clear title (e.g., "Real Analysis — Year 1")',
            "Choose a subject area to keep your books organized",
            "Add a short description of what this book covers",
            "Pick a cover color to distinguish your books",
            "After creating, you can add chapters with your theories and theorems",
          ]}
        />

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className={labelClass}>Title *</label>
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Real Analysis" className={inputClass} required />
          </div>

          <div>
            <label className={labelClass}>Subject</label>
            <input type="text" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="e.g. Mathematics" className={inputClass} />
          </div>

          <div>
            <label className={labelClass}>
              Description <span className="font-normal normal-case">(optional)</span>
            </label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Brief description of this book…" rows={2} className={`${inputClass} resize-none`} />
          </div>

          <div>
            <label className={labelClass}>Cover Color</label>
            <div className="mt-1 flex flex-wrap gap-2">
              {NOTEBOOK_COLORS.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => setColor(c.value)}
                  title={c.name}
                  className="relative h-8 w-8 rounded-md transition-transform hover:scale-110"
                  style={{ backgroundColor: c.value }}
                >
                  {color === c.value && <span className="absolute inset-0 flex items-center justify-center text-xs text-white">✓</span>}
                </button>
              ))}
            </div>
            <p className="mt-1.5 text-[10px] text-muted-foreground">
              Selected: {NOTEBOOK_COLORS.find((c) => c.value === color)?.name ?? color}
            </p>
          </div>

          <div className="overflow-hidden rounded-xl border border-border">
            <div className="h-1.5 w-full" style={{ backgroundColor: color }} />
            <div className="p-4">
              <p className="text-[9px] uppercase tracking-wider text-muted-foreground">{subject || "Subject"}</p>
              <p className="mt-1 font-serif text-base font-semibold text-foreground">{title || "Book Title"}</p>
              {description && <p className="mt-1 text-xs text-muted-foreground">{description}</p>}
              <p className="mt-3 text-[10px] text-muted-foreground">0 chapters</p>
            </div>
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
                  <Loader2 size={14} className="animate-spin" /> Creating…
                </>
              ) : saveState === "done" ? (
                <>
                  <CheckCircle2 size={14} /> Created!
                </>
              ) : (
                "Create Book"
              )}
            </button>
            <Link href="/notes/admin" className="rounded-lg border border-border px-5 py-2.5 text-sm text-muted-foreground transition-colors hover:border-primary hover:text-primary">
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
