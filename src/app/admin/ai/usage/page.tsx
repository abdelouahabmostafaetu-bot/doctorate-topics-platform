import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const DAILY_MESSAGES = Number(process.env.AI_DAILY_MESSAGES ?? 30);
const DAILY_IMAGES = Number(process.env.AI_DAILY_IMAGES ?? 5);
const DAILY_FILES = Number(process.env.AI_DAILY_FILES ?? 3);

function todayUTC(): string {
  return new Date().toISOString().slice(0, 10);
}

function fmtDate(d: Date | string | null | undefined): string {
  if (!d) return "—";
  const dt = typeof d === "string" ? new Date(d) : d;
  if (Number.isNaN(dt.getTime())) return "—";
  return dt.toLocaleString("ar-DZ", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function timeAgo(d: Date | string | null | undefined): string {
  if (!d) return "—";
  const dt = typeof d === "string" ? new Date(d) : d;
  const ms = Date.now() - dt.getTime();
  if (ms < 0) return "الآن";
  const m = Math.floor(ms / 60_000);
  if (m < 1) return "الآن";
  if (m < 60) return `منذ ${m} د`;
  const h = Math.floor(m / 60);
  if (h < 24) return `منذ ${h} س`;
  const days = Math.floor(h / 24);
  if (days < 30) return `منذ ${days} يوم`;
  return fmtDate(dt);
}

type UserMini = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: string;
  lastSeenAt: Date | null;
};

export default async function AdminAiUsagePage() {
  const day = todayUTC();
  const day7 = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);
  const day30 = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);

  let error = "";
  let readingToday: Array<{
    id: string;
    userId: string;
    day: string;
    messages: number;
    images: number;
    files: number;
    updatedAt: Date;
  }> = [];
  let readingRecent: Array<{
    userId: string;
    day: string;
    messages: number;
    images: number;
    files: number;
    updatedAt: Date;
  }> = [];

  try {
    readingToday = await prisma.aiUsage.findMany({
      where: { day },
      orderBy: [{ messages: "desc" }, { updatedAt: "desc" }],
      take: 200,
    });
  } catch {
    error =
      "تعذر قراءة ai_usage — تأكد من وجود model AiUsage و prisma generate";
  }

  try {
    readingRecent = await prisma.aiUsage.findMany({
      where: { day: { gte: day30 } },
      orderBy: { updatedAt: "desc" },
      take: 2000,
    });
  } catch {
    // ignore if partial
  }

  const userIds = new Set<string>();
  for (const r of readingToday) userIds.add(r.userId);
  for (const r of readingRecent) userIds.add(r.userId);

  const users = userIds.size
    ? await prisma.user
        .findMany({
          where: { id: { in: [...userIds] } },
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
            role: true,
            lastSeenAt: true,
          },
        })
        .catch(() => [] as UserMini[])
    : [];
  const userMap = new Map(users.map((u) => [u.id, u]));

  type Agg = {
    userId: string;
    messages7: number;
    messages30: number;
    images30: number;
    files30: number;
    daysActive30: number;
    lastAt: Date | null;
    todayMessages: number;
    todayImages: number;
    todayFiles: number;
  };
  const agg = new Map<string, Agg>();

  function ensure(uid: string): Agg {
    let a = agg.get(uid);
    if (!a) {
      a = {
        userId: uid,
        messages7: 0,
        messages30: 0,
        images30: 0,
        files30: 0,
        daysActive30: 0,
        lastAt: null,
        todayMessages: 0,
        todayImages: 0,
        todayFiles: 0,
      };
      agg.set(uid, a);
    }
    return a;
  }

  for (const r of readingRecent) {
    const a = ensure(r.userId);
    a.messages30 += r.messages;
    a.images30 += r.images;
    a.files30 += r.files;
    a.daysActive30 += r.messages > 0 || r.images > 0 || r.files > 0 ? 1 : 0;
    if (r.day >= day7) a.messages7 += r.messages;
    if (!a.lastAt || r.updatedAt > a.lastAt) a.lastAt = r.updatedAt;
    if (r.day === day) {
      a.todayMessages = r.messages;
      a.todayImages = r.images;
      a.todayFiles = r.files;
    }
  }

  const rows = [...agg.values()].sort(
    (a, b) => (b.lastAt?.getTime() ?? 0) - (a.lastAt?.getTime() ?? 0),
  );

  const sumTodayMsg = readingToday.reduce((s, r) => s + r.messages, 0);
  const sumTodayImg = readingToday.reduce((s, r) => s + r.images, 0);
  const sumTodayFiles = readingToday.reduce((s, r) => s + r.files, 0);
  const activeReadingToday = readingToday.filter((r) => r.messages > 0).length;

  return (
    <div className="space-y-5 text-sm" dir="rtl">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold">📈 استخدام الذكاء الاصطناعي</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            إحصائيات الرسائل والصور والملفات المعالجة خلال آخر 30 يومًا
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <Link
            href="/admin/ai"
            className="rounded-lg border px-3 py-1.5 font-bold hover:bg-secondary"
          >
            ← إدارة المفاتيح
          </Link>
          <Link
            href="/admin/ai/status"
            className="rounded-lg border px-3 py-1.5 font-bold hover:bg-secondary"
          >
            📊 حالة المفاتيح
          </Link>
        </div>
      </div>

      {error ? (
        <div className="rounded-lg border border-red-300 bg-red-50 p-3 text-xs text-red-700">
          ⚠️ {error}
        </div>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          label="رسائل اليوم"
          value={String(sumTodayMsg)}
          hint={`حد المستخدم: ${DAILY_MESSAGES}/يوم · مستخدمون نشطون: ${activeReadingToday}`}
        />
        <StatCard
          label="صور / ملفات اليوم"
          value={`${sumTodayImg} / ${sumTodayFiles}`}
          hint={`حدود: ${DAILY_IMAGES} صور · ${DAILY_FILES} ملفات`}
        />
        <StatCard
          label="مستخدمون نشطون (30 يوم)"
          value={String(rows.length)}
          hint={`التاريخ الحالي: ${day} (UTC)`}
        />
      </div>

      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full min-w-[680px] text-right text-xs">
          <thead>
            <tr className="border-b bg-secondary/50">
              <th className="p-2.5 font-bold">المستخدم</th>
              <th className="p-2.5 font-bold">آخر استخدام AI</th>
              <th className="p-2.5 font-bold">استخدام اليوم</th>
              <th className="p-2.5 font-bold">7 أيام</th>
              <th className="p-2.5 font-bold">30 يوم</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="p-6 text-center text-muted-foreground"
                >
                  لا يوجد استخدام مسجّل بعد.
                </td>
              </tr>
            ) : (
              rows.map((r) => {
                const u = userMap.get(r.userId);
                const readingPct = Math.min(
                  100,
                  Math.round((r.todayMessages / DAILY_MESSAGES) * 100),
                );

                return (
                  <tr
                    key={r.userId}
                    className="border-b last:border-0 hover:bg-secondary/30"
                  >
                    <td className="p-2.5">
                      <div className="flex items-center gap-2">
                        {u?.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={u.image}
                            alt=""
                            className="h-8 w-8 rounded-full object-cover"
                          />
                        ) : (
                          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary text-[11px] font-bold">
                            {(u?.name || "?").slice(0, 1)}
                          </span>
                        )}
                        <div className="min-w-0">
                          <div className="truncate font-bold">
                            {u?.name || "مستخدم محذوف"}
                          </div>
                          <div
                            className="truncate text-[10px] text-muted-foreground"
                            dir="ltr"
                          >
                            {u?.email || r.userId}
                          </div>
                          {u?.role && u.role !== "USER" ? (
                            <span className="mt-0.5 inline-block rounded-full bg-primary/10 px-1.5 py-px text-[9px] font-bold text-primary">
                              {u.role}
                            </span>
                          ) : null}
                        </div>
                      </div>
                    </td>
                    <td className="p-2.5">
                      <div className="font-medium">{timeAgo(r.lastAt)}</div>
                      <div className="text-[10px] text-muted-foreground">
                        {fmtDate(r.lastAt)}
                      </div>
                    </td>
                    <td className="p-2.5">
                      <div className="font-bold">
                        {r.todayMessages}
                        <span className="font-normal text-muted-foreground">
                          /{DAILY_MESSAGES}
                        </span>
                      </div>
                      <Bar pct={readingPct} />
                      <div className="mt-0.5 text-[10px] text-muted-foreground">
                        🖼 {r.todayImages} · 📎 {r.todayFiles}
                      </div>
                    </td>
                    <td className="p-2.5 font-mono" dir="ltr">
                      {r.messages7}
                    </td>
                    <td className="p-2.5">
                      <div className="font-mono" dir="ltr">
                        {r.messages30} msg
                      </div>
                      <div className="text-[10px] text-muted-foreground">
                        {r.daysActive30} يوم نشط · 🖼 {r.images30} · 📎{" "}
                        {r.files30}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="rounded-xl border bg-card p-3.5">
      <p className="text-[11px] text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-bold tracking-tight" dir="ltr">
        {value}
      </p>
      <p className="mt-1 text-[10px] leading-5 text-muted-foreground">{hint}</p>
    </div>
  );
}

function Bar({ pct }: { pct: number }) {
  return (
    <div className="mt-1 h-1.5 w-24 overflow-hidden rounded-full bg-secondary">
      <div
        className="h-full rounded-full bg-primary/80"
        style={{ width: `${Math.max(0, Math.min(100, pct))}%` }}
      />
    </div>
  );
}
