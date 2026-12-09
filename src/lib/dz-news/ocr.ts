/**
 * 3-tier OCR cascade for scanned Arabic/French PDFs and announcement poster images:
 * 1) Local Tesseract CLI (tesseract-ocr + ara + fra + pdftoppm) — free, unlimited pages, runs in GitHub Actions.
 * 2) OCR.space Free API (process.env.OCR_SPACE_API_KEY) — works on Vercel serverless (<= 1MB, <= 3 PDF pages).
 * 3) Configured AI provider (/admin/ai ocrPdf / askVision) — optional fallback.
 */
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { mkdtemp, writeFile, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { dzGetBuffer } from "./http";

const execFileAsync = promisify(execFile);

let hasTesseractCache: boolean | null = null;
async function hasTesseract(): Promise<boolean> {
  if (hasTesseractCache !== null) return hasTesseractCache;
  try {
    await execFileAsync("tesseract", ["--version"], { timeout: 3_000 });
    hasTesseractCache = true;
  } catch {
    hasTesseractCache = false;
  }
  return hasTesseractCache;
}

async function runTesseractOnFile(imgPath: string): Promise<string> {
  for (const lang of ["ara+fra", "ara", "fra", "eng"]) {
    try {
      const { stdout } = await execFileAsync("tesseract", [imgPath, "stdout", "-l", lang, "--psm", "6"], {
        timeout: 25_000,
        maxBuffer: 4 * 1024 * 1024,
      });
      if (stdout.trim()) return stdout;
    } catch {}
  }
  return "";
}

/** Tier 1a: Render up to 6 pages of a scanned PDF with pdftoppm and OCR with Tesseract (ara+fra). */
export async function tesseractPdf(buf: Uint8Array): Promise<string> {
  if (!(await hasTesseract())) return "";
  const dir = await mkdtemp(join(tmpdir(), "dzocr-"));
  try {
    const pdfPath = join(dir, "doc.pdf");
    await writeFile(pdfPath, buf);
    await execFileAsync("pdftoppm", ["-png", "-r", "150", "-f", "1", "-l", "6", pdfPath, join(dir, "p")], {
      timeout: 30_000,
    });
    const imgs = (await readdir(dir)).filter((f) => f.endsWith(".png")).sort();
    let out = "";
    for (const img of imgs) {
      out += "\n" + (await runTesseractOnFile(join(dir, img)));
    }
    return out.trim();
  } catch {
    return "";
  } finally {
    await rm(dir, { recursive: true, force: true }).catch(() => {});
  }
}

/** Tier 1b: OCR a single image buffer with local Tesseract (ara+fra). */
export async function tesseractImage(buf: Uint8Array, ext = "jpg"): Promise<string> {
  if (!(await hasTesseract())) return "";
  const dir = await mkdtemp(join(tmpdir(), "dzocr-img-"));
  try {
    const imgPath = join(dir, `img.${ext}`);
    await writeFile(imgPath, buf);
    return (await runTesseractOnFile(imgPath)).trim();
  } catch {
    return "";
  } finally {
    await rm(dir, { recursive: true, force: true }).catch(() => {});
  }
}

const OCR_SPACE_KEY = () => process.env.OCR_SPACE_API_KEY || "K8935627866113088957";

let ocrInFlight = 0;
const ocrQueue: Array<() => void> = [];
async function withOcrSlot<T>(fn: () => Promise<T>): Promise<T> {
  if (ocrInFlight >= 2) {
    await new Promise<void>((resolve) => ocrQueue.push(resolve));
  }
  ocrInFlight++;
  try {
    return await fn();
  } finally {
    ocrInFlight--;
    const next = ocrQueue.shift();
    if (next) setTimeout(next, 350);
  }
}

/** Tier 2: OCR.space Free API (concurrency-limited to max 2 with 1 transient retry). */
export async function ocrSpace(
  buf: Uint8Array,
  filename: string,
  mime: string,
  opts: { language: "fre" | "arb"; engine: "1" | "2" } = { language: "fre", engine: "2" },
): Promise<string> {
  const apiKey = OCR_SPACE_KEY();
  if (!apiKey || buf.length > 1_000_000 || buf.length < 500) return "";
  return withOcrSlot(async () => {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const form = new FormData();
        form.append("apikey", apiKey);
        form.append("language", opts.language);
        form.append("OCREngine", opts.engine);
        form.append("isTable", "true");
        form.append("scale", "true");
        form.append("file", new Blob([Buffer.from(buf)], { type: mime }), filename);
        const res = await fetch("https://api.ocr.space/parse/image", {
          method: "POST",
          body: form,
          signal: AbortSignal.timeout(25_000),
        });
        if (!res.ok) {
          if (attempt === 0) await new Promise((r) => setTimeout(r, 800));
          continue;
        }
        const json = (await res.json()) as { IsErroredOnProcessing?: boolean; ErrorMessage?: string[]; ParsedResults?: Array<{ ParsedText?: string }> };
        const txt = (json.ParsedResults ?? []).map((r) => r.ParsedText ?? "").join("\n").trim();
        if (txt) return txt;
        const err = (json.ErrorMessage ?? []).join(" ");
        if (/E201|E101|E301/i.test(err)) return "";
        if (json.IsErroredOnProcessing && attempt === 0) {
          await new Promise((r) => setTimeout(r, 800));
          continue;
        }
        return "";
      } catch {
        if (attempt === 0) await new Promise((r) => setTimeout(r, 800));
      }
    }
    return "";
  });
}

