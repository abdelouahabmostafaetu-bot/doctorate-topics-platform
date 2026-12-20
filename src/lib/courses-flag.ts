// الدورات المدفوعة مرئية للأدمن فقط حاليًا.
// لإتاحتها لجميع المستخدمين لاحقًا دون تعديل الكود: عيّن PAID_COURSES_PUBLIC=true في البيئة.
export const PAID_COURSES_PUBLIC = process.env.PAID_COURSES_PUBLIC === "true";

export function isAdminRole(role?: string | null): boolean {
  return role === "ADMIN" || role === "SUPER_ADMIN";
}

export function canViewPaidCourses(role?: string | null): boolean {
  if (PAID_COURSES_PUBLIC) return true;
  return isAdminRole(role);
}
