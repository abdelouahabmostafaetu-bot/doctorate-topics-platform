import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { getMyAdminPerms } from "@/lib/admin-perms";
import { AdminNav, type AdminNavGroup } from "@/components/admin/admin-nav";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) redirect("/signin");
  const role = session.user.role;
  if (role !== "ADMIN" && role !== "SUPER_ADMIN") redirect("/");

  const isSuper = role === "SUPER_ADMIN";
  const { perms } = await getMyAdminPerms();
  const privateMode = process.env.PRIVATE_SITE_MODE === "true";

  const rawGroups: Array<{
    id: AdminNavGroup["id"];
    title: string;
    items: Array<{ href: string; label: string; show: boolean }>;
  }> = [
    {
      id: "content",
      title: "📚 Content · المحتوى",
      items: [
        { href: "/admin/topics", label: "📄 المواضيع", show: true },
        { href: "/review", label: "🧬 تحليل الامتحانات", show: true },
        { href: "/admin/universities", label: "🏛️ الجامعات", show: isSuper },
        { href: "/admin/library", label: "📖 المكتبة", show: isSuper },
        { href: "/admin/guide", label: "📚 زاد الباحث", show: isSuper },
        { href: "/admin/courses", label: "🎓 الدورات المدفوعة", show: true },
        { href: "/admin/course-applications", label: "📨 طلبات الأساتذة", show: true },
        { href: "/admin/courses-preview", label: "👁️ معاينة الدورات", show: true },
        { href: "/admin/opportunities", label: "🎓 فرص الدكتوراه", show: isSuper },
        { href: "/admin/success-stories", label: "✨ تجارب الناجحين", show: isSuper },
        { href: "/admin/duplicates", label: "🔍 مقارنة وتنظيف", show: isSuper },
        { href: "/admin/latex-review", label: "✨ LaTeX", show: isSuper },
        { href: "/admin/import-json", label: "📦 استيراد JSON", show: isSuper },
        { href: "/admin/notes", label: "📝 ملاحظاتي", show: isSuper },
      ],
    },
    {
      id: "users",
      title: "👥 Users & Community · المجتمع",
      items: [
        {
          href: "/admin/online",
          label: "🟢 المتصلون",
          show: isSuper || perms.includes("online"),
        },
        { href: "/admin/users", label: "👥 المستخدمون", show: true },
        { href: "/admin/contributions", label: "🌱 المساهمات", show: isSuper },
        { href: "/admin/solutions", label: "💡 حلول الطلبة", show: isSuper },
        {
          href: "/admin/success-story-submissions",
          label: "📨 طلبات التجارب",
          show: isSuper,
        },
        { href: "/admin/reports", label: "🚩 البلاغات", show: isSuper },
        { href: "/admin/coffee", label: "☕ قهوة اليوم", show: isSuper },
        { href: "/admin/coffee-messages", label: "💬 رسائل القهوة", show: isSuper },
        { href: "/admin/coffee-support", label: "💛 دعم المنصة", show: isSuper },
        {
          href: "/admin/private-inbox",
          label: "📥 البريد الخاص",
          show: isSuper && privateMode,
        },
      ],
    },
    {
      id: "system",
      title: "🩺 System & Health · النظام",
      items: [
        { href: "/admin", label: "🏠 نظرة عامة", show: true },
        { href: "/admin/monitoring", label: "📈 المراقبة", show: isSuper },
        { href: "/admin/status", label: "🩺 حالة الخدمات", show: isSuper },
        { href: "/admin/changelog", label: "📝 سجل التغييرات", show: isSuper },
        { href: "/admin/ai/usage", label: "📊 استهلاك AI", show: isSuper },
      ],
    },
    {
      id: "settings",
      title: "⚙️ Settings · الإعدادات",
      items: [
        { href: "/admin/admins", label: "🛡️ الأدمن والصلاحيات", show: isSuper },
        { href: "/admin/ai", label: "🧠 مفاتيح AI", show: isSuper },
        { href: "/admin/tips", label: "💡 شريط النصائح", show: isSuper },
      ],
    },
  ];

  const groups: AdminNavGroup[] = rawGroups
    .map((group) => ({
      id: group.id,
      title: group.title,
      items: group.items
        .filter((item) => item.show)
        .map(({ href, label }) => ({ href, label })),
    }))
    .filter((group) => group.items.length > 0);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-base font-bold">⚙️ لوحة الإدارة</h1>
        <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[10px] font-bold text-primary">
          {role === "SUPER_ADMIN" ? "🛡️ مدير أعلى" : "🛡️ مدير"}
        </span>
      </div>
      <AdminNav groups={groups} />
      <div className="mt-5">{children}</div>
    </div>
  );
}
