import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { canViewPaidCourses } from "@/lib/courses-flag";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id || !canViewPaidCourses(session?.user?.role)) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
  }

  const body = (await req.json().catch(() => null)) as {
    professorName?: string;
    courseTitle?: string;
    specialty?: string;
    description?: string;
    whatsapp?: string;
    priceNote?: string;
  } | null;

  const professorName = (body?.professorName ?? "").trim().slice(0, 120);
  const courseTitle = (body?.courseTitle ?? "").trim().slice(0, 160);
  const specialty = (body?.specialty ?? "").trim().slice(0, 80) || null;
  const description = (body?.description ?? "").trim().slice(0, 2000);
  const whatsapp = (body?.whatsapp ?? "").trim().slice(0, 120);
  const priceNote = (body?.priceNote ?? "").trim().slice(0, 80) || null;

  if (!professorName || !courseTitle || !description || !whatsapp) {
    return NextResponse.json(
      { error: "يرجى ملء الحقول الأساسية (اسم الأستاذ، عنوان الدورة، الشرح، واتساب)." },
      { status: 400 },
    );
  }

  const created = await prisma.courseApplication.create({
    data: {
      userId: session.user.id,
      professorName,
      courseTitle,
      specialty,
      description,
      whatsapp,
      priceNote,
      status: "pending",
    },
    select: { id: true },
  });

  return NextResponse.json({ ok: true, id: created.id });
}
