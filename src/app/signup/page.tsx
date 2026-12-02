import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { AuthHero } from "@/components/auth/auth-hero";
import { SignupForm } from "@/components/auth/signup-form";
import { safeInternalPath } from "@/lib/safe-redirect";

export const metadata = {
  title: "إنشاء حساب — منصة مواضيع دكتوراه الرياضيات",
};

export default async function SignUpPage({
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
        title="إنشاء حساب"
        subtitle="أنشئ حسابك كطالب أو أستاذ خلال دقيقة واحدة"
      />

      <div className="px-6">
        {sp.reason === "topic-limit" ? (
          <p className="mt-6 text-center text-sm font-medium text-primary">
            أنشئ حسابًا مجانيًا لمتابعة جميع المواضيع
          </p>
        ) : null}
        {sp.reason === "auth-required" ? (
          <p className="mt-6 text-center text-sm font-medium text-primary">
            للمتابعة، سجّل الدخول أو أنشئ حسابًا أولًا.
          </p>
        ) : null}

        {/* رابط تسجيل الدخول في الأعلى */}
        <p className="mt-8 text-center text-sm text-primary">
          لديك حساب بالفعل؟{" "}
          <Link
            href={`/signin?callbackUrl=${encodeURIComponent(callbackUrl)}${sp.reason ? `&reason=${encodeURIComponent(sp.reason)}` : ""}`}
            className="font-bold hover:underline"
          >
            سجّل الدخول
          </Link>
        </p>

        {/* فاصل */}
        <div className="my-7 flex items-center gap-3">
          <span className="h-px flex-1 bg-primary/30" />
          <span className="text-xs font-bold text-primary">بيانات الحساب</span>
          <span className="h-px flex-1 bg-primary/30" />
        </div>

        {/* نموذج إنشاء الحساب */}
        <SignupForm callbackUrl={callbackUrl} />

        <p className="mt-6 text-center text-xs text-muted-foreground">
          بياناتك محفوظة بأمان — لن نشاركها مع أي جهة
        </p>
      </div>
    </div>
  );
}