/** Full 3-tier OCR for a scanned PDF buffer. */
export async function ocrPdfSmart(buf: Uint8Array): Promise<string> {
  // Tier 1: Local Tesseract (unlimited pages, free in GitHub Actions)
  const t = await tesseractPdf(buf);
  if (t.length >= 40) return t;

  // Tier 2: OCR.space Free API (<= 1MB, <= 3 pages)
  // Engine 2 + fre handles French/English + bilingual Algerian PDFs in 1 call; Engine 1 + arb is Arabic fallback.
  if (OCR_SPACE_KEY() && buf.length <= 1_000_000) {
    let s = await ocrSpace(buf, "doc.pdf", "application/pdf", { language: "fre", engine: "2" });
    if (s.length < 40) s = (s + "\n" + (await ocrSpace(buf, "doc.pdf", "application/pdf", { language: "arb", engine: "1" }))).trim();
    if (s.length >= 30) return s;
  }

  // Tier 3: Configured AI OCR in /admin/ai
  if (buf.length <= 4_000_000) {
    try {
      const { resolveProvider, ocrPdf } = await import("@/lib/ai/llm");
      if (await resolveProvider("general")) {
        const dataUrl = `data:application/pdf;base64,${Buffer.from(buf).toString("base64")}`;
        const ocr = await ocrPdf(dataUrl);
        if (ocr) return ocr;
      }
    } catch {}
  }
  return "";
}

/** Full 3-tier OCR for an announcement poster image URL (JPEG/PNG/WebP). */
export async function ocrImageSmart(url: string): Promise<string> {
  try {
    const res = await dzGetBuffer(url, 12_000, "image/*,*/*", 4_000_000);
    const ct = (res.contentType || "image/jpeg").split(";")[0];
    if (!ct.startsWith("image/")) return "";
    const buf = new Uint8Array(res.body);
    if (buf.length < 5_000 || buf.length > 4_000_000) return "";
    const ext = ct.includes("png") ? "png" : ct.includes("webp") ? "webp" : "jpg";

    // Tier 1: Local Tesseract
    const t = await tesseractImage(buf, ext);
    if (t.length >= 30) return t;

    // Tier 2: OCR.space Free API
    if (OCR_SPACE_KEY() && buf.length <= 1_000_000) {
      let s = await ocrSpace(buf, `poster.${ext}`, ct, { language: "fre", engine: "2" });
      if (s.length < 30) s = (s + "\n" + (await ocrSpace(buf, `poster.${ext}`, ct, { language: "arb", engine: "1" }))).trim();
      if (s.length >= 25) return s;
    }
    return "";
  } catch {
    return "";
  }
}
