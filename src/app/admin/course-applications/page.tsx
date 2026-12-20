import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { buildWhatsAppUrl, getCourseModeLabel } from "@/lib/courses";
import {
  approveAndPublishApplication,
  deleteCourseApplication,
  updateApplicationStatus,
} from "@/app/admin/courses/actions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "مراجعة طلبات الأساتذة — لوحة الإدارة",
  robots: { index: false, follow: false },
};

const SOURCE_LABELS: Record<string, string> = {
  signup: "من إنشاء حساب",
  google_signin: "من دخول Google",
  courses_page: "من صفحة الدورات",
};

export default async function AdminCourseApplicationsPage() {
  const applications = await prisma.courseApplication.findMany({
    orderBy: [{ createdAt: "desc" }],
    take: 100,
  });

  const pendingCount = applications.filter((a) => a.status === "pending").length;
  const approvedCount = applications.filter((a) => a.status === "approved").length;
  const rejectedCount = applications.filter((a) => a.status === "rejected").length;

  return (
    <div dir="rtl" className="mx-auto max-w-5xl space-y-5">
      {/* الترويسة */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-foreground">
            📨 مراجعة طلبات الأساتذة (الدورات)
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            {pendingCount} بانتظار المراجعة · {approvedCount} مقبول ·{" "}
            {rejectedCount} مرفوض
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Link
            href="/admin/courses"
            className="rounded-full border border-border bg-card px-3.5 py-1.5 font-semibold text-foreground transition hover:border-primary/50"
          >
            🎓 إدارة الدورات
          </Link>
          <Link
            href="/admin/courses-preview"
            className="rounded-full border border-border bg-card px-3.5 py-1.5 font-semibold text-primary transition hover:border-primary/50"
          >
            👁️ معاينة الدورات
          </Link>
        </div>
      </div>

      {applications.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/50 p-10 text-center">
          <p className="text-sm font-semibold text-foreground">
            لا توجد طلبات من الأساتذة بعد
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            عندما يختار أي أستاذ تقديم دورة أثناء إنشاء الحساب أو الدخول عبر
            Google، سيصل طلبه مباشرة إلى هذه الصفحة.
          </p>
        </div>
      ) : (
        <div className="grid gap-3.5">
          {applications.map((app) => {
            const waUrl = buildWhatsAppUrl(
              app.whatsapp,
              app.courseTitle,
              app.professorName,
            );
            return (
              <article
                key={app.id}
                className="rounded-2xl border border-border bg-card p-4 sm:p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          app.status === "approved"
                            ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                            : app.status === "rejected"
                              ? "bg-rose-500/15 text-rose-600 dark:text-rose-300"
                              : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                        }`}
                      >
                        {app.status === "approved"
                          ? "مقبول ✓"
                          : app.status === "rejected"
                            ? "مرفوض"
                            : "بانتظار المراجعة"}
                      </span>

                      <span className="rounded-full border border-border px-2 py-0.5 text-[10px] text-muted-foreground">
                        {SOURCE_LABELS[app.source || "courses_page"] ??
                          "من المنصة"}
                      </span>

                      {app.mode && (
                        <span className="rounded-full border border-border px-2 py-0.5 text-[10px] text-muted-foreground">
                          {getCourseModeLabel(app.mode)}
                        </span>
                      )}

                      {app.priceNote && (
                        <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                          {app.priceNote}
                        </span>
                      )}
                    </div>

                    <h3 className="mt-2 text-base font-bold text-foreground">
                      {app.courseTitle}
                    </h3>

                    <p className="mt-0.5 text-xs text-muted-foreground">
                      <strong className="text-foreground/90">
                        {app.professorName}
                      </strong>
                      {app.professorTitle ? ` — ${app.professorTitle}` : ""}
                      {app.specialty ? ` · ${app.specialty}` : ""}
                    </p>
                  </div>

                  <span className="text-[11px] text-muted-foreground">
                    {app.createdAt.toLocaleDateString("ar-DZ", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>

                <p className="mt-3 whitespace-pre-line rounded-xl border border-border/60 bg-background/50 p-3 text-xs leading-6 text-foreground/90">
                  {app.description}
                </p>

                <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="text-muted-foreground">
                      واتساب:{" "}
                      <strong dir="ltr" className="text-foreground">
                        {app.whatsapp}
                      </strong>
                    </span>
                    {waUrl && (
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 text-[11px] font-bold text-emerald-700 transition hover:bg-emerald-500/20 dark:text-emerald-300"
                      >
                        مراسلة الأستاذ عبر واتساب ↗
                      </a>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    {app.status !== "approved" && (
                      <form action={approveAndPublishApplication}>
                        <input type="hidden" name="id" value={app.id} />
                        <button
                          type="submit"
                          className="rounded-full bg-emerald-600 px-3.5 py-1.5 text-[11px] font-bold text-white transition hover:bg-emerald-500"
                        >
                          قبول ونشر كدورة ✓
                        </button>
                      </form>
                    )}

                    {app.status !== "approved" && (
                      <form action={updateApplicationStatus}>
                        <input type="hidden" name="id" value={app.id} />
                        <input type="hidden" name="status" value="approved" />
                        <button
                          type="submit"
                          className="rounded-full border border-emerald-500/40 px-3 py-1.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300"
                        >
                          قبول فقط
                        </button>
                      </form>
                    )}

                    {app.status !== "rejected" && (
                      <form action={updateApplicationStatus}>
                        <input type="hidden" name="id" value={app.id} />
                        <input type="hidden" name="status" value="rejected" />
                        <button
                          type="submit"
                          className="rounded-full border border-border px-3 py-1.5 text-[11px] font-semibold text-muted-foreground transition hover:text-foreground"
                        >
                          رفض
                        </button>
                      </form>
                    )}

                    <form action={deleteCourseApplication}>
                      <input type="hidden" name="id" value={app.id} />
                      <button
                        type="submit"
                        className="rounded-full border border-rose-500/40 px-3 py-1.5 text-[11px] font-semibold text-rose-500 transition hover:bg-rose-500/10"
                      >
                        حذف
                      </button>
                    </form>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
