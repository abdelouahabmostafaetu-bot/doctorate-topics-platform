// إنشاء مواضيع اختبارات جديدة مباشرة من Muse دون متصفح.
// الحماية: ترويسة x-feed-key تطابق FEED_INGEST_KEY (نفس مفتاح
// إعلانات الموجز والورقة الرسمية، مقارنة ثابتة الزمن، إغلاق كامل
// إن غاب المفتاح). المسار مستثنى في middleware وauth.config لأنه
// يدير مصادقته ذاتيًا هنا، ولا يقبل أي طلب دون المفتاح الصحيح.
// يرفض slug موجودًا أصلًا (لا تكرار ولا استبدال صامت).

import { createHash, timingSafeEqual } from "node:crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { allocateManualLegacyId } from "@/lib/topic-helpers";
import { deleteFile } from "@/lib/storage";
import { TOPICS_TAG } from "@/lib/topic-cache";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function feedKeyOk(req: NextRequest): boolean {
  const secret = process.env.FEED_INGEST_KEY;
  const given = req.headers.get("x-feed-key") ?? "";
  if (!secret || !given) return false; // fail closed
  const a = createHash("sha256").update(given).digest();
  const b = createHash("sha256").update(secret).digest();
  return timingSafeEqual(a, b);
}

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function cleanStr(v: unknown, max: number): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

function cleanInt(v: unknown): number | null {
  return typeof v === "number" && Number.isInteger(v) ? v : null;
}

type ProblemInput = {
  problemNumber: number;
  title: string;
  difficulty: "easy" | "medium" | "hard";
  tags: string[];
  statement: string;
  remark?: string;
};

type TopicInput = {
  slug: string;
  title: string;
  examType: "general" | "specialty";
  year: number;
  universitySlug: string;
  university?: { name: string; nameAr: string };
  specialtySlug: string;
  source: string;
  examNumber: number | null;
  coefficient: number | null;
  durationMinutes: number | null;
  examDate: Date | null;
  problems: ProblemInput[];
};

function validate(raw: unknown): TopicInput | string {
  if (!raw || typeof raw !== "object") return "not an object";
  const r = raw as Record<string, unknown>;
  const slug = cleanStr(r.slug, 200);
  const title = cleanStr(r.title, 400);
  const examType = r.examType;
  const year = cleanInt(r.year);
  const universitySlug = cleanStr(r.universitySlug, 120);
  const universityRaw =
    r.university && typeof r.university === "object"
      ? (r.university as Record<string, unknown>)
      : null;
  const university = universityRaw
    ? {
        name: cleanStr(universityRaw.name, 200),
        nameAr: cleanStr(universityRaw.nameAr, 200),
      }
    : undefined;
  const specialtySlug = cleanStr(r.specialtySlug, 120);
  const source = cleanStr(r.source, 2000);
  if (!SLUG_RE.test(slug)) return "slug invalid";
  if (!title) return "title missing";
  if (examType !== "general" && examType !== "specialty")
    return "examType must be general|specialty";
  if (!year || year < 1990 || year > 2100) return "year invalid";
  if (!universitySlug || !specialtySlug)
    return "universitySlug/specialtySlug missing";
  if (!SLUG_RE.test(universitySlug)) return "universitySlug invalid";
  if (university && (!university.name || !university.nameAr))
    return "university name/nameAr missing";
  if (!source) return "source missing";

  let examDate: Date | null = null;
  if (typeof r.examDate === "string" && r.examDate) {
    const d = new Date(r.examDate);
    if (Number.isNaN(d.getTime())) return "examDate invalid";
    examDate = d;
  }

  if (!Array.isArray(r.problems) || r.problems.length === 0 || r.problems.length > 20)
    return "problems must be 1..20";
  const problems: ProblemInput[] = [];
  for (const [i, praw] of r.problems.entries()) {
    if (!praw || typeof praw !== "object") return `problem ${i + 1} not an object`;
    const p = praw as Record<string, unknown>;
    const statement = cleanStr(p.statement, 30000);
    if (!statement) return `problem ${i + 1} statement missing`;
    const difficulty =
      p.difficulty === "easy" || p.difficulty === "hard" ? p.difficulty : "medium";
    problems.push({
      problemNumber: cleanInt(p.problemNumber) ?? i + 1,
      title: cleanStr(p.title, 200),
      difficulty,
      tags: Array.isArray(p.tags)
        ? p.tags.map((t) => cleanStr(t, 80)).filter(Boolean).slice(0, 20)
        : [],
      statement,
      remark: cleanStr(p.remark, 1000) || undefined,
    });
  }

  return {
    slug,
    title,
    examType,
    year,
    universitySlug,
    university,
    specialtySlug,
    source,
    examNumber: cleanInt(r.examNumber),
    coefficient: cleanInt(r.coefficient),
    durationMinutes: cleanInt(r.durationMinutes),
    examDate,
    problems,
  };
}

