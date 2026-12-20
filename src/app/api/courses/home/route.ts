import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { canViewPaidCourses, PAID_COURSES_PUBLIC } from "@/lib/courses-flag";
import { DEMO_COURSES, listCoursesWithStats } from "@/lib/courses";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await auth();
  const role = session?.user?.role;

  if (!canViewPaidCourses(role)) {
    return NextResponse.json({
      visible: false,
      adminOnly: !PAID_COURSES_PUBLIC,
      courses: [],
    });
  }

  try {
    const dbCourses = await listCoursesWithStats({
      userId: session?.user?.id ?? null,
      onlyPublished: true,
      limit: 6,
    });

    const isDemoFallback = dbCourses.length === 0;
    const courses = isDemoFallback ? DEMO_COURSES : dbCourses;

    return NextResponse.json({
      visible: true,
      adminOnly: !PAID_COURSES_PUBLIC,
      isDemoFallback,
      courses,
    });
  } catch {
    return NextResponse.json({
      visible: true,
      adminOnly: !PAID_COURSES_PUBLIC,
      isDemoFallback: true,
      courses: DEMO_COURSES,
    });
  }
}
