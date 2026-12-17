import Link from "next/link";
import { auth, signOut } from "@/auth";
import { prisma } from "@/lib/prisma";
import { LocaleToggle } from "@/components/layout/locale-toggle";
import { getLocale } from "@/lib/i18n/locale";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { PREMIUM_ENABLED } from "@/lib/premium-flag";

// أيقونات SVG احترافية موحّدة الأسلوب (خطوط واضحة — بدون رموز تعبيرية)
const iconProps = {
  width: 17,
  height: 17,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

function SettingsIcon() {
  return (
    <svg {...iconProps}>
      <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function StarIcon() {
  return (
    <svg
      width={11}
      height={11}
      viewBox="0 0 24 24"
      fill="currentColor"
      stroke="none"
      aria-hidden
    >
      <path d="M12 2l2.94 6.26 6.56.84-4.83 4.62 1.24 6.48L12 17.02 6.09 20.2l1.24-6.48L2.5 9.1l6.56-.84z" />
    </svg>
  );
}

function LogOutIcon() {
  return (
    <svg {...iconProps} width={16} height={16}>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <path d="M16 17l5-5-5-5" />
      <path d="M21 12H9" />
    </svg>
  );
}

// ترويسة بسيطة: رمز الرئيسية على اليمين،
// وعلى اليسار: إدارة + نقاط + صورة
export async function Header() {
  const session = await auth();
  const user = session?.user;
  const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";

  // صورة المستخدم ونقاطه — بشكل آمن (لا يُفشل الترويسة إطلاقاً)
  let avatar: string | null = null;
  let points = 0;
  let isPremium = PREMIUM_ENABLED && isAdmin;
  let premiumRequestStatus: string | null = null;
  if (user?.id) {
    try {
      const dbUser = await prisma.user.findUnique({
        where: { id: user.id },
        select: { image: true, points: true, isPremium: true },
      });
      avatar = dbUser?.image ?? null;
      points = dbUser?.points ?? 0;
      isPremium = PREMIUM_ENABLED && (isAdmin || Boolean(dbUser?.isPremium));
      if (PREMIUM_ENABLED && !isPremium) {
        const latestRequest = await prisma.premiumRequest.findFirst({
          where: { userId: user.id },
          orderBy: { createdAt: "desc" },
          select: { status: true },
        });
        premiumRequestStatus = latestRequest?.status ?? null;
      }
    } catch {
      avatar = null;
    }
  }

  const locale = await getLocale();
  const t = getDictionary(locale);
  const initial = (user?.name ?? user?.email ?? "؟").charAt(0).toUpperCase();

  return (
    <header className="sticky top-0 z-40 border-b bg-card/80 backdrop-blur">
      <div className="mx-auto flex h-12 max-w-5xl items-center justify-between px-4">
        {/* يمين (RTL): رمز صغير للعودة للرئيسية */}
        <Link
          href="/"
          title={t.home}
          className="flex items-center gap-1.5 transition hover:opacity-80"
        >
          <span
            aria-hidden
            className="text-xl font-bold leading-none"
            style={{ fontFamily: "var(--font-math), 'STIX Two Text', serif" }}
          >
            ∂
          </span>{" "}
          <span className="text-xs font-semibold">{t.home}</span>
        </Link>

        {/* يسار: اللغة + إدارة + النقاط + الصورة */}
        <div className="flex items-center gap-1">
          <LocaleToggle locale={locale} />

          {isAdmin && (
            <Link
              href="/admin"
              title={t.adminPanel}
              className="rounded-full p-1.5 text-muted-foreground transition hover:bg-secondary hover:text-foreground"
            >
              <SettingsIcon />
            </Link>
          )}
          {user ? (
            <>
              {!isPremium && premiumRequestStatus === "pending" && (
                <Link
                  href="/account#premium-status"
                  title="Premium request under review"
                  className="mx-0.5 flex shrink-0 items-center rounded-full border border-amber-400/60 bg-amber-400/10 px-1.5 py-px text-[8px] font-black leading-3 tracking-[0.12em] text-amber-300"
                >
                  REVIEW
                </Link>
              )}
              {!isPremium && premiumRequestStatus === "rejected" && (
                <Link
                  href="/account#premium-status"
                  title="Premium request rejected"
                  className="mx-0.5 flex shrink-0 items-center rounded-full border border-red-500/60 bg-red-500/10 px-1.5 py-px text-[8px] font-black leading-3 tracking-[0.12em] text-red-400"
                >
                  REJECTED
                </Link>
              )}
              {isPremium && (
                <span
                  title={t.premiumActive}
                  className="mx-0.5 flex shrink-0 items-center gap-0.5 rounded-full bg-gradient-to-l from-amber-200 via-yellow-400 to-amber-500 px-1.5 py-px text-[8px] font-black leading-3 tracking-[0.08em] text-amber-950 shadow-[0_1px_6px_rgba(245,197,66,.3)]"
                >
                  <span aria-hidden className="text-[8px] leading-none">
                    👑
                  </span>
                  PREMIUM
                </span>
              )}
              {/* عدد النقاط — صغير جداً أمام الصورة */}
              <span
                title={t.pointsBalance}
                className="mx-1 flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary"
              >
                <StarIcon />
                {points}
              </span>
              {/* صورة الحساب — تفتح اللوحة الشخصية */}
              <Link href="/account" title={t.myDashboard} className="shrink-0">
                {avatar ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={avatar}
                    alt={t.profilePhoto}
                    className="h-8 w-8 rounded-full border object-cover transition hover:ring-2 hover:ring-primary/50"
                  />
                ) : (
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/15 text-xs font-bold text-primary transition hover:ring-2 hover:ring-primary/50">
                    {initial}
                  </span>
                )}
              </Link>
              <form
                action={async () => {
                  "use server";
                  await signOut({ redirectTo: "/" });
                }}
              >
                <button
                  type="submit"
                  title={t.signOut}
                  aria-label={t.signOut}
                  className="rounded-full p-1.5 text-muted-foreground transition hover:bg-secondary hover:text-destructive"
                >
                  <LogOutIcon />
                </button>
              </form>
            </>
          ) : (
            <Link
              href="/signin"
              className="rounded-full border px-3 py-1 text-xs transition hover:border-primary hover:text-primary"
            >
              {t.signIn}
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
