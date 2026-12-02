import Link from "next/link";
import { redirect } from "next/navigation";
import { auth, signIn } from "@/auth";
import { AuthHero } from "@/components/auth/auth-hero";
import { LoginForm } from "@/components/auth/login-form";
import { safeInternalPath } from "@/lib/safe-redirect";

export const metadata = {
  title: "تسجيل الدخول — منصة مواضيع دكتوراه الرياضيات",
};

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string; reason?: string }>;
}) {
  const sp = await searchParams;
  const callbackUrl = safeInternalPath(sp.callbackUrl);
  const session = await auth();
  if (session?.user) redirect(callbackUrl);

  return (
    <div dir="rtl" className="mx-auto w-full max-w-md pb-12">
      {/* الصورة العلوية: رسم رياضي */}
      <AuthHero
        title="مرحبًا بعودتك"
        subtitle="منصة مواضيع دكتوراه الرياضيات"
      />

      <div className="px-6">
        {sp.reason === "topic-limit" ? (
          <p className="mt-6 text-center text-sm font-medium text-primary">
            سجّل الدخول لمتابعة تصفح المواضيع دون حدود
          </p>
        ) : null}
        {sp.reason === "auth-required" ? (
          <p className="mt-6 text-center text-sm font-medium text-primary">
            للمتابعة، سجّل الدخول أو أنشئ حسابًا أولًا.
          </p>
        ) : null}

        {/* رابط إنشاء حساب في الأعلى */}
        <p className="mt-8 text-center text-sm text-primary">
          ليس لديك حساب؟{" "}
          <Link
            href={`/signup?callbackUrl=${encodeURIComponent(callbackUrl)}${sp.reason ? `&reason=${encodeURIComponent(sp.reason)}` : ""}`}
            className="font-bold hover:underline"
          >
            أنشئ حسابًا
          </Link>
        </p>

        {/* الدخول عبر Google */}
        <form
          className="mt-5"
          action={async () => {
            "use server";
            await signIn("google", { redirectTo: callbackUrl });
          }}
        >
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2.5 rounded-full border-2 border-primary/40 bg-white px-4 py-3 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-primary dark:bg-transparent dark:text-foreground"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.76h3.56c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.56-2.76c-.98.66-2.23 1.06-3.72 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09a6.6 6.6 0 0 1 0-4.18V7.07H2.18a11 11 0 0 0 0 9.86l3.66-2.84z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z"
              />
            </svg>
            المتابعة بحساب Google
          </button>
        </form>

        {/* فاصل */}
        <div className="my-7 flex items-center gap-3">
          <span className="h-px flex-1 bg-primary/30" />
          <span className="text-xs font-bold text-primary">
            أو باسم المستخدم
          </span>
          <span className="h-px flex-1 bg-primary/30" />
        </div>

        {/* الدخول باسم المستخدم وكلمة المرور */}
        <LoginForm callbackUrl={callbackUrl} />

        <p className="mt-6 text-center text-xs text-muted-foreground">
          بتسجيل الدخول أنت توافق على شروط الاستخدام
        </p>
      </div>
    </div>
  );
}
