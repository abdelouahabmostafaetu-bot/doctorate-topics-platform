import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { canViewPaidCourses } from "@/lib/courses-flag";
import { resolveCourseId } from "@/lib/courses";

export async function POST(
  req: Request,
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

  const body = (await req.json().catch(() => null)) as {
    stars?: number;
    comment?: string;
  } | null;

  const stars = Math.round(Number(body?.stars));
  if (!Number.isInteger(stars) || stars < 1 || stars > 5) {
    return NextResponse.json(
      { error: "التقييم يجب أن يكون بين 1 و 5 نجوم" },
      { status: 400 },
    );
  }

  const comment =
    typeof body?.comment === "string" ? body.comment.trim().slice(0, 400) : null;

  const course = await prisma.paidCourse.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!course) {
    return NextResponse.json({ error: "الدورة غير موجودة" }, { status: 404 });
  }

  await prisma.courseRating.upsert({
    where: { courseId_userId: { courseId: id, userId } },
    create: { courseId: id, userId, stars, comment: comment || null },
    update: { stars, ...(comment !== null ? { comment: comment || null } : {}) },
  });

  const allRatings = await prisma.courseRating.findMany({
    where: { courseId: id },
    select: { stars: true },
  });

  const ratingsCount = allRatings.length;
  const avgRating =
    ratingsCount > 0
      ? Math.round(
          (allRatings.reduce((sum, r) => sum + r.stars, 0) / ratingsCount) * 10,
        ) / 10
      : 0;

  return NextResponse.json({ myRating: stars, avgRating, ratingsCount });
}
