import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { canViewPaidCourses } from "@/lib/courses-flag";
import { resolveCourseId } from "@/lib/courses";

export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId || !canViewPaidCourses(session?.user?.role)) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
  }

  const { id: rawId } = await context.params;
  const id = await resolveCourseId(rawId);
  if (!id) {
    return NextResponse.json({ error: "معرّف دورة غير صالح" }, { status: 400 });
  }

  const course = await prisma.paidCourse.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!course) {
    return NextResponse.json({ error: "الدورة غير موجودة" }, { status: 404 });
  }

  const existing = await prisma.courseLike.findUnique({
    where: { courseId_userId: { courseId: id, userId } },
    select: { id: true },
  });

  let liked = false;
  if (existing) {
    await prisma.courseLike.delete({ where: { id: existing.id } });
    liked = false;
  } else {
    await prisma.courseLike.create({ data: { courseId: id, userId } });
    liked = true;
  }

  const likesCount = await prisma.courseLike.count({ where: { courseId: id } });
  return NextResponse.json({ liked, likesCount });
}
