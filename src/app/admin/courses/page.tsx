import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { PAID_COURSES_PUBLIC } from "@/lib/courses-flag";
import {
  formatCoursePrice,
  getCourseModeLabel,
  listCoursesWithStats,
} from "@/lib/courses";
import {
  createPaidCourse,
  deleteCourseApplication,
  deletePaidCourse,
  toggleCourseFeatured,
  toggleCoursePublished,
  updateApplicationStatus,
} from "./actions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "إدارة الدورات المدفوعة — لوحة الإدارة",
  robots: { index: false, follow: false },
};

export default async function AdminCoursesPage() {
  const session = await auth();
  const [courses, applications] = await Promise.all([
    listCoursesWithStats({
      userId: session?.user?.id ?? null,
      onlyPublished: false,
    }),
    prisma.courseApplication.findMany({
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
  ]);

  const pendingApps = applications.filter((a) => a.status === "pending").length;

  return (
    <div dir="rtl" className="mx-auto max-w-5xl space-y-6">
      {/* الترويسة */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-bold text-foreground">
              🎓 إدارة الدورات المدفوعة
            </h2>
            <span className="rounded-full border border-amber-400/40 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
              {PAID_COURSES_PUBLIC ? "🌍 مفتوحة للجميع" : "🔒 للأدمن فقط حاليًا"}
            </span>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            {courses.length} دورة مسجلة · {pendingApps} طلب أستاذ بانتظار المراجعة
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Link
            href="/admin/courses-preview"
            className="rounded-full border border-border bg-card px-3.5 py-1.5 font-semibold text-foreground transition hover:border-primary/50"
          >
            👁️ معاينة التصميم
          </Link>
          <Link
            href="/courses"
            className="rounded-full border border-border bg-card px-3.5 py-1.5 font-semibold text-primary transition hover:border-primary/50"
          >
            فتح /courses ↗
          </Link>
        </div>
      </div>

      {/* نموذج إضافة دورة جديدة */}
      <details
        open={courses.length === 0}
        className="rounded-2xl border border-border bg-card p-4 sm:p-5"
      >
        <summary className="cursor-pointer list-none text-sm font-bold text-foreground [&::-webkit-details-marker]:hidden">
          <span className="inline-flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/15 text-primary">
              +
            </span>
            إضافة دورة جديدة
          </span>
        </summary>

        <form action={createPaidCourse} className="mt-4 grid gap-3.5">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1 text-xs">
              <span className="font-semibold">عنوان الدورة *</span>
              <input
                name="title"
                required
                placeholder="مثال: تحضير مسابقة الدكتوراه — الجبر الخطي"
                className="h-10 rounded-xl border border-input bg-background px-3 text-xs outline-none focus:border-primary"
              />
            </label>
            <label className="grid gap-1 text-xs">
              <span className="font-semibold">اسم الأستاذ *</span>
              <input
                name="professorName"
                required
                placeholder="مثال: د. كريم بن علي"
                className="h-10 rounded-xl border border-input bg-background px-3 text-xs outline-none focus:border-primary"
              />
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <label className="grid gap-1 text-xs">
              <span className="font-semibold">الصفة / الجامعة</span>
              <input
                name="professorTitle"
                placeholder="أستاذ محاضر — جامعة باب الزوار"
                className="h-10 rounded-xl border border-input bg-background px-3 text-xs outline-none focus:border-primary"
              />
            </label>
            <label className="grid gap-1 text-xs">
              <span className="font-semibold">التخصص</span>
              <input
                name="specialty"
                placeholder="الجبر، التحليل، المعادلات..."
                className="h-10 rounded-xl border border-input bg-background px-3 text-xs outline-none focus:border-primary"
              />
            </label>
            <label className="grid gap-1 text-xs">
              <span className="font-semibold">المستوى المستهدف</span>
              <input
                name="level"
                placeholder="تحضير دكتوراه / ماستر 2"
                className="h-10 rounded-xl border border-input bg-background px-3 text-xs outline-none focus:border-primary"
              />
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-4">
            <label className="grid gap-1 text-xs">
              <span className="font-semibold">المبلغ (دج)</span>
              <input
                name="priceDzd"
                type="number"
                min={0}
                placeholder="4500"
                className="h-10 rounded-xl border border-input bg-background px-3 text-xs outline-none focus:border-primary"
              />
            </label>
            <label className="grid gap-1 text-xs">
              <span className="font-semibold">نص السعر (اختياري)</span>
              <input
                name="priceNote"
                placeholder="4,500 دج / للشهر"
                className="h-10 rounded-xl border border-input bg-background px-3 text-xs outline-none focus:border-primary"
              />
            </label>
            <label className="grid gap-1 text-xs">
              <span className="font-semibold">نمط الدورة</span>
              <select
                name="mode"
                defaultValue="online_live"
                className="h-10 rounded-xl border border-input bg-background px-3 text-xs outline-none focus:border-primary"
              >
                <option value="online_live">مباشر عن بُعد</option>
                <option value="recorded">دروس مسجلة</option>
                <option value="hybrid">حضوري + عن بُعد</option>
                <option value="onsite">حضوري</option>
              </select>
            </label>
            <label className="grid gap-1 text-xs">
              <span className="font-semibold">لون البطاقة</span>
              <select
                name="accentColor"
                defaultValue="emerald"
                className="h-10 rounded-xl border border-input bg-background px-3 text-xs outline-none focus:border-primary"
              >
                <option value="emerald">زمردي (Emerald)</option>
                <option value="sky">سماوي (Sky)</option>
                <option value="violet">بنفسجي (Violet)</option>
                <option value="amber">كهرماني (Amber)</option>
                <option value="rose">وردي (Rose)</option>
              </select>
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-4">
            <label className="grid gap-1 text-xs">
              <span className="font-semibold">المدة / عدد الحصص</span>
              <input
                name="durationText"
                placeholder="10 حصص · 20 ساعة"
                className="h-10 rounded-xl border border-input bg-background px-3 text-xs outline-none focus:border-primary"
              />
            </label>
            <label className="grid gap-1 text-xs">
              <span className="font-semibold">التوقيت</span>
              <input
                name="scheduleText"
                placeholder="الجمعة والسبت · 20:00"
                className="h-10 rounded-xl border border-input bg-background px-3 text-xs outline-none focus:border-primary"
              />
            </label>
            <label className="grid gap-1 text-xs">
              <span className="font-semibold">بداية الدورة</span>
              <input
                name="startDateText"
                placeholder="بداية نوفمبر"
                className="h-10 rounded-xl border border-input bg-background px-3 text-xs outline-none focus:border-primary"
              />
            </label>
            <label className="grid gap-1 text-xs">
              <span className="font-semibold">حالة المقاعد</span>
              <input
                name="seatsText"
                placeholder="مقاعد محدودة"
                className="h-10 rounded-xl border border-input bg-background px-3 text-xs outline-none focus:border-primary"
              />
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <label className="grid gap-1 text-xs">
              <span className="font-semibold">رقم أو رابط واتساب *</span>
              <input
                name="whatsapp"
                required
                dir="ltr"
                placeholder="0550123456 أو https://wa.me/..."
                className="h-10 rounded-xl border border-input bg-background px-3 text-left text-xs outline-none focus:border-primary"
              />
            </label>
            <label className="grid gap-1 text-xs">
              <span className="font-semibold">هاتف (اختياري)</span>
              <input
                name="phone"
                dir="ltr"
                placeholder="0550123456"
                className="h-10 rounded-xl border border-input bg-background px-3 text-left text-xs outline-none focus:border-primary"
              />
            </label>
            <label className="grid gap-1 text-xs">
              <span className="font-semibold">تيليجرام (اختياري)</span>
              <input
                name="telegram"
                dir="ltr"
                placeholder="@username"
                className="h-10 rounded-xl border border-input bg-background px-3 text-left text-xs outline-none focus:border-primary"
              />
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <label className="grid gap-1 text-xs">
              <span className="font-semibold">رابط فيسبوك (اختياري)</span>
              <input
                name="facebook"
                dir="ltr"
                placeholder="https://facebook.com/..."
                className="h-10 rounded-xl border border-input bg-background px-3 text-left text-xs outline-none focus:border-primary"
              />
            </label>
            <label className="grid gap-1 text-xs">
              <span className="font-semibold">بريد إلكتروني (اختياري)</span>
              <input
                name="email"
                type="email"
                dir="ltr"
                placeholder="prof@univ.dz"
                className="h-10 rounded-xl border border-input bg-background px-3 text-left text-xs outline-none focus:border-primary"
              />
            </label>
            <label className="grid gap-1 text-xs">
              <span className="font-semibold">رابط رسمي آخر (اختياري)</span>
              <input
                name="officialUrl"
                dir="ltr"
                placeholder="https://..."
                className="h-10 rounded-xl border border-input bg-background px-3 text-left text-xs outline-none focus:border-primary"
              />
            </label>
          </div>

          <label className="grid gap-1 text-xs">
            <span className="font-semibold">وصف مختصر للبطاقة (سطران) *</span>
            <input
              name="shortDesc"
              required
              placeholder="ملخص سريع لما سيتعلمه الطالب يظهر في البطاقة الصغيرة..."
              className="h-10 rounded-xl border border-input bg-background px-3 text-xs outline-none focus:border-primary"
            />
          </label>

          <label className="grid gap-1 text-xs">
            <span className="font-semibold">الشرح الكامل للدورة *</span>
            <textarea
              name="description"
              required
              rows={4}
              placeholder="تفاصيل الدورة، منهجية التدريس، المتابعة، المواد المرفقة..."
              className="rounded-xl border border-input bg-background p-3 text-xs leading-6 outline-none focus:border-primary"
            />
          </label>

          <label className="grid gap-1 text-xs">
            <span className="font-semibold">
              محاور الدورة (كل محور في سطر مستقل)
            </span>
            <textarea
              name="syllabus"
              rows={4}
              placeholder={"المحور الأول: الفضاءات المتجهة\nالمحور الثاني: التقطير واختزال جوردان\nالمحور الثالث: حل مواضيع دكتوراه سابقة"}
              className="rounded-xl border border-input bg-background p-3 text-xs leading-6 outline-none focus:border-primary"
            />
          </label>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-4 text-xs">
              <label className="inline-flex items-center gap-2">
                <input type="checkbox" name="featured" />
                <span>تثبيت في المقدمة (الرئيسية)</span>
              </label>
            </div>
            <button
              type="submit"
              className="rounded-full bg-primary px-6 py-2 text-xs font-bold text-primary-foreground shadow-sm transition hover:opacity-90"
            >
              حفظ ونشر الدورة
            </button>
          </div>
        </form>
      </details>

      {/* قائمة الدورات المسجلة */}
      <section className="space-y-3">
        <h3 className="text-sm font-bold text-foreground">
          الدورات المسجلة ({courses.length})
        </h3>
        {courses.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
            لم تُضف أي دورة حقيقية بعد — حاليًا تعرض الصفحة الرئيسية وصفحة
            المعاينة 3 أمثلة تجريبية، وبمجرد إضافة أول دورة ستظهر مكانها
            تلقائيًا.
          </div>
        ) : (
          <div className="grid gap-3">
            {courses.map((c) => (
              <div
                key={c.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        c.published
                          ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {c.published ? "منشورة" : "مخفية"}
                    </span>
                    {c.featured && (
                      <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                        ★ مثبتة
                      </span>
                    )}
                    <span className="text-[11px] text-muted-foreground">
                      {getCourseModeLabel(c.mode)} ·{" "}
                      {formatCoursePrice(c.priceDzd, c.priceNote)}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-bold text-foreground">
                    {c.title}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {c.professorName}
                    {c.specialty ? ` · ${c.specialty}` : ""} · ❤️ {c.likesCount}{" "}
                    · ⭐{" "}
                    {c.ratingsCount > 0
                      ? `${c.avgRating.toFixed(1)} (${c.ratingsCount})`
                      : "بدون تقييم"}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  <form action={toggleCourseFeatured}>
                    <input type="hidden" name="id" value={c.id} />
                    <input
                      type="hidden"
                      name="next"
                      value={c.featured ? "false" : "true"}
                    />
                    <button
                      type="submit"
                      className="rounded-full border border-border px-3 py-1 font-medium transition hover:border-amber-400"
                    >
                      {c.featured ? "إلغاء التثبيت" : "تثبيت ★"}
                    </button>
                  </form>

                  <form action={toggleCoursePublished}>
                    <input type="hidden" name="id" value={c.id} />
                    <input
                      type="hidden"
                      name="next"
                      value={c.published ? "false" : "true"}
                    />
                    <button
                      type="submit"
                      className="rounded-full border border-border px-3 py-1 font-medium transition hover:border-primary"
                    >
                      {c.published ? "إخفاء" : "نشر"}
                    </button>
                  </form>

                  <form action={deletePaidCourse}>
                    <input type="hidden" name="id" value={c.id} />
                    <button
                      type="submit"
                      className="rounded-full border border-rose-500/40 px-3 py-1 font-medium text-rose-500 transition hover:bg-rose-500/10"
                    >
                      حذف
                    </button>
                  </form>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* طلبات الأساتذة لنشر دورات */}
      <section className="space-y-3">
        <h3 className="text-sm font-bold text-foreground">
          طلبات الأساتذة لنشر دورات ({applications.length})
        </h3>
        {applications.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border p-5 text-center text-xs text-muted-foreground">
            لا توجد طلبات تقديم دورات بعد.
          </p>
        ) : (
          <div className="grid gap-3">
            {applications.map((app) => (
              <div
                key={app.id}
                className="rounded-2xl border border-border bg-card p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-foreground">
                      {app.courseTitle}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {app.professorName}
                      {app.specialty ? ` · ${app.specialty}` : ""} · واتساب:{" "}
                      <span dir="ltr">{app.whatsapp}</span>
                      {app.priceNote ? ` · ${app.priceNote}` : ""}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      app.status === "approved"
                        ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300"
                        : app.status === "rejected"
                          ? "bg-rose-500/15 text-rose-600 dark:text-rose-300"
                          : "bg-amber-500/15 text-amber-600 dark:text-amber-300"
                    }`}
                  >
                    {app.status === "approved"
                      ? "مقبول"
                      : app.status === "rejected"
                        ? "مرفوض"
                        : "بانتظار المراجعة"}
                  </span>
                </div>
                <p className="mt-2 whitespace-pre-line text-xs leading-6 text-muted-foreground">
                  {app.description}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs">
                  <form action={updateApplicationStatus}>
                    <input type="hidden" name="id" value={app.id} />
                    <input type="hidden" name="status" value="approved" />
                    <button
                      type="submit"
                      className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 font-semibold text-emerald-700 dark:text-emerald-300"
                    >
                      قبول
                    </button>
                  </form>
                  <form action={updateApplicationStatus}>
                    <input type="hidden" name="id" value={app.id} />
                    <input type="hidden" name="status" value="rejected" />
                    <button
                      type="submit"
                      className="rounded-full border border-border px-3 py-1 font-semibold text-muted-foreground"
                    >
                      رفض
                    </button>
                  </form>
                  <form action={deleteCourseApplication}>
                    <input type="hidden" name="id" value={app.id} />
                    <button
                      type="submit"
                      className="rounded-full border border-rose-500/40 px-3 py-1 font-semibold text-rose-500"
                    >
                      حذف
                    </button>
                  </form>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
