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
  Eye,
  Heading2,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Minus,
  Pencil,
  Quote,
  Redo2,
  Undo2,
} from "lucide-react";
import { NotebookMarkdown } from "@/components/notes/notebook-markdown";

type PreviewMode = "write" | "preview";
type ToastType = "success" | "error" | "info";
type ToastMessage = { id: number; type: ToastType; message: string };

type MarkdownEditorProps = {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  imageAltText?: string;
};

const inputClasses =
  "w-full rounded-md border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none transition-all duration-150 placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15";

const toolBtn = "rounded p-1.5 text-muted-foreground transition-colors hover:bg-background hover:text-foreground disabled:opacity-40";

function createImageMarkdown(url: string, altText: string) {
  return `![${altText.trim() || "Image"}](${url})`;
}

export function MarkdownEditor({
  label,
  value,
  onChange,
  placeholder,
  imageAltText = "Image",
}: MarkdownEditorProps) {
  const editorRef = useRef<HTMLTextAreaElement | null>(null);
  const historyRef = useRef<string[]>([value]);
  const historyIndexRef = useRef(0);
  const latestValueRef = useRef(value);
  const toastIdRef = useRef(0);

  const [mode, setMode] = useState<PreviewMode>("write");
  const [isImagePopoverOpen, setIsImagePopoverOpen] = useState(false);
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [imageAltInput, setImageAltInput] = useState(imageAltText);
  const [historyControls, setHistoryControls] = useState({ canUndo: false, canRedo: false });
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const syncHistoryControls = () => {
    setHistoryControls({
      canUndo: historyIndexRef.current > 0,
      canRedo: historyIndexRef.current < historyRef.current.length - 1,
    });
  };

  // عند تحميل قيمة جديدة من الخارج (مثل فتح فصل للتعديل) نعيد ضبط السجل
  useEffect(() => {
    if (latestValueRef.current === value) return;
    latestValueRef.current = value;
    setMode("write");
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
    setMode("write");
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
    if (!textarea) return;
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
    if (!textarea) return;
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
      showToast("error", "Base64 images are not allowed. Use an image URL.");
      return;
    }
    const markdown = `\n${createImageMarkdown(safeUrl, altText)}\n`;
    if (editorRef.current) insertBlock(markdown);
    else applyEditorContent(`${value}${markdown}`);
    setImageUrlInput("");
    setImageAltInput(imageAltText);
    setIsImagePopoverOpen(false);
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
    setMode("write");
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

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        {label ? (
          <span className="text-sm font-medium uppercase tracking-wide text-muted-foreground">{label}</span>
        ) : (
          <span />
        )}
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => moveHistory(-1)} disabled={!historyControls.canUndo} className={toolBtn} title="Undo">
            <Undo2 size={16} />
          </button>
          <button type="button" onClick={() => moveHistory(1)} disabled={!historyControls.canRedo} className={toolBtn} title="Redo">
            <Redo2 size={16} />
          </button>
          <button
            type="button"
            onClick={() => setMode((m) => (m === "write" ? "preview" : "write"))}
            className="ml-1 inline-flex items-center gap-1.5 rounded-md border border-border px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:border-primary hover:text-primary"
            title="Toggle preview"
          >
            {mode === "write" ? <Eye size={14} /> : <Pencil size={14} />}
            {mode === "write" ? "Preview" : "Write"}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1 rounded-t-md border border-border bg-muted p-2">
        <button type="button" onClick={() => insertSnippet("**", "**", "bold text")} className={toolBtn} title="Bold (Ctrl+B)">
          <Bold size={16} />
        </button>
        <button type="button" onClick={() => insertSnippet("*", "*", "italic text")} className={toolBtn} title="Italic (Ctrl+I)">
          <Italic size={16} />
        </button>
        <button type="button" onClick={() => insertSnippet("[", "](url)", "link text")} className={toolBtn} title="Link (Ctrl+K)">
          <Link2 size={16} />
        </button>
        <button type="button" onClick={() => insertSnippet("`", "`", "code")} className={toolBtn} title="Inline code">
          <Code2 size={16} />
        </button>
        <div className="mx-1 h-4 w-px bg-border" />
        <button type="button" onClick={() => insertSnippet("## ", "", "Section title")} className={toolBtn} title="Heading 2">
          <Heading2 size={16} />
        </button>
        <button type="button" onClick={() => prefixSelectedLines("- ", "List item")} className={toolBtn} title="Bullet list">
          <List size={16} />
        </button>
        <button type="button" onClick={() => prefixSelectedLines("1. ", "List item")} className={toolBtn} title="Numbered list">
          <ListOrdered size={16} />
        </button>
        <button type="button" onClick={() => insertBlock("\n> ", 0)} className={toolBtn} title="Quote">
          <Quote size={16} />
        </button>
        <button type="button" onClick={() => insertBlock("\n---\n", 0)} className={toolBtn} title="Horizontal rule">
          <Minus size={16} />
        </button>
        <div className="relative">
          <button type="button" onClick={() => setIsImagePopoverOpen((o) => !o)} className={toolBtn} title="Insert image">
            <ImagePlus size={16} />
          </button>
          {isImagePopoverOpen && (
            <div className="fixed inset-x-3 top-28 z-50 max-h-[calc(100svh-8rem)] space-y-3 overflow-y-auto rounded-md border border-border bg-background p-3 shadow-lg sm:absolute sm:inset-auto sm:left-0 sm:top-full sm:mt-1 sm:w-80 sm:p-4">
              <input
                value={imageUrlInput}
                onChange={(e) => setImageUrlInput(e.target.value)}
                placeholder="https://example.com/image.jpg"
                className={inputClasses}
              />
              <input
                value={imageAltInput}
                onChange={(e) => setImageAltInput(e.target.value)}
                placeholder="Describe the image"
                className={inputClasses}
              />
              <button
                type="button"
                onClick={() => insertImageMarkdown(imageUrlInput, imageAltInput)}
                className="w-full rounded-md bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
              >
                Insert Image
              </button>
            </div>
          )}
        </div>
      </div>

      {mode === "write" ? (
        <textarea
          ref={editorRef}
          value={value}
          onChange={handleEditorChange}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          rows={20}
          dir="auto"
          className={`${inputClasses} resize-y rounded-t-none font-mono`}
        />
      ) : (
        <div className="min-h-[400px] max-w-none rounded-b-md border border-t-0 border-border bg-background p-4">
          {value.trim() ? (
            <NotebookMarkdown source={value} />
          ) : (
            <p className="text-sm text-muted-foreground">Start writing and the formatted chapter will appear here.</p>
          )}
        </div>
      )}

      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className={`fixed bottom-4 right-4 z-50 rounded-md px-4 py-3 text-sm shadow-lg ${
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
