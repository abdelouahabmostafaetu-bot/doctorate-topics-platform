"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

export type OfficialPaperFile = {
  url: string;
  fileName: string;
  sizeBytes: number;
};

function isPdfFile(file: OfficialPaperFile): boolean {
  return (
    file.fileName.toLowerCase().endsWith(".pdf") ||
    file.url.toLowerCase().endsWith(".pdf")
  );
}

function downloadHref(file: OfficialPaperFile): string {
  if (file.url.startsWith("/api/topics/official-assets/")) {
    return `${file.url}${file.url.includes("?") ? "&" : "?"}download=1`;
  }
  return file.url;
}

function formatSize(bytes: number): string {
  if (!bytes || bytes <= 0) return "";
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * زر علوي في شريط الموضوع بجانب (حفظ) و (تم الحل):
 * - للأدمين: يفتح نافذة رفع/إدارة الأوراق الرسمية (صورتين أو ثلاث أو PDF) + معاينة وتحميل وحذف.
 * - للمستخدم العادي: يظهر فقط إذا كانت هناك ورقة رسمية مرفوعة، لعرضها أو تحميلها بضغطة واحدة دون عرقلة نص LaTeX.
 */
export function OfficialPaperHeaderAction({
  topicId,
  initialFiles,
  isAdmin,
  onFilesChange,
  onOpenViewer,
}: {
  topicId: string;
  initialFiles: OfficialPaperFile[];
  isAdmin: boolean;
  onFilesChange?: (files: OfficialPaperFile[]) => void;
  onOpenViewer?: () => void;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<OfficialPaperFile[]>(initialFiles);
  const [manageOpen, setManageOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deletingUrl, setDeletingUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setFiles(initialFiles);
  }, [initialFiles]);

  function syncFiles(next: OfficialPaperFile[]) {
    setFiles(next);
    onFilesChange?.(next);
  }

  async function handleUpload(selected: FileList | null) {
    if (!selected || selected.length === 0) return;
    setUploading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.set("topicId", topicId);
      for (const f of Array.from(selected)) {
        fd.append("files", f);
      }
      const res = await fetch("/api/topics/official-papers", {
        method: "POST",
        body: fd,
      });
      const data = (await res.json()) as {
        ok?: boolean;
        files?: OfficialPaperFile[];
        error?: string;
      };
      if (!res.ok || !data.ok || !data.files) {
        throw new Error(data.error || "تعذّر رفع الملفات");
      }
      syncFiles(data.files);
      if (inputRef.current) inputRef.current.value = "";
      router.refresh();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "حدث خطأ أثناء الرفع");
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(url: string) {
    if (!window.confirm("حذف هذه الورقة الرسمية؟")) return;
    setDeletingUrl(url);
    setError(null);
    try {
      const res = await fetch("/api/topics/official-papers", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topicId, url }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        files?: OfficialPaperFile[];
        error?: string;
      };
      if (!res.ok || !data.ok || !data.files) {
        throw new Error(data.error || "تعذّر الحذف");
      }
      syncFiles(data.files);
      router.refresh();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "حدث خطأ أثناء الحذف");
    } finally {
      setDeletingUrl(null);
    }
  }

  // للمستخدم العادي: إن لم توجد أوراق رسمية مرفوعة لا نعرض شيئًا
  if (!isAdmin && files.length === 0) {
    return null;
  }

  return (
    <>
      {files.length > 0 && (
        <button
          type="button"
          onClick={() => onOpenViewer?.()}
          title="معاينة وتحميل الورقة الرسمية للاختبار"
          className="inline-flex items-center gap-1 rounded-full border border-sky-500/40 bg-sky-500/10 px-3 py-1 text-xs font-semibold text-sky-700 transition hover:bg-sky-500/20 dark:text-sky-300"
        >
          📄 الورقة الرسمية ({files.length})
        </button>
      )}

      {isAdmin && (
        <button
          type="button"
          onClick={() => setManageOpen(true)}
          title="رفع أو إدارة الصور وملف PDF الرسمي للاختبار"
          className="inline-flex items-center gap-1 rounded-full border border-dashed border-primary/50 px-3 py-1 text-xs font-medium text-primary transition hover:bg-primary/10"
        >
          📤 {files.length > 0 ? "إدارة الورقة الرسمية" : "رفع ورقة رسمية"}
        </button>
      )}

      {isAdmin && manageOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          onClick={() => !uploading && setManageOpen(false)}
        >
          <div
            dir="rtl"
            className="w-full max-w-lg rounded-2xl border bg-card p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold">
                  📄 الورقة الرسمية للاختبار (صور / PDF)
                </h3>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  يمكنك اختيار صورتين أو ثلاث دفعة واحدة (JPG, PNG, WEBP) أو ملف PDF رسمي.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setManageOpen(false)}
                className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                aria-label="إغلاق"
              >
                ✕
              </button>
            </div>

            <div className="mt-4">
              <input
                ref={inputRef}
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp,application/pdf,.pdf"
                onChange={(e) => void handleUpload(e.target.files)}
                disabled={uploading}
                className="hidden"
                id={`official-paper-input-${topicId}`}
              />
              <label
                htmlFor={`official-paper-input-${topicId}`}
                className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-5 text-center transition ${
                  uploading
                    ? "cursor-wait border-primary/40 bg-primary/5 opacity-70"
                    : "border-border hover:border-primary hover:bg-muted/40"
                }`}
              >
                <span className="text-xl">{uploading ? "⏳" : "📤"}</span>
                <span className="mt-1 text-xs font-semibold">
                  {uploading
                    ? "جارٍ رفع وحفظ الأوراق الرسمية..."
                    : "اضغط لاختيار صور الورقة الرسمية أو ملف PDF"}
                </span>
                <span className="mt-0.5 text-[11px] text-muted-foreground">
                  يدعم اختيار عدة ملفات معًا (حتى 12 ميغابايت لكل ملف)
                </span>
              </label>
            </div>

            {error && (
              <p className="mt-3 rounded-lg bg-red-500/10 px-3 py-2 text-xs text-red-600 dark:text-red-400">
                ❌ {error}
              </p>
            )}

            {files.length > 0 && (
              <div className="mt-4 space-y-2">
                <p className="text-xs font-semibold text-muted-foreground">
                  الملفات المرفوعة حاليًا ({files.length}):
                </p>
                <ul className="max-h-56 space-y-1.5 overflow-y-auto pe-1">
                  {files.map((f, idx) => {
                    const pdf = isPdfFile(f);
                    return (
                      <li
                        key={`${f.url}-${idx}`}
                        className="flex items-center justify-between gap-2 rounded-lg border bg-muted/30 px-3 py-2 text-xs"
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <span>{pdf ? "📕" : "🖼️"}</span>
                          <a
                            href={f.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            dir="ltr"
                            className="truncate font-medium hover:text-primary hover:underline"
                          >
                            {f.fileName}
                          </a>
                          {f.sizeBytes > 0 && (
                            <span className="shrink-0 text-[10px] text-muted-foreground">
                              ({formatSize(f.sizeBytes)})
                            </span>
                          )}
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <a
                            href={downloadHref(f)}
                            download={f.fileName}
                            className="rounded border px-2 py-0.5 text-[11px] hover:bg-background"
                          >
                            ⬇ تحميل
                          </a>
                          <button
                            type="button"
                            disabled={deletingUrl === f.url}
                            onClick={() => void handleDelete(f.url)}
                            className="rounded border border-red-300 px-2 py-0.5 text-[11px] text-red-600 hover:bg-red-500/10 disabled:opacity-50"
                          >
                            {deletingUrl === f.url ? "..." : "حذف"}
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            <div className="mt-4 flex justify-end gap-2">
              {files.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setManageOpen(false);
                    onOpenViewer?.();
                  }}
                  className="rounded-lg border px-3 py-1.5 text-xs font-semibold hover:bg-muted"
                >
                  👁️ معاينة كما يراها الطالب
                </button>
              )}
              <button
                type="button"
                onClick={() => setManageOpen(false)}
                className="rounded-lg bg-primary px-4 py-1.5 text-xs font-semibold text-primary-foreground"
              >
                تم
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/**
 * إشعار علوي أنيق قابل للإخفاء (✕) يظهر للمستخدمين عند وجود ورقة رسمية مرفقة،
 * مع نافذة معاينة (Lightbox) نظيفة وأزرار تحميل مباشرة حتى لا تعرقل قراءة امتحان LaTeX أبداً.
 */
export function OfficialPaperBannerAndViewer({
  slug,
  files,
  viewerOpen,
  setViewerOpen,
}: {
  slug: string;
  files: OfficialPaperFile[];
  viewerOpen: boolean;
  setViewerOpen: (open: boolean) => void;
}) {
  const storageKey = `dismissOfficialPaperNotice:${slug}:${files.length}`;
  const [dismissed, setDismissed] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (files.length === 0) {
      setDismissed(true);
      return;
    }
    try {
      setDismissed(localStorage.getItem(storageKey) === "1");
    } catch {
      setDismissed(false);
    }
  }, [storageKey, files.length]);

  useEffect(() => {
    if (activeIndex >= files.length) {
      setActiveIndex(0);
    }
  }, [activeIndex, files.length]);

  function dismissNotice() {
    setDismissed(true);
    try {
      localStorage.setItem(storageKey, "1");
    } catch {
      // ignore
    }
  }

  if (files.length === 0) return null;

  const images = files.filter((f) => !isPdfFile(f));
  const pdfs = files.filter((f) => isPdfFile(f));
  const current = files[activeIndex] ?? files[0];
  const currentIsPdf = current ? isPdfFile(current) : false;

  const noticeText =
    images.length > 0 && pdfs.length > 0
      ? "تمت إضافة النسخة الرسمية المصوّرة وملف PDF الرسمي لهذا الاختبار."
      : images.length > 0
        ? `تمت إضافة ${images.length === 1 ? "الصورة الرسمية" : `الصور الرسمية (${images.length})`} لورقة هذا الاختبار.`
        : "تمت إضافة الورقة الرسمية (PDF) لهذا الاختبار.";

  return (
    <>
      {!dismissed && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-sky-500/30 bg-sky-500/10 px-3 py-2 text-xs text-sky-950 dark:text-sky-100">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sky-500/20 text-[11px]">
              📄
            </span>
            <span className="font-medium">{noticeText}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setViewerOpen(true)}
              className="rounded-md bg-sky-600 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-sky-500"
            >
              👁️ عرض الورقة
            </button>
            {files.length === 1 && (
              <a
                href={downloadHref(files[0])}
                download={files[0].fileName}
                className="rounded-md border border-sky-500/40 bg-background/70 px-2.5 py-1 text-[11px] font-semibold transition hover:bg-background"
              >
                ⬇ تحميل
              </a>
            )}
            <button
              type="button"
              onClick={dismissNotice}
              aria-label="إخفاء الإشعار"
              title="إخفاء الإشعار"
              className="ms-1 rounded p-1 leading-none opacity-75 transition hover:bg-sky-500/20 hover:opacity-100"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {viewerOpen && current && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-5 backdrop-blur-xs"
          onClick={() => setViewerOpen(false)}
        >
          <div
            dir="rtl"
            className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border bg-card shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* شريط علوي للعارض */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold">📄 الورقة الرسمية للاختبار</span>
                {files.length > 1 && (
                  <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">
                    {activeIndex + 1} / {files.length}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={current.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg border px-2.5 py-1 text-xs font-medium hover:bg-muted"
                >
                  ↗ فتح في تبويب
                </a>
                <a
                  href={downloadHref(current)}
                  download={current.fileName}
                  className="rounded-lg bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground transition hover:opacity-90"
                >
                  ⬇ تحميل {currentIsPdf ? "PDF" : "الصورة"}
                </a>
                <button
                  type="button"
                  onClick={() => setViewerOpen(false)}
                  aria-label="إغلاق"
                  className="rounded-lg border px-2.5 py-1 text-xs hover:bg-muted"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* شريط التنقل بين الصفحات/الملفات عند وجود أكثر من ملف */}
            {files.length > 1 && (
              <div className="flex flex-wrap items-center gap-1.5 border-b bg-muted/30 px-4 py-2">
                {files.map((file, idx) => {
                  const pdf = isPdfFile(file);
                  return (
                    <button
                      key={`${file.url}-${idx}`}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                        idx === activeIndex
                          ? "border-primary bg-primary text-primary-foreground"
                          : "bg-card hover:bg-muted"
                      }`}
                    >
                      <span>{pdf ? "📕" : "🖼️"}</span>
                      <span>
                        {pdf ? `ملف PDF` : `صفحة ${idx + 1}`}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* مساحة عرض الصورة أو الـ PDF */}
            <div className="flex-1 overflow-auto bg-neutral-950/5 p-3 dark:bg-neutral-950/50">
              {currentIsPdf ? (
                <iframe
                  src={current.url}
                  title={current.fileName}
                  className="h-[72vh] w-full rounded-lg border bg-white"
                />
              ) : (
                <div className="flex flex-col items-center justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={current.url}
                    alt={current.fileName}
                    className="max-h-[72vh] w-auto rounded-lg border bg-white object-contain shadow-md"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
