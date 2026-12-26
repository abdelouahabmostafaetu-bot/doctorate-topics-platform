import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { signIn } from "@/auth";
import { safeInternalPath } from "@/lib/safe-redirect";
import {
  appwriteAuthEnabled,
  fetchOAuthAccount,
  hashToken,
  isValidEmail,
  publicOrigin,
  signToken,
} from "@/lib/appwrite-auth";

// عودة OAuth من Appwrite: نتحقق من الجلسة في الخادم، نربط/ننشئ مستخدم
// MongoDB بالإيميل الموثّق، ثم نصنع رمز جسر أحادي الاستعمال لجلسة NextAuth.
export async function GET(request: Request) {
  const url = new URL(request.url);
  const fail = (reason: string) =>
    NextResponse.redirect(new URL(`/signin?reason=${reason}`, publicOrigin(request)));
  if (!appwriteAuthEnabled()) return fail("social-unavailable");

  const userId = url.searchParams.get("userId") || "";
  const secret = url.searchParams.get("secret") || "";
  const callbackUrl = safeInternalPath(url.searchParams.get("callbackUrl"));
  if (!userId || !secret) return fail("social-failed");

  let account: Record<string, unknown>;
  try {
    account = await fetchOAuthAccount(userId, secret);
  } catch {
    return fail("social-failed");
  }
  const email = String(account.email || "").trim().toLowerCase();
  if (!isValidEmail(email)) return fail("social-no-email");
  const name =
    String(account.name || "").trim() || email.split("@")[0];

  let user = await prisma.user.findFirst({
    where: { OR: [{ email }, { realEmail: email }, { appwriteUserId: userId }] },
  });
  if (user?.blocked) return fail("social-failed");
  if (!user) {
    user = await prisma.user.create({
      data: {
        email,
        realEmail: email,
        name,
        userType: "student",
        emailVerified: new Date(),
        appwriteUserId: userId,
      },
    });
  } else {
    user = await prisma.user.update({
      where: { id: user.id },
      data: {
        realEmail: user.realEmail || email,
        emailVerified: user.emailVerified || new Date(),
        appwriteUserId: userId,
      },
    });
  }

  const token = signToken({ uid: user.id, purpose: "bridge" }, 120);
  await prisma.user.update({
    where: { id: user.id },
    data: {
      bridgeTokenHash: hashToken(token),
      bridgeTokenExpiresAt: new Date(Date.now() + 120_000),
    },
  });
  await signIn("appwrite-bridge", { token, redirectTo: callbackUrl });
  return fail("social-failed");
}
