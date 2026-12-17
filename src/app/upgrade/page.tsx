import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { UpgradeForm } from "@/components/premium/upgrade-form";
import { getLocale } from "@/lib/i18n/locale";
import { getDictionary } from "@/lib/i18n/dictionaries";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const t = getDictionary(await getLocale());
  return { title: t.upgradeTitle };
}


export default async function UpgradePage() {
  const t = getDictionary(await getLocale());
  const session = await auth();
  if (!session?.user?.id) redirect("/signin?callbackUrl=/upgrade");
  const isPremium =
    session.user.isPremium ||
    session.user.role === "ADMIN" ||
    session.user.role === "SUPER_ADMIN";

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <header className="text-center">
        {/* لوغو الموقع في الأعلى */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icon.png" alt="DocMath DZ" className="mx-auto h-20 w-20 rounded-3xl object-cover" />
        <p className="mt-4 text-[11px] font-bold tracking-[.22em] text-red-500">{t.upgradeKicker}</p>
        <h1 className="mt-1 text-2xl font-extrabold leading-relaxed sm:text-3xl">
          {t.upgradeH1a} <span className="text-red-500">{t.upgradeH1b}</span>{t.upgradeH1c}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">{t.upgradeSubtitle}</p>
        <div className="mx-auto mt-4 h-px max-w-md bg-gradient-to-l from-transparent via-red-500/50 to-transparent" />
      </header>

      <nav aria-label={t.upgradeNavLabel} className="mt-6 flex flex-wrap justify-center gap-2 text-sm font-semibold">
        <span className="px-2 py-1.5 text-blue-500">{t.upNavTopics}</span>
        <span className="px-2 py-1.5 text-violet-500">{t.upNavBooks}</span>
        <span className="px-2 py-1.5 text-rose-500">{t.upNavReview}</span>
        <span className="px-2 py-1.5 text-amber-500">{t.upNavAnnouncements}</span>
      </nav>

      <section className="mt-7">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-bl from-slate-800 via-slate-900 to-red-950 px-6 pb-6 pt-8 text-center text-white">
          <span aria-hidden className="absolute right-3 top-0 select-none font-serif text-[5.5rem] font-bold leading-none text-white/5">Σ</span>
          <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-l from-amber-200 via-yellow-400 to-amber-500 px-3 py-1 text-[11px] font-black tracking-widest text-amber-950 shadow-[0_2px_14px_rgba(245,197,66,.35)]">
            PREMIUM 👑
          </span>
          <p className="mt-4 text-3xl font-black">
            {t.price} <small className="text-base font-bold text-red-200">{t.priceUnit}</small>
          </p>
          <p className="mt-1 text-sm text-red-100">{t.priceNote}</p>
        </div>

        <div className="px-1 py-6 sm:px-3">
          {isPremium ? (
            <div className="p-5 text-center leading-8">
              👑 <b>{t.premiumActivated}</b>
              <br />
              <Link href="/" className="font-bold text-red-500 hover:underline">{t.backHome}</Link>
            </div>
          ) : (
            <>
              <p className="leading-8">
                <strong>{t.whyPaidTitle}</strong>
                <br />
                {t.whyPaidBody}
              </p>
              <ul className="mt-4 grid gap-2 text-[15px] leading-7">
                {t.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <span className="font-black text-amber-500">✓</span>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-center text-sm leading-7">
                ⚡ <b className="text-amber-500">{t.activationPromiseA}</b> {t.activationPromiseB} <b className="text-amber-500">{t.activationPromiseC}</b> {t.activationPromiseD}
              </p>
              <UpgradeForm
                defaultEmail={session.user.email ?? ""}
                defaultName={session.user.name ?? ""}
                strings={t.form}
              />
            </>
          )}
        </div>
      </section>

      <footer className="mt-8 text-center text-xs text-muted-foreground">
        {t.upgradeFooter}
      </footer>
    </div>
  );
}
