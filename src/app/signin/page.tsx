import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { AuthHeroLogo } from "@/components/auth/auth-hero-logo";
import { LoginForm } from "@/components/auth/login-form";
import { SocialButtons } from "@/components/auth/social-buttons";
import { GoogleSignInWithOnboarding } from "@/components/auth/teacher-course-onboarding";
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
    <div dir="rtl" className="mx-auto w-full max-w-sm px-6 py-14">
      {/* شعار الموقع المتحرك — نسختان للنهار والليل بدون صندوق */}
      <div className="text-center">
        <AuthHeroLogo />
        <h1 className="mt-4 text-xl font-bold tracking-tight">تسجيل الدخول</h1>
        <p className="mt-2 text-xs text-muted-foreground">
          منصة مواضيع دكتوراه الرياضيات — DocMath DZ
        </p>
        {sp.reason === "topic-limit" ? (
          <p className="mt-4 text-sm font-medium text-primary">
            سجّل الدخول لمتابعة تصفح المواضيع دون حدود
          </p>
        ) : null}
        {sp.reason === "social-no-email" ? (
          <p className="mt-4 text-sm font-medium text-destructive">
            حسابك الاجتماعي لا يشارك إيميلًا، أنشئ حسابًا بالإيميل بدلًا من ذلك
          </p>
        ) : null}
        {sp.reason === "social-failed" || sp.reason === "social-unavailable" ? (
          <p className="mt-4 text-sm font-medium text-destructive">
            تعذّر الدخول بهذا الحساب الآن، جرّب طريقة أخرى
          </p>
        ) : null}
        {sp.reason === "auth-required" ? (
          <p className="mt-4 text-sm font-medium text-primary">
            للمتابعة، سجّل الدخول أو أنشئ حسابًا أولًا.
          </p>
        ) : null}
      </div>

      {/* الدخول عبر Google مع سؤال طالب/أستاذ وعرض إعلان الدورة المجاني */}
      <GoogleSignInWithOnboarding callbackUrl={callbackUrl} />

      {/* أزرار اجتماعية صغيرة عبر Appwrite — تحت زر Google الكبير */}
      <SocialButtons callbackUrl={callbackUrl} />

      {/* فاصل خفيف */}
      <div className="my-7 flex items-center gap-3">
        <span className="h-px flex-1 bg-border" />
        <span className="text-xs text-muted-foreground">أو باسم المستخدم</span>
        <span className="h-px flex-1 bg-border" />
      </div>

      {/* الدخول باسم المستخدم وكلمة المرور */}
      <LoginForm callbackUrl={callbackUrl} />

      <p className="mt-8 text-center text-xs text-muted-foreground">
        ليس لديك حساب؟{" "}
        <Link
          href={`/signup?callbackUrl=${encodeURIComponent(callbackUrl)}${sp.reason ? `&reason=${encodeURIComponent(sp.reason)}` : ""}`}
          className="font-semibold text-primary hover:underline"
        >
          أنشئ حسابًا الآن
        </Link>
      </p>

      <p className="mt-3 text-center text-xs text-muted-foreground">
        بتسجيل الدخول أنت توافق على شروط الاستخدام
      </p>
    </div>
  );
}
