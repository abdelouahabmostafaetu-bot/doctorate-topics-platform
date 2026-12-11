import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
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
    <div dir="rtl" className="mx-auto w-full max-w-sm px-6 py-16">
      {/* شعار الموقع المتحرك (GIF) */}
      <div className="text-center">
        <div className="mx-auto w-56 overflow-hidden rounded-2xl shadow-md ring-1 ring-white/10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/auth-logo.gif"
            alt="DocMath DZ"
            width={640}
            height={360}
            fetchPriority="high"
            className="h-auto w-full object-cover"
          />
        </div>
        <h1 className="mt-5 text-xl font-bold tracking-tight">إنشاء حساب</h1>
        <p className="mt-2 text-xs text-muted-foreground">
          أنشئ حسابك كطالب أو أستاذ خلال دقيقة واحدة
        </p>
        {sp.reason === "topic-limit" ? (
          <p className="mt-4 text-sm font-medium text-primary">
            أنشئ حسابًا مجانيًا لمتابعة جميع المواضيع
          </p>
        ) : null}
        {sp.reason === "auth-required" ? (
          <p className="mt-4 text-sm font-medium text-primary">
            للمتابعة، سجّل الدخول أو أنشئ حسابًا أولًا.
          </p>
        ) : null}
      </div>

      {/* نموذج إنشاء الحساب — بدون صندوق */}
      <div className="mt-8">
        <SignupForm callbackUrl={callbackUrl} />
      </div>

      <p className="mt-8 text-center text-xs text-muted-foreground">
        لديك حساب بالفعل؟{" "}
        <Link
          href={`/signin?callbackUrl=${encodeURIComponent(callbackUrl)}${sp.reason ? `&reason=${encodeURIComponent(sp.reason)}` : ""}`}
          className="font-semibold text-primary hover:underline"
        >
          سجّل الدخول
        </Link>
      </p>

      <p className="mt-3 text-center text-xs text-muted-foreground">
        بياناتك محفوظة بأمان — لن نشاركها مع أي جهة
      </p>
    </div>
  );
}
