"use client";

import {
  type ChangeEvent,
  type KeyboardEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  Bold,
  Code2,
  Columns2,
  Eye,
  Heading2,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Loader2,
  Minus,
  Pencil,
  Quote,
  Redo2,
  Undo2,
  Upload,
} from "lucide-react";
import { NotebookMarkdown } from "@/components/notes/notebook-markdown";

type PreviewMode = "write" | "split" | "preview";
type ToastType = "success" | "error" | "info";
type ToastMessage = { id: number; type: ToastType; message: string };

type MarkdownEditorProps = {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  imageAltText?: string;
};

const MATH_BLOCKS = [
  { label: "$x$", title: "Inline math", before: "$", after: "$", fallback: "f(x)" },
  { label: "$$", title: "Display equation", before: "\n$$\n", after: "\n$$\n", fallback: "\\int_a^b f(x)\\,dx" },
  {
    label: "align",
    title: "Aligned equations",
    before: "\n$$\n\\begin{aligned}\n",
    after: "\n\\end{aligned}\n$$\n",
    fallback: "f(x) &= x^2 \\\\\n&= x \\cdot x",
  },
  { label: "Def", title: "Définition", before: "\n> **Définition.**  \n> ", after: "\n", fallback: "Soit $G$ un groupe..." },
  { label: "Thm", title: "Théorème", before: "\n> **Théorème.**  \n> ", after: "\n", fallback: "Soit..." },
  { label: "Prop", title: "Proposition", before: "\n> **Proposition.**  \n> ", after: "\n", fallback: "" },
  { label: "Lem", title: "Lemme", before: "\n> **Lemme.**  \n> ", after: "\n", fallback: "" },
  { label: "Cor", title: "Corollaire", before: "\n> **Corollaire.**  \n> ", after: "\n", fallback: "" },
  { label: "Ex", title: "Exemple", before: "\n> **Exemple.**  \n> ", after: "\n", fallback: "" },
  { label: "Rem", title: "Remarque", before: "\n> **Remarque.**  \n> ", after: "\n", fallback: "" },
  { label: "Att", title: "Attention", before: "\n> **Attention.**  \n> ", after: "\n", fallback: "" },
  { label: "Proof", title: "Démonstration / Preuve", before: "\n> **Preuve.**  \n> ", after: " $\\square$\n", fallback: "" },
  { label: "Exo", title: "Exercice", before: "\n> **Exercice.**  \n> ", after: "\n", fallback: "" },
] as const;

const inputClasses =
  "w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none transition-all duration-150 placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15";

const toolBtn =
  "rounded p-1.5 text-muted-foreground transition-colors hover:bg-background hover:text-foreground disabled:opacity-40";

function createImageMarkdown(url: string, altText: string) {
  return `![${altText.trim() || "Image"}](${url})`;
}

