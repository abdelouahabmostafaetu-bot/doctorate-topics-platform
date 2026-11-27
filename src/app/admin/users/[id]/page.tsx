import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { parseUserAgent } from "@/lib/request-meta";
import { USERNAME_EMAIL_SUFFIX } from "@/lib/username";
import { UserProfileActions } from "./user-profile-actions";

export const dynamic = "force-dynamic";

const OBJECT_ID_REGEX = /^[a-f\d]{24}$/i;
const ONLINE_WINDOW_MS = 3 * 60 * 1000;

function formatDateTime(value: Date | null | undefined): string {
  if (!value) return "—";
  return value.toLocaleString("ar-DZ", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function relativeTime(value: Date | null | undefined, nowMs: number): string {
  if (!value) return "—";
  const diffSec = Math.max(0, Math.floor((nowMs - value.getTime()) / 1000));
  if (diffSec < 70) return "الآن";
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `منذ ${mins} د`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `منذ ${hours} س`;
  const days = Math.floor(hours / 24);
  return `منذ ${days} يوم`;
}

function roleLabel(role: "USER" | "ADMIN" | "SUPER_ADMIN"): string {
  if (role === "SUPER_ADMIN") return "🛡️ مدير أعلى (SUPER_ADMIN)";
  if (role === "ADMIN") return "🛡️ مدير (ADMIN)";
  return "👤 مستخدم (USER)";
}

function userTypeLabel(userType: string | null): string {
  if (userType === "teacher") return "أستاذ جامعي";
  if (userType === "student") return "طالب / باحث";
  return "غير محدد";
}

export default async function AdminUserProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  const viewerRole = session?.user?.role;
  if (viewerRole !== "ADMIN" && viewerRole !== "SUPER_ADMIN") {
    redirect("/admin");
  }

  const { id } = await params;
  if (!OBJECT_ID_REGEX.test(id)) notFound();

  const user = await prisma.user.findUnique({
    where: { id },
    include: {
      accounts: {
        select: { provider: true, providerAccountId: true },
      },
      _count: {
        select: {
          contributions: true,
          reports: true,
          favorites: true,
        },
      },
    },
  });

  if (!user) notFound();

  const isLocalUsername = user.email.endsWith(USERNAME_EMAIL_SUFFIX);
  const username = isLocalUsername
    ? user.email.slice(0, -USERNAME_EMAIL_SUFFIX.length)
    : user.email;

  const authorCandidates = Array.from(
    new Set([user.name.trim(), username.trim()].filter(Boolean)),
  );

  const [solutionsCount, recentActivities] = await Promise.all([
    authorCandidates.length > 0
      ? prisma.solutionSuggestion
          .count({
            where: { authorName: { in: authorCandidates } },
          })
          .catch(() => 0)
      : Promise.resolve(0),
    prisma.userActivity.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 30,
      select: {
        id: true,
        action: true,
        path: true,
        label: true,
        createdAt: true,
      },
    }),
  ]);

  const nowMs = Date.now();
  const online =
    Boolean(user.lastSeenAt) &&
    nowMs - (user.lastSeenAt?.getTime() ?? 0) <= ONLINE_WINDOW_MS;

  const providers: string[] = [];
  for (const acc of user.accounts) {
    if (acc.provider === "google" && !providers.includes("Google OAuth")) {
      providers.push("Google OAuth");
    } else if (!providers.includes(acc.provider)) {
      providers.push(acc.provider);
    }
  }
  if (user.passwordHash) {
    providers.push("اسم المستخدم وكلمة المرور");
  }
  if (providers.length === 0) {
    providers.push(isLocalUsername ? "محلي" : "بريد إلكتروني");
  }

  const parsedDevice = parseUserAgent(user.lastUserAgent);
  const locationText =
    [user.lastCity, user.lastCountry].filter(Boolean).join("، ") || "غير متوفر";

  return (
    <div className="space-y-5" dir="rtl">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 text-muted-foreground">
          <Link href="/admin/users" className="hover:text-primary">
            ← المستخدمون
          </Link>
          <span>/</span>
          <Link href="/admin/online" className="hover:text-primary">
            المتصلون الآن
          </Link>
        </div>
        <span
          dir="ltr"
          className="rounded-full bg-secondary px-2.5 py-0.5 font-mono text-[10px] text-muted-foreground"
        >
          ID: {user.id}
        </span>
      </div>

      {/* 1) Identity & Auth */}
      <section className="rounded-2xl border bg-card p-5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <span className="relative inline-block shrink-0">
              {user.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={user.image}
                  alt={user.name}
                  className="h-14 w-14 rounded-full border object-cover"
                />
              ) : (
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-xl font-bold text-primary">
                  {user.name.trim().charAt(0).toUpperCase() || "؟"}
                </span>
              )}
              <span
                className={`absolute -bottom-0.5 -left-0.5 h-3.5 w-3.5 rounded-full border-2 border-background ${
                  online ? "bg-emerald-500" : "bg-zinc-400"
                }`}
              />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-bold">{user.name}</h2>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                    online
                      ? "bg-emerald-500/10 text-emerald-600"
                      : "bg-secondary text-muted-foreground"
                  }`}
                >
                  {online ? "🟢 متصل الآن" : "⚪ غير متصل"}
                </span>
                {user.blocked ? (
                  <span className="rounded-full bg-red-500/10 px-2.5 py-0.5 text-[10px] font-bold text-red-600">
                    ⛔ محظور
                  </span>
                ) : (
                  <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[10px] font-bold text-primary">
                    ✅ نشط
                  </span>
                )}
              </div>
              <p
                dir="ltr"
                className="mt-1 truncate text-xs text-muted-foreground"
              >
                {isLocalUsername ? `@${username} (${user.email})` : user.email}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5 text-[11px]">
                <span className="rounded-full border px-2.5 py-0.5 font-medium">
                  {roleLabel(user.role)}
                </span>
                <span className="rounded-full border px-2.5 py-0.5 text-muted-foreground">
                  🎓 {userTypeLabel(user.userType)}
                </span>
                <span className="rounded-full border px-2.5 py-0.5 font-semibold text-amber-600 dark:text-amber-400">
                  ⭐ {user.points} نقطة
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs sm:text-left">
            <InfoPill label="مزود المصادقة" value={providers.join(" + ")} />
            <InfoPill
              label="تاريخ الانضمام"
              value={formatDateTime(user.createdAt)}
            />
          </div>
        </div>
      </section>

      {/* 4) Quick Admin Actions */}
      <UserProfileActions
        userId={user.id}
        userName={user.name}
        role={user.role}
        blocked={user.blocked}
        ipToCopy={user.lastIp || user.signupIp || null}
        viewerRole={viewerRole}
        isSelf={session?.user?.id === user.id}
      />

      {/* 2) Network & Device + 3) Activity & Online Status */}
      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-2xl border bg-card p-5 shadow-sm">
          <h3 className="text-sm font-bold">🌐 الشبكة والجهاز · Network & Device</h3>
          <dl className="mt-3 divide-y text-xs">
            <Row label="عنوان IP عند التسجيل" value={user.signupIp || "—"} ltr />
            <Row label="آخر عنوان IP" value={user.lastIp || "—"} ltr />
            <Row label="الدولة / المدينة" value={locationText} />
            <Row
              label="المتصفح ونظام التشغيل"
              value={`${parsedDevice.browser} · ${parsedDevice.os}`}
            />
            <Row label="نوع الجهاز" value={parsedDevice.device} />
          </dl>
          {user.lastUserAgent && (
            <div className="mt-3 rounded-lg bg-muted/50 p-2.5">
              <p className="text-[10px] font-semibold text-muted-foreground">
                User-Agent الكامل:
              </p>
              <p
                dir="ltr"
                className="mt-1 break-all font-mono text-[10px] text-muted-foreground"
              >
                {user.lastUserAgent}
              </p>
            </div>
          )}
        </section>

        <section className="rounded-2xl border bg-card p-5 shadow-sm">
          <h3 className="text-sm font-bold">
            📊 النشاط والتواجد · Activity & Status
          </h3>
          <dl className="mt-3 divide-y text-xs">
            <Row
              label="حالة الاتصال"
              value={
                online
                  ? "🟢 متصل حاليًا"
                  : `غير متصل (${relativeTime(user.lastSeenAt, nowMs)})`
              }
            />
            <Row
              label="آخر ظهور (lastSeenAt)"
              value={formatDateTime(user.lastSeenAt)}
            />
            <Row
              label="آخر تسجيل دخول (lastLoginAt)"
              value={formatDateTime(user.lastLoginAt)}
            />
            <Row
              label="عدد مرات الدخول (loginCount)"
              value={String(user.loginCount)}
            />
            <Row
              label="آخر صفحة معروفة"
              value={user.lastPathTitle || user.lastPath || "—"}
            />
          </dl>

          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            <StatBox label="مساهمات" value={user._count.contributions} />
            <StatBox label="بلاغات" value={user._count.reports} />
            <StatBox label="حلول مقترحة" value={solutionsCount} />
          </div>
        </section>
      </div>

      {/* سجل النشاط الأخير */}
      <section className="rounded-2xl border bg-card p-5 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-bold">🕒 آخر التحركات في المنصة</h3>
          <span className="text-[11px] text-muted-foreground">
            آخر {recentActivities.length} حدث
          </span>
        </div>
        {recentActivities.length === 0 ? (
          <p className="mt-3 text-xs text-muted-foreground">
            لا توجد تحركات مسجّلة لهذا المستخدم بعد.
          </p>
        ) : (
          <ul className="mt-3 divide-y text-xs">
            {recentActivities.map((act) => (
              <li
                key={act.id}
                className="flex items-center justify-between gap-3 py-2"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span>
                    {act.action === "download"
                      ? "⬇️"
                      : act.action === "ccp_copy"
                        ? "📋"
                        : "📖"}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-medium">
                      {act.action === "ccp_copy"
                        ? "نسخ حساب CCP"
                        : `${act.action === "download" ? "تحميل: " : "تصفّح: "}${act.label || act.path}`}
                    </p>
                    <p
                      dir="ltr"
                      className="truncate text-[10px] text-muted-foreground"
                    >
                      {act.path}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 text-[10px] text-muted-foreground">
                  {relativeTime(act.createdAt, nowMs)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function InfoPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border bg-background/60 px-3 py-2">
      <p className="text-[10px] text-muted-foreground">{label}</p>
      <p className="mt-0.5 font-semibold">{value}</p>
    </div>
  );
}

function Row({
  label,
  value,
  ltr = false,
}: {
  label: string;
  value: string;
  ltr?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-2">
      <dt className="text-muted-foreground">{label}</dt>
      <dd
        dir={ltr ? "ltr" : undefined}
        className={`truncate font-medium ${ltr ? "font-mono" : ""}`}
      >
        {value}
      </dd>
    </div>
  );
}

function StatBox({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border bg-background/60 p-2.5">
      <p className="text-base font-bold text-primary">{value}</p>
      <p className="text-[10px] text-muted-foreground">{label}</p>
    </div>
  );
}