// POST { topics: [...] } أو موضوع واحد مباشرة
export async function POST(req: NextRequest) {
  if (!feedKeyOk(req))
    return NextResponse.json({ ok: false, error: "غير مصرح" }, { status: 403 });

  let payload: unknown;
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }
  const list: unknown[] = Array.isArray(
    (payload as { topics?: unknown })?.topics,
  )
    ? ((payload as { topics: unknown[] }).topics)
    : [payload];
  if (list.length === 0 || list.length > 10)
    return NextResponse.json(
      { ok: false, error: "Send 1 to 10 topics" },
      { status: 400 },
    );

  const created: Array<{ slug: string; id: string; url: string }> = [];
  const errors: string[] = [];

  for (const raw of list) {
    const item = validate(raw);
    if (typeof item === "string") {
      errors.push(item);
      continue;
    }
    try {
      const existing = await prisma.topic.findUnique({
        where: { slug: item.slug },
        select: { id: true },
      });
      if (existing) {
        errors.push(`duplicate slug: ${item.slug}`);
        continue;
      }
      let university = await prisma.university.findUnique({
        where: { slug: item.universitySlug },
        select: { id: true },
      });
      if (!university && item.university) {
        // تسجيل جامعة جديدة صراحةً بأمر المالك، بنفس مفتاح الموجز.
        university = await prisma.university.create({
          data: {
            name: item.university.name,
            nameAr: item.university.nameAr,
            slug: item.universitySlug,
          },
          select: { id: true },
        });
      }
      if (!university) {
        errors.push(`university not found: ${item.universitySlug}`);
        continue;
      }
      const specialty = await prisma.specialty.findUnique({
        where: { slug: item.specialtySlug },
        select: { id: true },
      });
      if (!specialty) {
        errors.push(`specialty not found: ${item.specialtySlug}`);
        continue;
      }
      const topic = await prisma.topic.create({
        data: {
          // legacyId فريد سالب كما في إنشاء الأدمين اليدوي:
          // MongoDB لا يقبل أكثر من null واحد في فهرس unique
          legacyId: await allocateManualLegacyId(),
          slug: item.slug,
          title: item.title,
          examType: item.examType,
          year: item.year,
          universityId: university.id,
          specialtyId: specialty.id,
          source: item.source,
          examNumber: item.examNumber,
          coefficient: item.coefficient,
          durationMinutes: item.durationMinutes,
          examDate: item.examDate,
          problems: item.problems,
          files: [],
          status: "published",
        },
        select: { id: true, slug: true },
      });
      revalidatePath(`/topics/${topic.slug}`);
      created.push({
        slug: topic.slug,
        id: topic.id,
        url: `https://docmathdz.dev/topics/${topic.slug}`,
      });
    } catch (e) {
      errors.push(
        `create failed: ${item.slug}: ${e instanceof Error ? e.message.slice(0, 200) : "unknown"}`,
      );
    }
  }

  return NextResponse.json(
    { ok: errors.length === 0, created, errors },
    { status: errors.length ? (created.length ? 207 : 400) : 200 },
  );
}

