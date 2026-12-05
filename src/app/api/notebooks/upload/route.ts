import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { requireNotesAdminApi } from "@/lib/notes-admin";
import { uploadFile } from "@/lib/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_TYPES = new Map<string, string>([
  ["image/jpeg", "jpg"],
  ["image/jpg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["image/gif", "gif"],
]);

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

export async function POST(request: NextRequest) {
  const denied = await requireNotesAdminApi();
  if (denied) return denied;

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const kind = formData.get("kind") === "chapter" ? "images" : "covers";

    if (!(file instanceof File)) {
      return NextResponse.json(
        { success: false, error: "Please choose an image file." },
        { status: 400 },
      );
    }

    const ext = ALLOWED_TYPES.get(file.type.toLowerCase());
    if (!ext) {
      return NextResponse.json(
        { success: false, error: "Only JPG, PNG, WEBP, or GIF images are allowed." },
        { status: 400 },
      );
    }

    if (file.size <= 0 || file.size > MAX_BYTES) {
      return NextResponse.json(
        { success: false, error: "Image size must be under 5 MB." },
        { status: 400 },
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const key = `notebooks/${kind}/${Date.now()}-${randomUUID().slice(0, 8)}.${ext}`;
    const url = await uploadFile(buffer, key, file.type.toLowerCase());

    return NextResponse.json({ success: true, url });
  } catch (error) {
    console.error("Notebook image upload error:", error);
    const msg =
      error instanceof Error && error.message.includes("STORAGE_")
        ? "Cloud storage is not configured on this server — please paste an image URL instead."
        : "Failed to upload image.";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