export function MarkdownEditor({
  label,
  value,
  onChange,
  placeholder,
  imageAltText = "Diagram",
}: MarkdownEditorProps) {
  const editorRef = useRef<HTMLTextAreaElement | null>(null);
  const historyRef = useRef<string[]>([value]);
  const historyIndexRef = useRef(0);
  const latestValueRef = useRef(value);
  const toastIdRef = useRef(0);

  const [mode, setMode] = useState<PreviewMode>("write");
  const [isImagePopoverOpen, setIsImagePopoverOpen] = useState(false);
  const [imageTab, setImageTab] = useState<"url" | "upload">("url");
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [imageAltInput, setImageAltInput] = useState(imageAltText);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [historyControls, setHistoryControls] = useState({ canUndo: false, canRedo: false });
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const syncHistoryControls = () => {
    setHistoryControls({
      canUndo: historyIndexRef.current > 0,
      canRedo: historyIndexRef.current < historyRef.current.length - 1,
    });
  };

  useEffect(() => {
    if (latestValueRef.current === value) return;
    latestValueRef.current = value;
    historyRef.current = [value];
    historyIndexRef.current = 0;
    setHistoryControls({ canUndo: false, canRedo: false });
  }, [value]);

  const showToast = useCallback((type: ToastType, message: string) => {
    const id = toastIdRef.current + 1;
    toastIdRef.current = id;
    setToasts((current) => [...current, { id, type, message }]);
    window.setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id));
    }, 4000);
  }, []);

  const pushHistory = (content: string) => {
    const next = historyRef.current.slice(0, historyIndexRef.current + 1);
    if (next[next.length - 1] === content) return;
    next.push(content);
    historyRef.current = next.slice(-150);
    historyIndexRef.current = historyRef.current.length - 1;
    syncHistoryControls();
  };

  const applyEditorContent = (nextContent: string, selectionStart?: number, selectionEnd?: number) => {
    latestValueRef.current = nextContent;
    onChange(nextContent);
    pushHistory(nextContent);
    if (mode === "preview") setMode("write");
    window.requestAnimationFrame(() => {
      const textarea = editorRef.current;
      if (!textarea) return;
      textarea.focus();
      if (typeof selectionStart === "number") {
        textarea.setSelectionRange(selectionStart, selectionEnd ?? selectionStart);
      }
    });
  };

  const insertSnippet = (before: string, after = "", fallback = "") => {
    const textarea = editorRef.current;
    if (!textarea) {
      applyEditorContent(`${value}${before}${fallback}${after}`);
      return;
    }
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = value.slice(start, end) || fallback;
    const nextContent = value.slice(0, start) + before + selectedText + after + value.slice(end);
    const selStart = start + before.length;
    applyEditorContent(nextContent, selStart, selStart + selectedText.length);
  };

  const prefixSelectedLines = (prefix: string, fallback: string) => {
    const textarea = editorRef.current;
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = value.slice(start, end) || fallback;
    const transformed = selectedText
      .split("\n")
      .map((line) => `${prefix}${line}`)
      .join("\n");
    applyEditorContent(value.slice(0, start) + transformed + value.slice(end), start, start + transformed.length);
  };

  const insertBlock = (block: string, selectOffset = 0) => {
    const textarea = editorRef.current;
    if (!textarea) {
      applyEditorContent(`${value}${block}`);
      return;
    }
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const nextContent = value.slice(0, start) + block + value.slice(end);
    const nextSelection = start + block.length - selectOffset;
    applyEditorContent(nextContent, nextSelection, nextSelection);
  };

  const insertImageMarkdown = (url: string, altText: string) => {
    const safeUrl = url.trim();
    if (!safeUrl) {
      showToast("error", "Add an image URL first.");
      return;
    }
    if (safeUrl.startsWith("data:image/")) {
      showToast("error", "Base64 images are not allowed. Upload or paste an URL.");
      return;
    }
    const markdown = `\n${createImageMarkdown(safeUrl, altText)}\n`;
    insertBlock(markdown);
    setImageUrlInput("");
    setImageAltInput(imageAltText);
    setIsImagePopoverOpen(false);
  };

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImg(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("kind", "chapter");
      const res = await fetch("/api/notebooks/upload", { method: "POST", body: fd });
      const data = (await res.json().catch(() => null)) as { success?: boolean; url?: string; error?: string } | null;
      if (!res.ok || !data?.success || !data.url) {
        throw new Error(data?.error || "Failed to upload image.");
      }
      insertImageMarkdown(data.url, imageAltInput);
      showToast("success", "Image uploaded & inserted.");
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploadingImg(false);
      e.target.value = "";
    }
  };

  const handleEditorChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    const next = event.target.value;
    latestValueRef.current = next;
    onChange(next);
    pushHistory(next);
  };

  const moveHistory = (delta: -1 | 1) => {
    const target = historyIndexRef.current + delta;
    if (target < 0 || target > historyRef.current.length - 1) return;
    historyIndexRef.current = target;
    const next = historyRef.current[target] ?? "";
    latestValueRef.current = next;
    onChange(next);
    syncHistoryControls();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Tab") {
      event.preventDefault();
      insertBlock("  ");
      return;
    }
    if (!(event.ctrlKey || event.metaKey)) return;
    const key = event.key.toLowerCase();
    if (key === "b") {
      event.preventDefault();
      insertSnippet("**", "**", "bold text");
    } else if (key === "i") {
      event.preventDefault();
      insertSnippet("*", "*", "italic text");
    } else if (key === "k") {
      event.preventDefault();
      insertSnippet("[", "](url)", "link text");
    }
  };

  const wordCount = value.trim() ? value.trim().split(/\s+/).length : 0;

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] text-muted-foreground">
          {label ? <strong className="mr-2 uppercase">{label}</strong> : null}
          {wordCount} word{wordCount !== 1 ? "s" : ""}
        </span>

        <div className="flex items-center gap-1">
          <button type="button" onClick={() => moveHistory(-1)} disabled={!historyControls.canUndo} className={toolBtn} title="Undo">
            <Undo2 size={14} />
          </button>
          <button type="button" onClick={() => moveHistory(1)} disabled={!historyControls.canRedo} className={toolBtn} title="Redo">
            <Redo2 size={14} />
          </button>

          <div className="ml-1 inline-flex rounded-md border border-border bg-muted p-0.5 text-[11px]">
            <button
              type="button"
              onClick={() => setMode("write")}
              className={`inline-flex items-center gap-1 rounded px-2 py-0.5 ${mode === "write" ? "bg-background font-semibold text-foreground shadow-sm" : "text-muted-foreground"}`}
            >
              <Pencil size={11} /> Write
            </button>
            <button
              type="button"
              onClick={() => setMode("split")}
              className={`hidden items-center gap-1 rounded px-2 py-0.5 md:inline-flex ${mode === "split" ? "bg-background font-semibold text-foreground shadow-sm" : "text-muted-foreground"}`}
            >
              <Columns2 size={11} /> Split
            </button>
            <button
              type="button"
              onClick={() => setMode("preview")}
              className={`inline-flex items-center gap-1 rounded px-2 py-0.5 ${mode === "preview" ? "bg-background font-semibold text-foreground shadow-sm" : "text-muted-foreground"}`}
            >
              <Eye size={11} /> Preview
            </button>
          </div>
        </div>
      </div>

      {/* شريط أدوات التنسيق + اختصارات الرياضيات السريعة */}
      <div className="rounded-t-md border border-border bg-muted p-1.5 space-y-1.5">
        <div className="flex flex-wrap items-center gap-0.5">
          <button type="button" onClick={() => insertSnippet("**", "**", "bold text")} className={toolBtn} title="Bold (Ctrl+B)">
            <Bold size={14} />
          </button>
          <button type="button" onClick={() => insertSnippet("*", "*", "italic text")} className={toolBtn} title="Italic (Ctrl+I)">
            <Italic size={14} />
          </button>
          <button type="button" onClick={() => insertSnippet("[", "](url)", "link text")} className={toolBtn} title="Link (Ctrl+K)">
            <Link2 size={14} />
          </button>
          <button type="button" onClick={() => insertSnippet("`", "`", "code")} className={toolBtn} title="Inline code">
            <Code2 size={14} />
          </button>
          <div className="mx-1 h-4 w-px bg-border" />
          <button type="button" onClick={() => insertSnippet("## ", "", "Section title")} className={toolBtn} title="Heading 2">
            <Heading2 size={14} />
          </button>
          <button type="button" onClick={() => prefixSelectedLines("- ", "List item")} className={toolBtn} title="Bullet list">
            <List size={14} />
          </button>
          <button type="button" onClick={() => prefixSelectedLines("1. ", "List item")} className={toolBtn} title="Numbered list">
            <ListOrdered size={14} />
          </button>
          <button type="button" onClick={() => insertBlock("\n> ", 0)} className={toolBtn} title="Quote">
            <Quote size={14} />
          </button>
          <button type="button" onClick={() => insertBlock("\n---\n", 0)} className={toolBtn} title="Horizontal rule">
            <Minus size={14} />
          </button>
          <div className="relative">
            <button type="button" onClick={() => setIsImagePopoverOpen((o) => !o)} className={toolBtn} title="Insert image (URL or Upload)">
              <ImagePlus size={14} />
            </button>
            {isImagePopoverOpen && (
              <div className="fixed inset-x-3 top-28 z-50 max-h-[calc(100svh-8rem)] space-y-2.5 overflow-y-auto rounded-md border border-border bg-background p-3 shadow-lg sm:absolute sm:inset-auto sm:left-0 sm:top-full sm:mt-1 sm:w-80">
                <div className="flex gap-1 border-b border-border pb-1.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setImageTab("url")}
                    className={`rounded px-2.5 py-1 ${imageTab === "url" ? "bg-primary text-primary-foreground font-semibold" : "text-muted-foreground"}`}
                  >
                    Image URL
                  </button>
                  <button
                    type="button"
                    onClick={() => setImageTab("upload")}
                    className={`inline-flex items-center gap-1 rounded px-2.5 py-1 ${imageTab === "upload" ? "bg-primary text-primary-foreground font-semibold" : "text-muted-foreground"}`}
                  >
                    <Upload size={11} /> Upload
                  </button>
                </div>

                <input
                  value={imageAltInput}
                  onChange={(e) => setImageAltInput(e.target.value)}
                  placeholder="Caption / alt text"
                  className={inputClasses}
                />

                {imageTab === "url" ? (
                  <>
                    <input
                      value={imageUrlInput}
                      onChange={(e) => setImageUrlInput(e.target.value)}
                      placeholder="https://example.com/diagram.png"
                      className={inputClasses}
                    />
                    <button
                      type="button"
                      onClick={() => insertImageMarkdown(imageUrlInput, imageAltInput)}
                      className="w-full rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:opacity-90"
                    >
                      Insert Image
                    </button>
                  </>
                ) : (
                  <label className="flex cursor-pointer items-center justify-center gap-1.5 rounded-md border border-dashed border-border py-3 text-xs text-muted-foreground hover:border-primary hover:text-foreground">
                    {uploadingImg ? <Loader2 size={13} className="animate-spin" /> : <Upload size={13} />}
                    {uploadingImg ? "Uploading…" : "Select image file (max 5 MB)"}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      onChange={handleFileUpload}
                      disabled={uploadingImg}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
            )}
          </div>
        </div>

        {/* قوالب LaTeX والمبرهنات الجاهزة بضغطة واحدة */}
        <div className="flex flex-wrap items-center gap-1 border-t border-border/60 pt-1.5">
          {MATH_BLOCKS.map((b) => (
            <button
              key={b.label}
              type="button"
              onClick={() => insertSnippet(b.before, b.after, b.fallback)}
              title={b.title}
              className="rounded border border-border bg-background px-2 py-0.5 font-mono text-[10px] font-medium text-muted-foreground transition-colors hover:border-primary hover:text-primary"
            >
              {b.label}
            </button>
          ))}
        </div>
      </div>

      {mode === "write" && (
        <textarea
          ref={editorRef}
          value={value}
          onChange={handleEditorChange}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          rows={20}
          dir="auto"
          className={`${inputClasses} resize-y rounded-t-none font-mono text-xs leading-relaxed`}
        />
      )}

      {mode === "preview" && (
        <div className="min-h-[400px] max-w-none rounded-b-md border border-t-0 border-border bg-background p-4">
          {value.trim() ? (
            <NotebookMarkdown source={value} />
          ) : (
            <p className="text-sm text-muted-foreground">Start writing and the formatted chapter will appear here.</p>
          )}
        </div>
      )}

      {mode === "split" && (
        <div className="grid min-h-[420px] grid-cols-1 gap-0 overflow-hidden rounded-b-md border border-t-0 border-border md:grid-cols-2">
          <textarea
            ref={editorRef}
            value={value}
            onChange={handleEditorChange}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            rows={20}
            dir="auto"
            className="w-full resize-y border-0 border-b border-border bg-background p-3 font-mono text-xs leading-relaxed text-foreground outline-none md:border-b-0 md:border-r"
          />
          <div className="max-h-[560px] overflow-y-auto bg-background p-4">
            {value.trim() ? (
              <NotebookMarkdown source={value} />
            ) : (
              <p className="text-xs text-muted-foreground">Live LaTeX &amp; Markdown preview…</p>
            )}
          </div>
        </div>
      )}

      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className={`fixed bottom-4 right-4 z-50 rounded-md px-4 py-2.5 text-xs shadow-lg ${
            toast.type === "success"
              ? "border-l-4 border-emerald-500 bg-emerald-50 text-emerald-800"
              : toast.type === "error"
                ? "border-l-4 border-red-500 bg-red-50 text-red-800"
                : "border-l-4 border-blue-500 bg-blue-50 text-blue-800"
          }`}
        >
          {toast.message}
        </div>
      ))}
    </div>
  );
}
