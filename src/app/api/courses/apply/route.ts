import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getRequestMeta } from "@/lib/request-meta";
import { isRateLimited, recordHit } from "@/lib/rate-limit";

const APPLY_LIMIT = 5;
const APPLY_WINDOW_MS = 60 * 60_000; // 5 طلبات لكل IP في الساعة

const ALLOWED_MODES = new Set(["online_live", "recorded", "onsite", "hybrid"]);
const ALLOWED_SOURCES = new Set(["signup", "google_signin", "courses_page"]);

export async function POST(req: Request) {
  const session = await auth();
  const ip = (await getRequestMeta()).ip ?? "unknown";
  const rateKey = `course-apply:${ip}`;
  const gate = isRateLimited(rateKey, APPLY_LIMIT, APPLY_WINDOW_MS);
  if (gate.limited) {
    return NextResponse.json(
      { error: "تم إرسال عدة طلبات مؤخرًا — يرجى المحاولة بعد قليل." },
      { status: 429 },
    );
  }

  const body = (await req.json().catch(() => null)) as {
    professorName?: string;
    professorTitle?: string;
    courseTitle?: string;
    specialty?: string;
    mode?: string;
    description?: string;
    whatsapp?: string;
    priceNote?: string;
    source?: string;
  } | null;

  const professorName = (body?.professorName ?? "").trim().slice(0, 120);
  const professorTitle = (body?.professorTitle ?? "").trim().slice(0, 140) || null;
  const courseTitle = (body?.courseTitle ?? "").trim().slice(0, 160);
  const specialty = (body?.specialty ?? "").trim().slice(0, 80) || null;
  const mode = ALLOWED_MODES.has(body?.mode ?? "")
    ? (body?.mode as string)
    : "online_live";
  const description = (body?.description ?? "").trim().slice(0, 2500);
  const whatsapp = (body?.whatsapp ?? "").trim().slice(0, 120);
  const priceNote = (body?.priceNote ?? "").trim().slice(0, 80) || null;
  const source = ALLOWED_SOURCES.has(body?.source ?? "")
    ? (body?.source as string)
    : "courses_page";

  if (!professorName || !courseTitle || !description || !whatsapp) {
    return NextResponse.json(
      {
        error:
          "يرجى ملء الحقول الأساسية (اسم الأستاذ، عنوان الدورة، الشرح، رقم واتساب).",
      },
      { status: 400 },
    );
  }

  const created = await prisma.courseApplication.create({
    data: {
      userId: session?.user?.id ?? null,
      professorName,
      professorTitle,
      courseTitle,
      specialty,
      mode,
      description,
      whatsapp,
      priceNote,
      source,
      status: "pending",
    },
    select: { id: true },
  });

  recordHit(rateKey, APPLY_WINDOW_MS);

  return NextResponse.json({ ok: true, id: created.id });
}
