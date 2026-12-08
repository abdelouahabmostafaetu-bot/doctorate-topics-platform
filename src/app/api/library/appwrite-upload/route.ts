import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { LIBRARY_CHUNK_BYTES, libraryConfig, makeUploadTicket, readUploadTicket, uploadLibraryChunk } from "@/lib/library-appwrite";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function readBounded(request: Request, limit: number): Promise<Uint8Array> {
  if (!request.body) throw new Error("Empty upload.");
  const reader = request.body.getReader(); const parts: Uint8Array[] = []; let length = 0;
  try {
    for (;;) { const {done, value} = await reader.read(); if (done) break; length += value.byteLength; if (length > limit) { await reader.cancel(); throw new Error("Upload chunk too large."); } parts.push(value); }
  } finally { reader.releaseLock(); }
  const all = new Uint8Array(length); let offset = 0; for (const part of parts) { all.set(part, offset); offset += part.byteLength; } return all;
}
export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id || !["ADMIN", "SUPER_ADMIN"].includes(session.user.role || "")) return NextResponse.json({error:"Admins only."}, {status:403});
  const config = libraryConfig();
  if (!config) return NextResponse.json({error:"Appwrite library storage is not configured. Check the server environment variables."}, {status:503});
  try {
    if (request.headers.get("content-type")?.startsWith("application/json")) {
      const input = await request.json() as {kind?: string; name?: string; type?: string; size?: number};
      const ticket = makeUploadTicket(session.user.id, {kind:String(input.kind || ""), name:String(input.name || ""), type:String(input.type || ""), size:Number(input.size)}, config.secret);
      return NextResponse.json({ticket, chunkSize:LIBRARY_CHUNK_BYTES});
    }
    const ticket = readUploadTicket(request.headers.get("x-library-ticket") || "", session.user.id, config.secret);
    if (!ticket) return NextResponse.json({error:"Upload session expired or invalid. Retry the upload."}, {status:400});
    const startText = request.headers.get("x-library-start") || "";
    if (!/^\d{1,12}$/.test(startText)) return NextResponse.json({error:"Invalid upload offset."}, {status:400});
    const start = Number(startText);
    const bytes = await readBounded(request, LIBRARY_CHUNK_BYTES);
    await uploadLibraryChunk(config, ticket, start, bytes);
    const complete = start + bytes.length === ticket.size;
    return NextResponse.json({complete, ...(complete ? {url:`/api/library/assets/${ticket.id}`} : {})});
  } catch (error) {
    const message = error instanceof Error ? error.message : "Upload failed.";
    const safe = ["Invalid file type.", "Book must be at most 200 MB.", "Cover must be at most 10 MB.", "Please choose a PDF book.", "Choose a PNG, JPG or WebP cover.", "Invalid upload chunk.", "The file does not match the selected format.", "Upload chunk too large.", "Appwrite rejected the upload. Check permissions, bucket file types and size limit.", "Appwrite did not confirm that all chunks were uploaded."].includes(message) ? message : "Unable to upload to Appwrite. Check the storage configuration and try again.";
    return NextResponse.json({error:safe}, {status:400});
  }
}
