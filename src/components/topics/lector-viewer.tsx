"use client";

import { useState } from "react";
import { CanvasLayer, CurrentPage, Page, Pages, Root, TextLayer, TotalPages, ZoomIn, ZoomOut, usePdf, usePdfJump } from "@anaralabs/lector";
import { GlobalWorkerOptions, version } from "pdfjs-dist/legacy/build/pdf.mjs";
import "pdfjs-dist/web/pdf_viewer.css";
import { ChevronLeft, ChevronRight, Maximize2, Minus, Plus } from "lucide-react";

GlobalWorkerOptions.workerSrc = `/pdfjs/worker-${version}.js`;

const button = "inline-flex h-11 min-w-11 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-35 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary";

function Toolbar() {
  const page = usePdf((s) => s.currentPage);
  const total = usePdf((s) => s.pdfDocumentProxy.numPages);
  const fit = usePdf((s) => s.zoomFitWidth);
  const { jumpToPage } = usePdfJump();
  return (
    <div className="flex flex-wrap items-center justify-between gap-1 border-b bg-card px-2" role="toolbar" aria-label="أدوات قراءة الملف">
      <div className="flex items-center" dir="ltr">
        <button type="button" className={button} disabled={page <= 1} aria-label="الصفحة السابقة" onClick={() => jumpToPage(page - 1, { behavior: "auto" })}><ChevronLeft className="h-3 w-3" /></button>
        <label className="flex items-center gap-1 text-sm text-muted-foreground"><span className="sr-only">رقم الصفحة</span><CurrentPage className="w-10 rounded border bg-background py-1 text-center text-foreground" /> / <TotalPages /></label>
        <button type="button" className={button} disabled={page >= total} aria-label="الصفحة التالية" onClick={() => jumpToPage(page + 1, { behavior: "auto" })}><ChevronRight className="h-3 w-3" /></button>
      </div>
      <div className="flex items-center" dir="ltr">
        <ZoomOut type="button" className={button} aria-label="تصغير"><Minus className="h-3 w-3" /></ZoomOut>
        <button type="button" className={button} aria-label="ملاءمة العرض" title="ملاءمة العرض" onClick={fit}><Maximize2 className="h-3 w-3" /></button>
        <ZoomIn type="button" className={button} aria-label="تكبير"><Plus className="h-3 w-3" /></ZoomIn>
      </div>
    </div>
  );
}

export default function LectorViewer({ url, sourceUrl }: { url: string; sourceUrl: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <div role="alert" className="p-6 text-center text-sm text-muted-foreground">تعذر عرض الملف داخل الموقع. <a className="text-primary underline" href={sourceUrl} target="_blank" rel="noopener noreferrer nofollow">افتحه من المصدر الأصلي</a>.</div>;
  return (
    <Root source={url} isZoomFitWidth progressive onError={() => setFailed(true)} className="flex h-[70vh] min-h-[400px] flex-col" loader={<p role="status" className="p-6 text-center text-sm text-muted-foreground">جارٍ تحميل الملف…</p>}>
      <Toolbar />
      <div className="min-h-0 flex-1 bg-muted/40" dir="ltr">
        <Pages><Page><CanvasLayer /><TextLayer /></Page></Pages>
      </div>
    </Root>
  );
}
