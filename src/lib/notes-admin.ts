// صلاحية دفاتر الملاحظات (/notes): للمشرفين (ADMIN) والمدير الأعلى (SUPER_ADMIN) فقط
import { NextResponse } from "next/server";
import { redirect } from "next/navigation";
import { auth } from "@/auth";

export type NotesAdmin = { id: string; role: "ADMIN" | "SUPER_ADMIN" };

/** المشرف الحالي أو null (للفحص الآمن دون إعادة توجيه) */
export async function getNotesAdmin(): Promise<NotesAdmin | null> {
  const session = await auth();
  const user = session?.user;
  if (!user?.id || user.blocked) return null;
  if (user.role !== "ADMIN" && user.role !== "SUPER_ADMIN") return null;
  return { id: user.id, role: user.role };
}

/** للصفحات: غير المشرف يعود إلى صفحة القهوة */
export async function requireNotesAdmin(): Promise<NotesAdmin> {
  const admin = await getNotesAdmin();
  if (!admin) redirect("/coffee");
  return admin;
}

/** لمسارات API: يعيد استجابة 401/403 أو null عند السماح */
export async function requireNotesAdminApi(): Promise<NextResponse | null> {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json(
      { success: false, error: "Authentication required." },
      { status: 401 },
    );
  }
  if ((await getNotesAdmin()) === null) {
    return NextResponse.json(
      { success: false, error: "Admin access required." },
      { status: 403 },
    );
  }
  return null;
}
