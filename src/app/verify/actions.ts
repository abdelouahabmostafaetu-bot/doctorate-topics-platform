"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { signIn } from "@/auth";
import { safeInternalPath } from "@/lib/safe-redirect";
import { isRateLimited, recordHit } from "@/lib/rate-limit";
import {
  hashToken,
  isGmailEmail,
  sendEmailCode,
  signToken,
  updateShadowEmail,
  verifyCode,
  verifyToken,
} from "@/lib/appwrite-auth";

type Pending = { uid: string; purpose: string; callbackUrl?: string };

function pendingUser(token: string) {
  const payload = verifyToken<Pending>(token);
  if (!payload || payload.purpose !== "verify") return null;
  return payload;
}

async function finishVerified(userId: string, callbackUrl: string) {
  const token = signToken({ uid: userId, purpose: "bridge" }, 120);
  await prisma.user.update({
    where: { id: userId },
    data: {
      bridgeTokenHash: hashToken(token),
      bridgeTokenExpiresAt: new Date(Date.now() + 120_000),
    },
  });
  await signIn("appwrite-bridge", { token, redirectTo: callbackUrl });
}

// إدخال الرمز — لا إعادة إرسال: أي فشل يحوّل فورًا إلى التحقق بالإيميل
export async function submitCodeAction(formData: FormData) {
  const token = String(formData.get("token") || "");
  const code = String(formData.get("code") || "").trim();
  const payload = pendingUser(token);
  if (!payload) redirect("/signup");
  const callbackUrl = safeInternalPath(payload.callbackUrl);
  const user = await prisma.user.findUnique({ where: { id: payload.uid } });
  if (!user?.appwriteUserId) redirect("/signup");

  const rateKey = `verify-code:${user.id}`;
  if (isRateLimited(rateKey, 5, 60 * 60_000).limited) {
    redirect(`/verify?token=${encodeURIComponent(token)}&step=email&error=rate`);
  }
  recordHit(rateKey, 60 * 60_000);

  try {
    await verifyCode(user.appwriteUserId, code);
  } catch {
    // فشل الرمز: تحويل مباشر إلى الإيميل وطلب إيميل المستخدم
    redirect(`/verify?token=${encodeURIComponent(token)}&step=email&error=code`);
  }
  const viaPhone = Boolean(user.phone) && !user.realEmail;
  await prisma.user.update({
    where: { id: user.id },
    data: viaPhone
      ? { phoneVerified: new Date() }
      : { emailVerified: new Date() },
  });
  await finishVerified(user.id, callbackUrl);
}

// خطوة الإيميل البديلة: يطلب إيميله ويرسل إليه رمزًا
export async function submitEmailAction(formData: FormData) {
  const token = String(formData.get("token") || "");
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const payload = pendingUser(token);
  if (!payload) redirect("/signup");
  if (!isGmailEmail(email)) {
    redirect(`/verify?token=${encodeURIComponent(token)}&step=email&error=email`);
  }
  const user = await prisma.user.findUnique({ where: { id: payload.uid } });
  if (!user?.appwriteUserId) redirect("/signup");
  const taken = await prisma.user.findFirst({
    where: {
      id: { not: user.id },
      OR: [{ email }, { realEmail: email }],
    },
    select: { id: true },
  });
  if (taken) {
    redirect(`/verify?token=${encodeURIComponent(token)}&step=email&error=taken`);
  }
  try {
    await updateShadowEmail(user.appwriteUserId, email);
    await sendEmailCode(user.appwriteUserId, email);
  } catch {
    redirect(`/verify?token=${encodeURIComponent(token)}&step=email&error=send`);
  }
  await prisma.user.update({
    where: { id: user.id },
    data: { realEmail: email },
  });
  redirect(`/verify?token=${encodeURIComponent(token)}&step=code&via=email`);
}
