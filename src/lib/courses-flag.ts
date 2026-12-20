// الدورات المدفوعة متاحة للجميع افتراضيًا.
// لتقييدها للأدمن فقط عند الحاجة: عيّن PAID_COURSES_PUBLIC=false في البيئة.
export const PAID_COURSES_PUBLIC = process.env.PAID_COURSES_PUBLIC !== "false";

export function isAdminRole(role?: string | null): boolean {
  return role === "ADMIN" || role === "SUPER_ADMIN";
}

export function canViewPaidCourses(role?: string | null): boolean {
  if (PAID_COURSES_PUBLIC) return true;
  return isAdminRole(role);
}
