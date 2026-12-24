import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getAnalytics } from "@/lib/analytics/store";
import { algeriaDay } from "@/lib/analytics/calculations";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "لوحة الإدارة",
};

function displayNumber(value: number | null): string {
  return value === null ? "غير متاح" : new Intl.NumberFormat("ar-DZ").format(value);
}
function displayDuration(ms: number | null): string {
  if (ms === null) return "غير متاح";
  const minutes = Math.floor(ms / 60_000);
  return `${displayNumber(Math.floor(minutes / 60))} س ${displayNumber(minutes % 60)} د`;
}

export default async function AdminOverviewPage() {
  const session = await auth();
  const isSuper = session?.user?.role === "SUPER_ADMIN";

  // آخر ٣٠ يومًا بتوقيت الجزائر (UTC+1 دون توقيت صيفي)، شاملًا اليوم
  const todayAlgeria = algeriaDay(new Date());
  const chartStart = new Date(Date.parse(`${todayAlgeria}T00:00:00+01:00`) - 29 * 86_400_000);

  const [
    topicCount,
    uniCount,
    specCount,
    userCount,
    openReports,
    coffeeViews,
    coffeeCopies,
    analytics,
    logins,
    online,
    newUserDates,
  ] = await Promise.all([
    prisma.topic.count(),
    prisma.university.count(),
    prisma.specialty.count(),
    prisma.user.count(),
    prisma.report.count({ where: { status: "open" } }),
    isSuper
      ? prisma.counter
          .findUnique({ where: { key: "coffee_view" } })
          .then((counter) => counter?.value ?? 0)
          .catch(() => 0)
      : Promise.resolve(0),
    isSuper
      ? prisma.counter
          .findUnique({ where: { key: "coffee_copy" } })
          .then((counter) => counter?.value ?? 0)
          .catch(() => 0)
      : Promise.resolve(0),
    isSuper ? getAnalytics().catch(() => null) : Promise.resolve(null),
    isSuper ? prisma.user.aggregate({ _sum: { loginCount: true } }).then((r) => r._sum.loginCount ?? 0).catch(() => null) : Promise.resolve(null),
    isSuper ? prisma.user.count({ where: { lastSeenAt: { gte: new Date(Date.now() - 5 * 60_000) } } }).catch(() => null) : Promise.resolve(null),
    isSuper
      ? prisma.user
          .findMany({ where: { createdAt: { gte: chartStart } }, select: { createdAt: true } })
          .catch(() => null)
      : Promise.resolve(null),
  ]);

  const newUsersByDay: { day: string; count: number }[] | null =
    newUserDates === null
      ? null
      : Array.from({ length: 30 }, (_, i) => {
          const day = algeriaDay(new Date(chartStart.getTime() + i * 86_400_000 + 3_600_000));
          return { day, count: 0 };
        });
  if (newUsersByDay && newUserDates) {
    const byDay = new Map(newUsersByDay.map((entry) => [entry.day, entry]));
    for (const user of newUserDates) {
      const entry = byDay.get(algeriaDay(user.createdAt));
      if (entry) entry.count += 1;
    }
  }
  const newUsersToday = newUsersByDay ? newUsersByDay[newUsersByDay.length - 1].count : null;
  const chartMax = newUsersByDay ? Math.max(1, ...newUsersByDay.map((entry) => entry.count)) : 1;

  const stats = [
    { icon: "📄", label: "موضوع", value: topicCount, href: "/admin/topics", superOnly: false },
    { icon: "🏛️", label: "جامعة", value: uniCount, href: "/admin/duplicates#cleanup", superOnly: true },
    { icon: "🧭", label: "تخصص", value: specCount, href: "/admin/duplicates#cleanup", superOnly: true },
    { icon: "👥", label: "مستخدم", value: userCount, href: "/admin/users", superOnly: false },
    { icon: "🚩", label: "بلاغ مفتوح", value: openReports, href: "/admin/reports", superOnly: true },
    { icon: "☕", label: "زيارة لصفحة القهوة", value: coffeeViews, href: "/coffee", superOnly: true },
    { icon: "📋", label: "نسخ حساب CCP", value: coffeeCopies, href: "/coffee", superOnly: true },
  ].filter((stat) => isSuper || !stat.superOnly);

  const quickLinks = [
    { icon: "➕", label: "موضوع جديد", href: "/admin/topics/new" },
    { icon: "☕", label: "قهوة اليوم — مسألة ومقولة", href: "/admin/coffee" },
    { icon: "🔍", label: "كشف التكرار", href: "/admin/duplicates" },
    { icon: "🧹", label: "تنظيف التصنيفات", href: "/admin/duplicates#cleanup" },
    { icon: "🌱", label: "مراجعة المساهمات", href: "/admin/contributions" },
    { icon: "🚩", label: "البلاغات", href: "/admin/reports" },
    { icon: "📈", label: "المراقبة", href: "/admin/monitoring" },
    { icon: "🩺", label: "حالة الموقع", href: "/admin/status" },
    { icon: "📝", label: "سجل التغييرات", href: "/admin/changelog" },
  ];

  return (
    <div>
      <p className="text-xs text-muted-foreground">
        مرحبًا {session?.user?.name ?? session?.user?.email} 👋
      </p>

      <div className="mt-3 flex flex-wrap gap-2">
        {stats.map((stat) => {
          const pill = (
            <span className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition hover:border-primary">
              <span>{stat.icon}</span>
              <strong className="text-primary">{stat.value}</strong>
              <span className="text-muted-foreground">{stat.label}</span>
            </span>
          );
          return stat.href ? (
            <Link key={stat.label} href={stat.href}>
              {pill}
            </Link>
          ) : (
            <span key={stat.label}>{pill}</span>
          );
        })}
      </div>

      {isSuper && (
        <section className="mt-8" aria-labelledby="analytics-heading">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 id="analytics-heading" className="text-lg font-bold">📊 إحصاءات الموقع</h2>
              <p className="mt-1 text-xs leading-6 text-muted-foreground">اليوم بحسب توقيت الجزائر • تشمل الزيارات الزائرين دون حساب</p>
            </div>
            <span className="text-xs text-muted-foreground">تُحدّث عند إعادة فتح الصفحة</span>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {[
              { label: "مستخدمون جدد اليوم", value: displayNumber(newUsersToday), detail: "حسابات أُنشئت اليوم بتوقيت الجزائر" },
              { label: "زوار اليوم دون تكرار", value: displayNumber(analytics?.todayUnique ?? null), detail: "عدد المتصفحات التقريبي اليوم" },
              { label: "زيارات اليوم", value: displayNumber(analytics?.todayVisits ?? null), detail: "تشمل الزيارات المتكررة" },
              { label: "إجمالي الزيارات", value: displayNumber(analytics?.visits ?? null), detail: "منذ بدء القياس الجديد" },
              { label: "الوقت النشط الإجمالي", value: displayDuration(analytics?.activeMs ?? null), detail: "تقديري للصفحات المفتوحة والنشطة" },
              { label: "مرات تسجيل الدخول المحفوظة", value: displayNumber(logins), detail: "مجموع العدّادات للحسابات الحالية" },
              { label: "مستخدمون نشطون مؤخرًا", value: displayNumber(online), detail: "حسابات رُصد نشاطها خلال ٥ دقائق" },
            ].map((item) => (
              <div key={item.label} className="rounded-xl border border-border bg-card p-4 shadow-sm">
                <p className="text-sm font-medium text-muted-foreground">{item.label}</p>
                <p className="mt-2 text-2xl font-bold tabular-nums text-foreground">{item.value}</p>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">{item.detail}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 rounded-xl border border-border bg-card p-4 shadow-sm">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <h3 className="text-sm font-bold">📈 المستخدمون الجدد كل يوم</h3>
              <span className="text-xs text-muted-foreground">آخر ٣٠ يومًا بتوقيت الجزائر</span>
            </div>
            {newUsersByDay === null ? (
              <p className="mt-3 text-xs text-muted-foreground">تعذر قراءة بيانات المستخدمين الجدد.</p>
            ) : (
              <div dir="ltr" className="mt-4 flex h-36 items-end gap-1" role="img" aria-label="مخطط عدد المستخدمين الجدد كل يوم خلال آخر ٣٠ يومًا">
                {newUsersByDay.map((entry, i) => (
                  <div key={entry.day} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
                    <span className="text-[10px] leading-none tabular-nums text-muted-foreground">
                      {entry.count > 0 ? displayNumber(entry.count) : ""}
                    </span>
                    <div
                      title={`${new Intl.DateTimeFormat("ar-DZ", { timeZone: "UTC", day: "numeric", month: "long", year: "numeric" }).format(new Date(`${entry.day}T12:00:00Z`))}: ${displayNumber(entry.count)} مستخدم جديد`}
                      className={`w-full rounded-t ${i === newUsersByDay.length - 1 ? "bg-primary" : "bg-primary/40"}`}
                      style={{ height: `${Math.max(entry.count > 0 ? 6 : 1.5, (entry.count / chartMax) * 78)}%` }}
                    />
                    <span className="h-3 text-[9px] leading-none tabular-nums text-muted-foreground">
                      {i % 5 === 0 || i === newUsersByDay.length - 1
                        ? new Intl.DateTimeFormat("ar-DZ", { timeZone: "UTC", day: "numeric", month: "numeric" }).format(new Date(`${entry.day}T12:00:00Z`))
                        : ""}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
          <p className="mt-3 text-xs leading-6 text-muted-foreground">
            {analytics === null ? "تعذر قراءة إحصاءات الزيارات؛ تحقق من اتصال قاعدة البيانات وصلاحياتها. " : analytics.startedAt ? `بدأ القياس في ${new Intl.DateTimeFormat("ar-DZ", { timeZone: "Africa/Algiers", dateStyle: "medium" }).format(analytics.startedAt)}. ` : "لم يبدأ تسجيل الزيارات بعد. "}
            يُحسب المتصفح مرة واحدة يوميًا؛ تعدد الأجهزة أو حذف ملفات الارتباط قد يكرر الشخص. الزيارة جلسة تبويب جديدة أو بعد ٣٠ دقيقة من عدم النشاط؛ وتُحسب من جديد عند بداية يوم جزائري جديد، وقد لا تُرصد الزيارات التي تمنع القياس. الوقت تقديري ولا يشمل التبويبات المخفية أو الخمول الطويل. تسجيلات الدخول المحفوظة قد تكون ناقصة ولا تشمل الحسابات المحذوفة.
          </p>
        </section>
      )}

      {isSuper && (
        <>
          <div className="mt-5 h-px bg-gradient-to-l from-primary/40 via-border to-transparent" />
          <h2 className="mt-4 text-sm font-bold">⚡ وصول سريع</h2>
          <div className="mt-2 flex flex-wrap gap-2">
            {quickLinks.map((link) => (
              <Link
                key={link.href + link.label}
                href={link.href}
                className="inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px] text-muted-foreground transition hover:border-primary hover:text-primary"
              >
                {link.icon} {link.label}
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
