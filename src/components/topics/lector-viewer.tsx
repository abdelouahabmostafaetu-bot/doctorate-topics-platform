"use client";

import { useEffect, useRef, useState } from "react";
import {
  CanvasLayer,
  CurrentPage,
  Page,
  Pages,
  Root,
  TextLayer,
  Thumbnail,
  Thumbnails,
  TotalPages,
  ZoomIn,
  ZoomOut,
  usePdf,
  usePdfJump,
} from "@anaralabs/lector";
import { GlobalWorkerOptions, version } from "pdfjs-dist/legacy/build/pdf.mjs";
import "pdfjs-dist/web/pdf_viewer.css";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Expand,
  ExternalLink,
  FileWarning,
  Loader2,
  Minus,
  MoveHorizontal,
  PanelLeft,
  Plus,
  RefreshCw,
  Shrink,
} from "lucide-react";

GlobalWorkerOptions.workerSrc = `/pdfjs/worker-${version}.js`;

const toolButton =
  "inline-flex h-8 min-w-8 items-center justify-center rounded-md px-1 text-neutral-300 transition hover:bg-white/10 hover:text-white disabled:pointer-events-none disabled:opacity-30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-400 sm:h-9 sm:min-w-9";

function Separator() {
  return <span aria-hidden="true" className="mx-1 hidden h-5 w-px bg-white/15 sm:block" />;
}

function LoadingState({ label }: { label: string }) {
  return (
    <div role="status" className="flex h-full flex-col items-center justify-center gap-3 bg-[#525659] text-neutral-200">
      <Loader2 className="h-8 w-8 animate-spin" aria-hidden="true" />
      <p className="text-sm">{label}</p>
    </div>
  );
}

function ErrorState({ sourceUrl, onRetry }: { sourceUrl: string; onRetry: () => void }) {
  return (
    <div role="alert" className="flex h-[45vh] min-h-[280px] flex-col items-center justify-center gap-4 rounded-lg border border-border bg-[#525659] p-6 text-center shadow-sm sm:h-[55vh]">
      <FileWarning className="h-10 w-10 text-amber-400" aria-hidden="true" />
      <div>
        <p className="font-medium text-neutral-100">تعذر عرض الملف داخل الموقع</p>
        <p className="mt-1 text-sm text-neutral-400">قد يكون المصدر بطيئًا أو غير متاح حاليًا.</p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-md bg-white/10 px-4 text-sm text-neutral-100 hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-400"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> إعادة المحاولة
        </button>
        <a
          href={sourceUrl}
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="inline-flex min-h-11 items-center gap-1.5 rounded-md bg-sky-600 px-4 text-sm font-medium text-white hover:bg-sky-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-400"
        >
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /> فتح المصدر الأصلي
        </a>
      </div>
    </div>
  );
}

function ThumbnailItem({ pageNumber = 1, eager = false }: { pageNumber?: number; eager?: boolean }) {
  const current = usePdf((s) => s.currentPage);
  const { jumpToPage } = usePdfJump();
  const active = current === pageNumber;
  return (
    <button
      type="button"
      onClick={() => jumpToPage(pageNumber, { behavior: "auto" })}
      aria-label={`الانتقال إلى الصفحة ${pageNumber}`}
      aria-current={active ? "page" : undefined}
      className={`flex w-full flex-col items-center gap-1 rounded p-1 ring-2 transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-400 ${
        active ? "ring-sky-400" : "ring-transparent hover:bg-white/5"
      }`}
    >
      <Thumbnail pageNumber={pageNumber} eager={eager} className="w-full max-w-24 rounded-sm bg-white shadow" />
      <span className="text-[10px] tabular-nums text-neutral-400">{pageNumber}</span>
    </button>
  );
}

