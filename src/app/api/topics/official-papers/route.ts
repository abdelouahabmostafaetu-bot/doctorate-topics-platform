import { createHash, randomUUID, timingSafeEqual } from "node:crypto";
import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { deleteFile, uploadFile } from "@/lib/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_MIMES = new Map<string, string>([
  ["image/jpeg", "jpg"],
  ["image/jpg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["application/pdf", "pdf"],
]);

const MAX_FILE_BYTES = 12 * 1024 * 1024; // 12 MB per file

async function requireAdminSession() {
  const session = await auth();
  const role = session?.user?.role;
  if (!session?.user?.id || (role !== "ADMIN" && role !== "SUPER_ADMIN")) {
    return null;
  }
  return session.user;
}

// رفع دون متصفح من Muse: ترويسة x-feed-key تطابق FEED_INGEST_KEY
// (نفس مفتاح إعلانات الموجز، مقارنة ثابتة الزمن، إغلاق كامل إن غاب).
function feedKeyOk(request: NextRequest): boolean {
  const secret = process.env.FEED_INGEST_KEY;
  const given = request.headers.get("x-feed-key") ?? "";
  if (!secret || !given) return false;
  const a = createHash("sha256").update(given).digest();
  const b = createHash("sha256").update(secret).digest();
  return timingSafeEqual(a, b);
}

async function authorized(request: NextRequest): Promise<boolean> {
  if (feedKeyOk(request)) return true;
  return (await requireAdminSession()) !== null;
}

function inferMime(file: File): string | null {
  const lowerType = (file.type || "").toLowerCase();
  if (ALLOWED_MIMES.has(lowerType)) return lowerType === "image/jpg" ? "image/jpeg" : lowerType;
  const lowerName = (file.name || "").toLowerCase();
  if (lowerName.endsWith(".pdf")) return "application/pdf";
  if (lowerName.endsWith(".png")) return "image/png";
  if (lowerName.endsWith(".webp")) return "image/webp";
  if (lowerName.endsWith(".jpg") || lowerName.endsWith(".jpeg")) return "image/jpeg";
  return null;
}

const INTERNAL_ASSET_PREFIX = "/api/topics/official-assets/";

