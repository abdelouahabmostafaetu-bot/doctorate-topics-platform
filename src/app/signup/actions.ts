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
import { redirect } from "next/navigation";
import {
  appwriteAuthEnabled,
  createShadowUser,
  isGmailEmail,
  newAppwriteUserId,
  normalizeAlgerianPhone,
  phoneVerificationEnabled,
  sendEmailCode,
  sendPhoneCode,
  signToken,
} from "@/lib/appwrite-auth";

export type SignupFormState = {
  error?: string;
  values?: {
    username: string;
    userType: string;
    verifyMethod: string;
    contactEmail: string;
    contactPhone: string;
    agree: boolean;
  };
};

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
  const verifyMethod = formData.get("verifyMethod");
  const contactEmail = ((formData.get("contactEmail") as string) || "").trim().toLowerCase();
  const contactPhoneRaw = ((formData.get("contactPhone") as string) || "").trim();
  // عند أي خطأ نعيد القيم الآمنة فقط حتى لا يعيد المستخدم كتابة كل شيء
  const fail = (error: string): SignupFormState => ({
    error,
    values: {
      username,
      userType: typeof userType === "string" ? userType : "student",
      verifyMethod:
        verifyMethod === "phone" && phoneVerificationEnabled()
          ? "phone"
          : "email",
      contactEmail,
      contactPhone: contactPhoneRaw,
      agree: Boolean(agree),
    },
  });

  if (!USERNAME_REGEX.test(username)) {
    return fail("اسم المستخدم يجب أن يكون بين 3 و20 حرفًا لاتينيًا أو أرقامًا أو الرموز _ . - فقط (بدون مسافات)");
  }
  if (password.length < 6) {
    return fail("كلمة المرور يجب أن تكون 6 أحرف على الأقل");
  }
  if (password !== confirmPassword) {
    return fail("كلمتا المرور غير متطابقتين — أعد كتابة كلمة المرور فقط");
  }
  if (userType !== "teacher" && userType !== "student") {
    return fail("اختر صفتك: طالب أو أستاذ");
  }
  if (!agree) {
    return fail("يجب الموافقة على شروط الاستخدام لإنشاء الحساب");
  }

  // التحقق عند إنشاء الحساب: إيميل Gmail فقط حاليًا — الهاتف نائم
  // حتى يُربط مزود SMS ويُفعَّل APPWRITE_PHONE_ENABLED
  const verifyEnabled = appwriteAuthEnabled();
  let realEmail: string | null = null;
  let phone: string | null = null;
  if (verifyEnabled) {
    if (verifyMethod === "phone" && !phoneVerificationEnabled()) {
      return fail("التحقق برقم الهاتف غير متاح حاليًا — استعمل إيميل Gmail للتحقق");
    }
    if (verifyMethod === "phone") {
      phone = normalizeAlgerianPhone(contactPhoneRaw);
      if (!phone) return fail("أدخل رقم هاتف جزائريًا صحيحًا يبدأ بـ 05 أو 06 أو 07");
    } else {
      if (!isGmailEmail(contactEmail)) return fail("نقبل إيميلات Gmail فقط — أدخل إيميلًا ينتهي بـ @gmail.com");
      realEmail = contactEmail;
    }
    const taken = await prisma.user.findFirst({
      where: realEmail
        ? { OR: [{ email: realEmail }, { realEmail }] }
        : { phone: phone as string },
      select: { id: true },
    });
    if (taken) return fail("هذا الإيميل أو الرقم مربوط بحساب آخر");
  }

  const meta = await getRequestMeta();
  const ip = meta.ip ?? "unknown";

  const human = await verifyTurnstile(readTurnstileToken(formData), ip);
  if (!human.ok) {
    return fail("تعذّر التحقق من أنك إنسان — أعد تحميل الصفحة وحاول مجددًا");
  }

  const rateKey = `signup:${ip}`;
  const gate = isRateLimited(rateKey, SIGNUP_LIMIT);
  if (gate.limited) {
    const minutes = Math.ceil(gate.retryAfterSec / 60);
    return fail(`تم إنشاء حسابات كثيرة من هذا الجهاز مؤخرًا — أعد المحاولة بعد ${minutes} دقيقة`);
  }

  const email = usernameToEmail(username);
  const existing = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });
  if (existing) {
    return fail("اسم المستخدم محجوز — اختر اسمًا آخر");
  }

  const now = new Date();
  const passwordHash = await bcrypt.hash(password, 10);
  const createdUser = await prisma.user.create({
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
      ...(verifyEnabled
        ? { realEmail, phone, verificationRequired: true }
        : {}),
    },
  });
  recordHit(rateKey, SIGNUP_WINDOW_MS);

  if (verifyEnabled) {
    const appwriteUserId = newAppwriteUserId();
    await prisma.user.update({
      where: { id: createdUser.id },
      data: { appwriteUserId },
    });
    const pending = signToken(
      { uid: createdUser.id, purpose: "verify", callbackUrl },
      60 * 60,
    );
    try {
      await createShadowUser({
        userId: appwriteUserId,
        email: realEmail || undefined,
        phone: phone || undefined,
        name: username,
        password,
      });
      if (phone) await sendPhoneCode(appwriteUserId, phone);
      else if (realEmail) await sendEmailCode(appwriteUserId, realEmail);
    } catch {
      // فشل الإرسال: تحويل مباشر إلى التحقق بالإيميل دون إعادة إرسال
      redirect(`/verify?token=${encodeURIComponent(pending)}&step=email&error=code`);
    }
    redirect(`/verify?token=${encodeURIComponent(pending)}&step=code`);
  }

  try {
    await signIn("credentials", {
      username,
      password,
      redirectTo: callbackUrl,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return fail("تم إنشاء الحساب — سجّل الدخول الآن من صفحة الدخول");
    }
    throw error;
  }
  return {};
}