function Toolbar({
  url,
  sourceUrl,
  showThumbnails,
  onToggleThumbnails,
  isFullscreen,
  onToggleFullscreen,
}: {
  url: string;
  sourceUrl: string;
  showThumbnails: boolean;
  onToggleThumbnails: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
}) {
  const page = usePdf((s) => s.currentPage);
  const total = usePdf((s) => s.pdfDocumentProxy.numPages);
  const zoom = usePdf((s) => s.zoom);
  const isFitWidth = usePdf((s) => s.isZoomFitWidth);
  const fitWidth = usePdf((s) => s.zoomFitWidth);
  const { jumpToPage } = usePdfJump();
  return (
    <div
      role="toolbar"
      aria-label="أدوات قارئ PDF"
      dir="ltr"
      className="flex flex-wrap items-center gap-0.5 border-b border-black/40 bg-[#323639] px-2 py-1"
    >
      <button
        type="button"
        className={`${toolButton} hidden sm:inline-flex ${showThumbnails ? "sm:bg-white/10 sm:text-white" : ""}`}
        onClick={onToggleThumbnails}
        aria-pressed={showThumbnails}
        aria-label="مصغرات الصفحات"
        title="مصغرات الصفحات"
      >
        <PanelLeft className="h-4 w-4" aria-hidden="true" />
      </button>
      <Separator />
      <button
        type="button"
        className={toolButton}
        disabled={page <= 1}
        aria-label="الصفحة السابقة"
        title="الصفحة السابقة"
        onClick={() => jumpToPage(page - 1, { behavior: "auto" })}
      >
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
      </button>
      <span className="flex items-center gap-1 text-xs text-neutral-300">
        <CurrentPage
          aria-label="رقم الصفحة"
          className="h-7 w-10 rounded border border-white/20 bg-black/30 text-center tabular-nums text-neutral-100"
        />
        <span aria-hidden="true">/</span>
        <TotalPages className="min-w-4 text-center tabular-nums" />
      </span>
      <button
        type="button"
        className={toolButton}
        disabled={page >= total}
        aria-label="الصفحة التالية"
        title="الصفحة التالية"
        onClick={() => jumpToPage(page + 1, { behavior: "auto" })}
      >
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </button>
      <Separator />
      <ZoomOut type="button" className={toolButton} aria-label="تصغير" title="تصغير">
        <Minus className="h-4 w-4" aria-hidden="true" />
      </ZoomOut>
      <span aria-live="polite" className="hidden min-w-11 text-center text-xs tabular-nums text-neutral-300 min-[420px]:block">
        {Math.round(zoom * 100)}%
      </span>
      <ZoomIn type="button" className={toolButton} aria-label="تكبير" title="تكبير">
        <Plus className="h-4 w-4" aria-hidden="true" />
      </ZoomIn>
      <button
        type="button"
        className={`${toolButton} hidden min-[480px]:inline-flex ${isFitWidth ? "min-[480px]:bg-white/10 min-[480px]:text-white" : ""}`}
        onClick={fitWidth}
        aria-pressed={isFitWidth}
        aria-label="ملاءمة العرض"
        title="ملاءمة العرض"
      >
        <MoveHorizontal className="h-4 w-4" aria-hidden="true" />
      </button>
      <span className="flex-1" />
      <a href={url} download aria-label="تنزيل الملف" title="تنزيل الملف" className={toolButton}>
        <Download className="h-4 w-4" aria-hidden="true" />
      </a>
      <a
        href={sourceUrl}
        target="_blank"
        rel="noopener noreferrer nofollow"
        aria-label="فتح المصدر الأصلي في تبويب جديد"
        title="فتح المصدر الأصلي"
        className={`${toolButton} hidden min-[480px]:inline-flex`}
      >
        <ExternalLink className="h-4 w-4" aria-hidden="true" />
      </a>
      <button
        type="button"
        className={toolButton}
        onClick={onToggleFullscreen}
        aria-label={isFullscreen ? "الخروج من ملء الشاشة" : "ملء الشاشة"}
        title={isFullscreen ? "الخروج من ملء الشاشة" : "ملء الشاشة"}
      >
        {isFullscreen ? (
          <Shrink className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Expand className="h-4 w-4" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}

export default function LectorViewer({ url, sourceUrl }: { url: string; sourceUrl: string }) {
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [showThumbnails, setShowThumbnails] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  if (failed) {
    return (
      <ErrorState
        sourceUrl={sourceUrl}
        onRetry={() => {
          setFailed(false);
          setAttempt((value) => value + 1);
        }}
      />
    );
  }

  return (
    <div
      ref={containerRef}
      className={
        isFullscreen
          ? "h-full bg-[#525659]"
          : "h-[55vh] min-h-[300px] overflow-hidden rounded-lg border border-border bg-[#525659] shadow-sm sm:h-[72vh] sm:min-h-[420px]"
      }
    >
      <Root
        key={attempt}
        source={url}
        isZoomFitWidth
        progressive
        onError={() => setFailed(true)}
        className="flex h-full flex-col"
        loader={<LoadingState label="جارٍ تحميل الملف…" />}
      >
        <Toolbar
          url={url}
          sourceUrl={sourceUrl}
          showThumbnails={showThumbnails}
          onToggleThumbnails={() => setShowThumbnails((value) => !value)}
          isFullscreen={isFullscreen}
          onToggleFullscreen={() => {
            if (document.fullscreenElement) {
              void document.exitFullscreen();
            } else {
              void containerRef.current?.requestFullscreen();
            }
          }}
        />
        <div className="flex min-h-0 flex-1" dir="ltr">
          {showThumbnails && (
            <aside
              aria-label="مصغرات الصفحات"
              className="hidden w-28 shrink-0 overflow-y-auto border-e border-black/40 bg-[#323639] p-2 sm:block md:w-32"
            >
              <Thumbnails className="h-full" virtualize={{ itemHeight: 172, overscan: 3 }}>
                <ThumbnailItem />
              </Thumbnails>
            </aside>
          )}
          <div className="min-h-0 min-w-0 flex-1">
            <Pages className="h-full">
              <Page>
                <CanvasLayer />
                <TextLayer />
              </Page>
            </Pages>
          </div>
        </div>
      </Root>
    </div>
  );
}
