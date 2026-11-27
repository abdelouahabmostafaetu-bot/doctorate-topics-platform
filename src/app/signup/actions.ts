"use server";

import { AuthError } from "next-auth";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { signIn } from "@/auth";
import { usernameToEmail, USERNAME_REGEX } from "@/lib/username";
import { safeInternalPath } from "@/lib/safe-redirect";
import { verifyTurnstile } from "@/lib/turnstile";
import { isRateLimited, recordHit } from "@/lib/rate-limit";
import { getRequestMeta } from "@/lib/request-meta";

export type SignupFormState = { error?: string };

const SIGNUP_LIMIT = 3;
const SIGNUP_WINDOW_MS = 60 * 60_000;

function readTurnstileToken(formData: FormData): string | undefined {
  const fromWidget = formData.get("cf-turnstile-response");
  const fromHidden = formData.get("cf-turnstile-token");
  const token =
    (typeof fromWidget === "string" && fromWidget) ||
    (typeof fromHidden === "string" && fromHidden) ||
    "";
  return token || undefined;
}

export async function registerAction(
  _prevState: SignupFormState,
  formData: FormData,
): Promise<SignupFormState> {
  if (process.env.PRIVATE_SITE_MODE === "true") {
    return { error: "التسجيل متوقف مؤقتًا." };
  }
  const username = ((formData.get("username") as string) || "").trim();
  const password = (formData.get("password") as string) || "";
  const confirmPassword = (formData.get("confirmPassword") as string) || "";
  const userType = formData.get("userType");
  const agree = formData.get("agree");
  const callbackUrl = safeInternalPath(formData.get("callbackUrl"));

  if (!USERNAME_REGEX.test(username)) {
    return {
      error:
        "اسم المستخدم يجب أن يكون بين 3 و20 حرفًا لاتينيًا أو أرقامًا أو الرموز _ . - فقط (بدون مسافات)",
    };
  }
  if (password.length < 6) {
    return { error: "كلمة المرور يجب أن تكون 6 أحرف على الأقل" };
  }
  if (password !== confirmPassword) {
    return { error: "كلمتا المرور غير متطابقتين" };
  }
  if (userType !== "teacher" && userType !== "student") {
    return { error: "اختر صفتك: طالب أو أستاذ" };
  }
  if (!agree) {
    return { error: "يجب الموافقة على شروط الاستخدام لإنشاء الحساب" };
  }

  const meta = await getRequestMeta();
  const ip = meta.ip ?? "unknown";

  const human = await verifyTurnstile(readTurnstileToken(formData), ip);
  if (!human.ok) {
    return {
      error: "تعذّر التحقق من أنك إنسان — أعد تحميل الصفحة وحاول مجددًا",
    };
  }

  const rateKey = `signup:${ip}`;
  const gate = isRateLimited(rateKey, SIGNUP_LIMIT);
  if (gate.limited) {
    const minutes = Math.ceil(gate.retryAfterSec / 60);
    return {
      error: `تم إنشاء حسابات كثيرة من هذا الجهاز مؤخرًا — أعد المحاولة بعد ${minutes} دقيقة`,
    };
  }

  const email = usernameToEmail(username);
  const existing = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });
  if (existing) {
    return { error: "اسم المستخدم محجوز — اختر اسمًا آخر" };
  }

  const now = new Date();
  const passwordHash = await bcrypt.hash(password, 10);
  await prisma.user.create({
    data: {
      email,
      name: username,
      passwordHash,
      userType,
      signupIp: meta.ip,
      lastIp: meta.ip,
      lastUserAgent: meta.userAgent,
      lastCountry: meta.country,
      lastCity: meta.city,
      lastSeenAt: now,
    },
  });
  recordHit(rateKey, SIGNUP_WINDOW_MS);

  try {
    await signIn("credentials", {
      username,
      password,
      redirectTo: callbackUrl,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "تم إنشاء الحساب — سجّل الدخول الآن من صفحة الدخول" };
    }
    throw error;
  }
  return {};
}
