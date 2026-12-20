import "server-only";
import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";

export const LIBRARY_CHUNK_BYTES = 5 * 1024 * 1024;
const MAX_BOOK_BYTES = 200 * 1024 * 1024;
const MAX_COVER_BYTES = 10 * 1024 * 1024;
const ID = /^lib[bc]-[0-9a-f]{30}$/;
const PREFIX = "/api/library/assets/";

type Kind = "book" | "cover";
export type UploadTicket = { id: string; userId: string; kind: Kind; name: string; type: string; size: number; expires: number };
type AppwriteConfig = { endpoint: string; project: string; bucket: string; key: string; secret: string };

/** Reuse the reader's project and bucket. The reader's existing key stays server-side. */
export function libraryConfig(): AppwriteConfig | null {
  const endpoint = process.env.TOPIC_PDF_APPWRITE_ENDPOINT || process.env.APPWRITE_ENDPOINT || "https://fra.cloud.appwrite.io/v1";
  const project = process.env.TOPIC_PDF_APPWRITE_PROJECT || process.env.APPWRITE_PROJECT_ID;
  const bucket = process.env.TOPIC_PDF_APPWRITE_BUCKET || process.env.APPWRITE_LIBRARY_BUCKET || "library";
  const key = process.env.TOPIC_PDF_APPWRITE_KEY || process.env.APPWRITE_API_KEY;
  const secret = process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET;
  if (endpoint !== "https://fra.cloud.appwrite.io/v1" || !project || !bucket || !key || !secret ||
      ![project, bucket].every((value) => /^[a-zA-Z0-9._-]{1,36}$/.test(value))) return null;
  return { endpoint, project, bucket, key, secret };
}

