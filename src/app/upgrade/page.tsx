import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { AuthHeroLogo } from "@/components/auth/auth-hero-logo";
import { UpgradeForm } from "@/components/premium/upgrade-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "الترقية إلى Premium" };

const FEATURES = [
  "كل مواضيع مسابقات دكتوراه الرياضيات الجزائرية دون حدّ العشرين",
  "تحميل الكتب من مكتبة الباحث",
  "مسابقات الرياضيات ومواضيع الدكتوراه الأجنبية والأطروحات والمذكّرات",
  "صفحة الإعلانات كاملة وتحليل امتحانات الدكتوراه والتنبّؤ بالاختبار القادم",
  "شارة PREMIUM الذهبية أعلى حسابك، وكل ما يُضاف مستقبلًا",
];

export default async function UpgradePage() {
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
        <img src="/icon.png" alt="DocMath DZ" className="mx-auto h-20 w-20 rounded-3xl border border-amber-400/50 object-cover shadow-[0_10px_34px_rgba(0,0,0,.35)]" />
        <p className="mt-4 text-[11px] font-bold tracking-[.22em] text-red-500">الترقية إلى PREMIUM</p>
        <h1 className="mt-1 text-2xl font-extrabold leading-relaxed sm:text-3xl">
          الموقع أصبح <span className="text-red-500">مدفوعًا</span>… اشتراك واحد ومدى الحياة
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">كل خدمات DocMath DZ كاملة، دون حدود، وكل ما يُضاف مستقبلًا</p>
        <div className="mx-auto mt-4 h-px max-w-md bg-gradient-to-l from-transparent via-red-500/50 to-transparent" />
      </header>

      <nav aria-label="أقسام يفتحها الاشتراك" className="mt-6 flex flex-wrap justify-center gap-2 text-sm font-semibold">
        <span className="rounded-full border border-blue-400/50 px-4 py-1.5 text-blue-500">🔎 كل مواضيع الدكتوراه</span>
        <span className="rounded-full border border-violet-400/50 px-4 py-1.5 text-violet-500">📚 تحميل الكتب</span>
        <span className="rounded-full border border-rose-400/50 px-4 py-1.5 text-rose-500">🧬 تحليل الامتحانات</span>
        <span className="rounded-full border border-amber-400/50 px-4 py-1.5 text-amber-500">📣 الإعلانات كاملة</span>
      </nav>

      <section className="mt-7 overflow-hidden rounded-3xl border bg-card shadow-sm">
        <div className="relative bg-gradient-to-bl from-slate-800 via-slate-900 to-red-950 px-6 pb-6 pt-8 text-center text-white">
          <span aria-hidden className="absolute right-3 top-0 select-none font-serif text-[5.5rem] font-bold leading-none text-white/5">Σ</span>
          <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-l from-amber-200 via-yellow-400 to-amber-500 px-3 py-1 text-[11px] font-black tracking-widest text-amber-950 shadow-[0_2px_14px_rgba(245,197,66,.35)]">
            PREMIUM 👑
          </span>
          {/* نفس أنيميشن شعار صفحة تسجيل الدخول */}
          <div className="mt-2 [&_img]:brightness-110">
            <AuthHeroLogo />
          </div>
          <p className="text-3xl font-black">
            500 <small className="text-base font-bold text-red-200">دج فقط · مدى الحياة</small>
          </p>
          <p className="mt-1 text-sm text-red-100">50 ألف سنتيم — مرة واحدة، اشتراك طيلة الحياة</p>
        </div>

        <div className="p-5 sm:p-7">
          {isPremium ? (
            <div className="rounded-2xl border border-amber-400/50 bg-amber-400/10 p-5 text-center leading-8">
              👑 <b>حسابك Premium مفعّل مدى الحياة.</b>
              <br />
              <Link href="/" className="font-bold text-red-500 hover:underline">عودة إلى الواجهة الرئيسية</Link>
            </div>
          ) : (
            <>
              <p className="leading-8">
                <strong>لماذا أصبح الموقع مدفوعًا؟</strong>
                <br />
                كل الخدمات التي نقدّمها في هذا الموقع ليس من السهل توفيرها، وبسبب توقّف الموقع مرارًا وتكرارًا أصبح مدفوعًا ليستمر ويتطوّر. اشتراكك مرة واحدة يفتح لك كل شيء مدى الحياة.
              </p>
              <ul className="mt-4 grid gap-2 text-[15px] leading-7">
                {FEATURES.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <span className="font-black text-amber-500">✓</span>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-5 rounded-2xl border border-amber-400/40 bg-amber-400/10 p-4 text-sm leading-7">
                ⚡ <b className="text-amber-500">حسابك سيُفعَّل بعد أقل من ساعة واحدة فقط</b> من إرسال الوصل، وعند التفعيل <b className="text-amber-500">سنرسل لك رسالة في بريدك الإلكتروني</b> تؤكّد أن حسابك أصبح Premium.
              </div>
              <UpgradeForm
                defaultEmail={session.user.email ?? ""}
                defaultName={session.user.name ?? ""}
              />
            </>
          )}
        </div>
      </section>

      <footer className="mt-8 text-center text-xs text-muted-foreground">
        DocMath DZ — docmathdz.dev · اشتراك واحد مدى الحياة
      </footer>
    </div>
  );
}
