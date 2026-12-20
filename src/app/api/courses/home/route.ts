import { NextResponse } from "next/server";
import { auth } from "@/auth";
import {
  canViewPaidCourses,
  isAdminRole,
  PAID_COURSES_PUBLIC,
} from "@/lib/courses-flag";
import { DEMO_COURSES, listCoursesWithStats } from "@/lib/courses";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await auth();
  const role = session?.user?.role;
  const isAdmin = isAdminRole(role);

  if (!canViewPaidCourses(role)) {
    return NextResponse.json({
      visible: false,
      adminOnly: !PAID_COURSES_PUBLIC,
      isAdmin,
      courses: [],
    });
  }

  try {
    const dbCourses = await listCoursesWithStats({
      userId: session?.user?.id ?? null,
      onlyPublished: true,
      limit: 6,
    });

    // الأمثلة التجريبية تظهر للأدمن فقط عند عدم وجود دورات حقيقية بعد
    const isDemoFallback = dbCourses.length === 0 && isAdmin;
    const courses = isDemoFallback ? DEMO_COURSES : dbCourses;

    return NextResponse.json({
      visible: courses.length > 0,
      adminOnly: !PAID_COURSES_PUBLIC,
      isAdmin,
      isDemoFallback,
      courses,
    });
  } catch {
    return NextResponse.json({
      visible: isAdmin,
      adminOnly: !PAID_COURSES_PUBLIC,
      isAdmin,
      isDemoFallback: isAdmin,
      courses: isAdmin ? DEMO_COURSES : [],
    });
  }
}