// PATCH { slug, problemNumber, find, replace } — تصحيح خطأ نسخ واحد
// في نص تمرين، بمفتاح الموجز نفسه. استبدال حرفي دقيق: يرفض إن لم
// يوجد النص أو وُجد أكثر من مرة في التمرين المحدد، فلا تعديل صامت
// ولا واسع. يعيد عدد الاستبدالات (1 دائمًا عند النجاح).
export async function PATCH(req: NextRequest) {
  if (!feedKeyOk(req))
    return NextResponse.json({ ok: false, error: "غير مصرح" }, { status: 403 });

  let payload: unknown;
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }
  const r = (payload ?? {}) as Record<string, unknown>;
  const slug = cleanStr(r.slug, 200);
  const problemNumber = cleanInt(r.problemNumber);
  const find = typeof r.find === "string" ? r.find : "";
  const replace = typeof r.replace === "string" ? r.replace : "";
  if (!SLUG_RE.test(slug) || !problemNumber || !find || find.length > 2000 || replace.length > 2000 || find === replace)
    return NextResponse.json({ ok: false, error: "slug/problemNumber/find/replace invalid" }, { status: 400 });

  const topic = await prisma.topic.findUnique({
    where: { slug },
    select: { id: true, problems: true },
  });
  if (!topic)
    return NextResponse.json({ ok: false, error: "topic not found" }, { status: 404 });

  const problems = topic.problems ?? [];
  const idx = problems.findIndex((p) => p.problemNumber === problemNumber);
  if (idx < 0)
    return NextResponse.json({ ok: false, error: "problem not found" }, { status: 404 });
  const statement = problems[idx].statement ?? "";
  const occurrences = statement.split(find).length - 1;
  if (occurrences !== 1)
    return NextResponse.json(
      { ok: false, error: `find occurs ${occurrences} times, expected exactly 1` },
      { status: 409 },
    );

  const updated = problems.map((p, i) =>
    i === idx ? { ...p, statement: statement.replace(find, replace) } : p,
  );
  await prisma.topic.update({
    where: { id: topic.id },
    data: { problems: updated },
  });
  revalidatePath(`/topics/${slug}`);
  return NextResponse.json({ ok: true, slug, problemNumber, replacements: 1 });
}

// DELETE { slugs: [...] } — حذف نسخ مكررة مؤكدة فقط، بمفتاح الموجز.
// ينظف ملفات التخزين وأصول الورقة الرسمية كما في إجراء الأدمين.
export async function DELETE(req: NextRequest) {
  if (!feedKeyOk(req))
    return NextResponse.json({ ok: false, error: "غير مصرح" }, { status: 403 });
  let payload: unknown;
  try { payload = await req.json(); } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }
  const slugs = (payload as { slugs?: unknown })?.slugs;
  if (!Array.isArray(slugs) || slugs.length === 0 || slugs.length > 40 ||
      slugs.some((s) => typeof s !== "string" || !SLUG_RE.test(s)))
    return NextResponse.json({ ok: false, error: "slugs must be 1..40 valid slugs" }, { status: 400 });
  const deleted: string[] = []; const errors: string[] = [];
  for (const slug of slugs as string[]) {
    try {
      const topic = await prisma.topic.findUnique({ where: { slug } });
      if (!topic) { errors.push(`not found: ${slug}`); continue; }
      await Promise.all(topic.files
        .filter((f) => !f.url.startsWith("/api/topics/official-assets/"))
        .map((f) => deleteFile(f.url)));
      await prisma.topicOfficialAsset.deleteMany({ where: { topicId: topic.id } });
      await prisma.topic.delete({ where: { id: topic.id } });
      revalidatePath(`/topics/${slug}`);
      deleted.push(slug);
    } catch (e) { errors.push(`delete failed: ${slug}: ${e instanceof Error ? e.message.slice(0,200) : "unknown"}`); }
  }
  revalidateTag(TOPICS_TAG); revalidatePath("/"); revalidatePath("/search");
  return NextResponse.json({ ok: errors.length === 0, deleted, errors },
    { status: errors.length ? (deleted.length ? 207 : 400) : 200 });
}