function signature(payload: string, secret: string): Buffer {
  return createHmac("sha256", secret).update("library-upload-v1:").update(payload).digest();
}
export function makeUploadTicket(userId: string, input: { kind: string; name: string; type: string; size: number }, secret: string): string {
  const kind = input.kind;
  if (kind !== "book" && kind !== "cover") throw new Error("Invalid file type.");
  if (!Number.isSafeInteger(input.size) || input.size < 1 || input.size > (kind === "book" ? MAX_BOOK_BYTES : MAX_COVER_BYTES)) throw new Error(kind === "book" ? "Book must be at most 200 MB." : "Cover must be at most 10 MB.");
  const ext = input.name.toLowerCase().match(/\.(pdf|png|jpe?g|webp)$/)?.[1];
  if (!ext || (kind === "book" ? ext !== "pdf" : ext === "pdf")) throw new Error(kind === "book" ? "Please choose a PDF book." : "Choose a PNG, JPG or WebP cover.");
  const type = ext === "pdf" ? "application/pdf" : ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : "image/jpeg";
  const ticket: UploadTicket = { id: `lib${kind === "book" ? "b" : "c"}-${randomUUID().replaceAll("-", "").slice(0,30)}`, userId, kind, name: `${kind}.${ext}`, type, size: input.size, expires: Date.now() + 2 * 60 * 60 * 1000 };
  const payload = Buffer.from(JSON.stringify(ticket)).toString("base64url");
  return `${payload}.${signature(payload, secret).toString("base64url")}`;
}
export function readUploadTicket(token: string, userId: string, secret: string): UploadTicket | null {
  try {
    if (token.length > 4096) return null;
    const parts = token.split("."); if (parts.length !== 2) return null;
    const supplied = Buffer.from(parts[1], "base64url"), expected = signature(parts[0], secret);
    if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) return null;
    const t = JSON.parse(Buffer.from(parts[0], "base64url").toString()) as UploadTicket;
    if (!ID.test(t.id) || t.userId !== userId || !["book", "cover"].includes(t.kind) ||
        !Number.isSafeInteger(t.size) || t.size < 1 || t.size > (t.kind === "book" ? MAX_BOOK_BYTES : MAX_COVER_BYTES) ||
        !Number.isSafeInteger(t.expires) || t.expires <= Date.now() || typeof t.name !== "string" || typeof t.type !== "string") return null;
    return t;
  } catch { return null; }
}
export function validLibraryAssetId(id: string): boolean { return ID.test(id); }
export function libraryAssetIdFromUrl(value: string): string | null {
  if (!value.startsWith(PREFIX)) return null;
  const id = value.slice(PREFIX.length);
  return validLibraryAssetId(id) ? id : null;
}
export function validFirstChunk(ticket: UploadTicket, bytes: Uint8Array): boolean {
  if (ticket.type === "application/pdf") return Buffer.from(bytes.subarray(0,5)).toString() === "%PDF-";
  if (ticket.type === "image/png") return Buffer.from(bytes.subarray(0,8)).equals(Buffer.from([137,80,78,71,13,10,26,10]));
  if (ticket.type === "image/jpeg") return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (ticket.type === "image/webp") return Buffer.from(bytes.subarray(0,4)).toString() === "RIFF" && Buffer.from(bytes.subarray(8,12)).toString() === "WEBP";
  return false;
}
function providerHeaders(c: AppwriteConfig): Record<string,string> { return { "X-Appwrite-Project": c.project, "X-Appwrite-Key": c.key }; }
function fileBase(c: AppwriteConfig) { return `${c.endpoint}/storage/buckets/${c.bucket}/files`; }
export async function uploadLibraryChunk(c: AppwriteConfig, ticket: UploadTicket, start: number, bytes: Uint8Array, request: typeof fetch = fetch): Promise<void> {
  const end = start + bytes.byteLength - 1;
  if (!Number.isSafeInteger(start) || start < 0 || start % LIBRARY_CHUNK_BYTES !== 0 || start >= ticket.size || bytes.byteLength !== Math.min(LIBRARY_CHUNK_BYTES, ticket.size - start)) throw new Error("Invalid upload chunk.");
  if (start === 0 && !validFirstChunk(ticket, bytes)) throw new Error("The file does not match the selected format.");
  const body = new FormData(); body.set("fileId", ticket.id);
  body.set("file", new Blob([new Uint8Array(bytes)], {type: ticket.type}), ticket.name);
  // API key creates a private file by default. The bucket must not grant public access.
  const headers: Record<string,string> = providerHeaders(c);
  if (ticket.size > LIBRARY_CHUNK_BYTES) {
    headers["Content-Range"] = `bytes ${start}-${end}/${ticket.size}`;
    if (start > 0) headers["X-Appwrite-ID"] = ticket.id;
  }
  const response = await request(fileBase(c), { method:"POST", headers, body, redirect:"error", cache:"no-store", signal:AbortSignal.timeout(60_000) });
  if (!response.ok) { await response.body?.cancel(); throw new Error("Appwrite rejected the upload. Check permissions, bucket file types and size limit."); }
  const result = await response.json() as { $id?: string; chunksUploaded?: number; chunksTotal?: number };
  if (result.$id !== ticket.id) throw new Error("Appwrite returned an unexpected file ID.");
  if (end + 1 === ticket.size && ticket.size > LIBRARY_CHUNK_BYTES && (typeof result.chunksUploaded !== "number" || result.chunksUploaded !== result.chunksTotal)) throw new Error("Appwrite did not confirm that all chunks were uploaded.");
}
export async function getLibraryAsset(c: AppwriteConfig, id: string, range: string | null): Promise<Response> {
  if (!validLibraryAssetId(id)) throw new Error("Invalid file ID.");
  return fetch(`${fileBase(c)}/${id}/view`, { headers:{...providerHeaders(c), ...(range ? {Range: range} : {})}, redirect:"error", cache:"no-store", signal:AbortSignal.timeout(30_000) });
}
export async function deleteLibraryAsset(value: string): Promise<boolean> {
  const id = libraryAssetIdFromUrl(value); if (!id) return false;
  const c = libraryConfig(); if (!c) return true;
  try {
    const result = await fetch(`${fileBase(c)}/${id}`, {method:"DELETE", headers:providerHeaders(c), redirect:"error", signal:AbortSignal.timeout(30_000)});
    if (!result.ok && result.status !== 404) console.error("Library Appwrite deletion failed:", result.status);
  } catch { console.error("Library Appwrite deletion failed."); }
  return true;
}