export async function POST(request: NextRequest) {
  if (!(await authorized(request))) {
    return NextResponse.json({ ok: false, error: "غير مصرح" }, { status: 403 });
  }

  try {
    const formData = await request.formData();
    const topicId = String(formData.get("topicId") || "").trim();
    if (!/^[a-fA-F0-9]{24}$/.test(topicId)) {
      return NextResponse.json({ ok: false, error: "معرّف الموضوع غير صالح" }, { status: 400 });
    }

    const topic = await prisma.topic.findUnique({ where: { id: topicId } });
    if (!topic) {
      return NextResponse.json({ ok: false, error: "الموضوع غير موجود" }, { status: 404 });
    }

    const uploadedInputs = formData.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
    if (uploadedInputs.length === 0) {
      return NextResponse.json({ ok: false, error: "اختر صورة أو ملف PDF لرفعه" }, { status: 400 });
    }

    const addedFiles: Array<{
      kind: "official_paper";
      url: string;
      fileName: string;
      sizeBytes: number;
      uploadedAt: Date;
    }> = [];

    for (const file of uploadedInputs) {
      const mime = inferMime(file);
      if (!mime) {
        return NextResponse.json(
          { ok: false, error: `صيغة غير مدعومة (${file.name}). الصيغ المسموحة: JPG, PNG, WEBP, PDF` },
          { status: 400 },
        );
      }
      if (file.size > MAX_FILE_BYTES) {
        return NextResponse.json(
          { ok: false, error: `حجم الملف (${file.name}) يتجاوز 12 ميغابايت` },
          { status: 400 },
        );
      }

      const ext = ALLOWED_MIMES.get(mime) || "bin";
      const buffer = Buffer.from(await file.arrayBuffer());
      const cleanName =
        (file.name || `official-paper.${ext}`)
          .replace(/[^\w.\-\u0600-\u06FF ]+/g, "_")
          .trim() || `official-paper.${ext}`;

      let url: string | null = null;

      // 1) المحاولة عبر Cloudflare R2 إن كان مضبوطًا ويعمل
      if (
        process.env.STORAGE_ENDPOINT &&
        process.env.STORAGE_ACCESS_KEY &&
        process.env.STORAGE_SECRET_KEY &&
        process.env.STORAGE_BUCKET
      ) {
        try {
          const safeAscii = cleanName.replace(/[^A-Za-z0-9._-]/g, "-").slice(0, 60) || `paper.${ext}`;
          const key = `topics/${topic.id}/official-${Date.now()}-${randomUUID().slice(0, 6)}-${safeAscii}`;
          url = await uploadFile(buffer, key, mime);
        } catch (storageErr) {
          console.warn("R2 upload failed for official paper, falling back to MongoDB asset:", storageErr);
          url = null;
        }
      }

      // 2) الحفظ المضمون في MongoDB عند غياب أو تعطل R2
      if (!url) {
        const asset = await prisma.topicOfficialAsset.create({
          data: {
            topicId: topic.id,
            fileName: cleanName,
            mimeType: mime,
            sizeBytes: buffer.byteLength,
            data: buffer,
          },
        });
        url = `${INTERNAL_ASSET_PREFIX}${asset.id}`;
      }

      addedFiles.push({
        kind: "official_paper",
        url,
        fileName: cleanName,
        sizeBytes: buffer.byteLength,
        uploadedAt: new Date(),
      });
    }

    const nextFiles = [...topic.files, ...addedFiles];
    await prisma.topic.update({
      where: { id: topic.id },
      data: { files: { set: nextFiles } },
    });

    revalidatePath(`/topics/${topic.slug}`);
    revalidatePath(`/admin/topics/${topic.id}`);

    return NextResponse.json({
      ok: true,
      files: nextFiles.filter((f) => f.kind === "official_paper"),
    });
  } catch (error) {
    console.error("Official paper upload error:", error);
    return NextResponse.json(
      { ok: false, error: "تعذّر رفع الملفات، حاول مجددًا" },
      { status: 500 },
    );
  }
}

export async function DELETE(request: NextRequest) {
  if (!(await authorized(request))) {
    return NextResponse.json({ ok: false, error: "غير مصرح" }, { status: 403 });
  }

  try {
    const body = (await request.json()) as { topicId?: string; url?: string };
    const topicId = String(body.topicId || "").trim();
    const targetUrl = String(body.url || "").trim();
    if (!/^[a-fA-F0-9]{24}$/.test(topicId) || !targetUrl) {
      return NextResponse.json({ ok: false, error: "بيانات غير صالحة" }, { status: 400 });
    }

    const topic = await prisma.topic.findUnique({ where: { id: topicId } });
    if (!topic) {
      return NextResponse.json({ ok: false, error: "الموضوع غير موجود" }, { status: 404 });
    }

    const remaining = topic.files.filter(
      (f) => !(f.kind === "official_paper" && f.url === targetUrl),
    );

    await prisma.topic.update({
      where: { id: topic.id },
      data: { files: { set: remaining } },
    });

    if (targetUrl.startsWith(INTERNAL_ASSET_PREFIX)) {
      const assetId = targetUrl.slice(INTERNAL_ASSET_PREFIX.length).split("?")[0];
      if (/^[a-fA-F0-9]{24}$/.test(assetId)) {
        await prisma.topicOfficialAsset.deleteMany({ where: { id: assetId } });
      }
    } else {
      await deleteFile(targetUrl);
    }

    revalidatePath(`/topics/${topic.slug}`);
    revalidatePath(`/admin/topics/${topic.id}`);

    return NextResponse.json({
      ok: true,
      files: remaining.filter((f) => f.kind === "official_paper"),
    });
  } catch (error) {
    console.error("Official paper delete error:", error);
    return NextResponse.json(
      { ok: false, error: "تعذّر حذف الملف" },
      { status: 500 },
    );
  }
}
