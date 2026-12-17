import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendMail } from "@/lib/mail";

/**
 * اتصال آمن بين Muse وموقع DocMath DZ لتفعيل Premium.
 * الحماية: متغير بيئة سري PREMIUM_AGENT_KEY يُرسَل في ترويسة x-premium-key.
 * - مقارنة ثابتة الزمن (constant-time) على بصمة SHA-256 للطرفين.
 * - Fail-closed: إن لم يُضبط المفتاح أو كان قصيرًا، كل الطلبات مرفوضة.
 * - المفتاح لا يُسجَّل ولا يظهر في أي رد.
 */

const MIN_KEY_LENGTH = 32;

function digest(value: string): Buffer {
  return createHash("sha256").update(value, "utf8").digest();
}

/** يعيد رد خطأ إن فشلت المصادقة، أو null إن نجحت. */
export function requirePremiumAgentKey(request: Request): NextResponse | null {
  const expected = (process.env.PREMIUM_AGENT_KEY ?? "").trim();
  if (expected.length < MIN_KEY_LENGTH) {
    // غير مضبوط بعد: مغلق تمامًا
    return NextResponse.json(
      { ok: false, error: "Premium agent API is not configured." },
      { status: 503 },
    );
  }
  const provided = request.headers.get("x-premium-key") ?? "";
  if (!provided || !timingSafeEqual(digest(provided), digest(expected))) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized" },
      { status: 401 },
    );
  }
  return null;
}

/** بصمة الوصل لكشف إعادة استعمال نفس الوصل في طلبات أخرى. */
export function receiptSha256(receiptDataBase64: string): string {
  return createHash("sha256")
    .update(Buffer.from(receiptDataBase64, "base64"))
    .digest("hex");
}

export function receiptByteSize(receiptDataBase64: string): number {
  return Buffer.from(receiptDataBase64, "base64").length;
}

async function sendActivationEmail(to: string, name: string | null) {
  await sendMail({
    to,
    subject: "تم تفعيل حسابك Premium 👑 — DocMath DZ",
    html: `<div dir="rtl" style="font-family:sans-serif;line-height:1.9">
<p>مرحبًا ${name ?? ""}،</p>
<p>تم تفعيل حسابك <b>Premium</b> في DocMath DZ مدى الحياة. كل الأقسام مفتوحة لك الآن دون حدود.</p>
<p><a href="https://docmathdz.dev">docmathdz.dev</a></p>
</div>`,
  }).catch(() => false);
}

export type ApproveResult =
  | { ok: true; alreadyApproved?: boolean; email: string }
  | { ok: false; status: number; error: string };

/** الموافقة على طلب تفعيل: Premium مدى الحياة + بريد للمستخدم. آمنة عند التكرار. */
export async function approvePremiumRequestById(
  id: string,
): Promise<ApproveResult> {
  const req = await prisma.premiumRequest.findUnique({ where: { id } });
  if (!req) return { ok: false, status: 404, error: "Request not found." };
  if (req.status === "approved") {
    return { ok: true, alreadyApproved: true, email: req.email };
  }
  if (req.status !== "pending") {
    return { ok: false, status: 409, error: `Request is ${req.status}.` };
  }

  await prisma.$transaction([
    prisma.user.update({
      where: { id: req.userId },
      data: { isPremium: true, premiumActivatedAt: new Date() },
    }),
    prisma.premiumRequest.update({
      where: { id },
      data: { status: "approved", reviewedAt: new Date() },
    }),
  ]);

  await sendActivationEmail(req.email, req.name);
  return { ok: true, email: req.email };
}

export type RejectResult =
  | { ok: true; alreadyRejected?: boolean; email: string }
  | { ok: false; status: number; error: string };

/** رفض طلب تفعيل مع إشعار المستخدم ليعيد إرسال وصل صحيح. آمنة عند التكرار. */
export async function rejectPremiumRequestById(
  id: string,
  reason?: string,
): Promise<RejectResult> {
  const req = await prisma.premiumRequest.findUnique({ where: { id } });
  if (!req) return { ok: false, status: 404, error: "Request not found." };
  if (req.status === "rejected") {
    return { ok: true, alreadyRejected: true, email: req.email };
  }
  if (req.status !== "pending") {
    return { ok: false, status: 409, error: `Request is ${req.status}.` };
  }

  await prisma.premiumRequest.update({
    where: { id },
    data: { status: "rejected", reviewedAt: new Date() },
  });

  await sendMail({
    to: req.email,
    subject: "وصل الدفع يحتاج تصحيحًا — DocMath DZ",
    html: `<div dir="rtl" style="font-family:sans-serif;line-height:1.9">
<p>مرحبًا ${req.name ?? ""}،</p>
<p>لم نتمكن من تأكيد وصل الدفع الذي أرسلته${reason ? `: ${reason}` : ""}.</p>
<p>أعد إرسال وصل واضح بمبلغ 500 دج من صفحة الترقية، أو راسلنا على support@docmathdz.dev.</p>
<p><a href="https://docmathdz.dev/upgrade">docmathdz.dev/upgrade</a></p>
</div>`,
  }).catch(() => false);

  return { ok: true, email: req.email };
}

export type ActivateResult =
  | { ok: true; alreadyPremium?: boolean; email: string }
  | { ok: false; status: number; error: string };

/** تفعيل مباشر بالبريد (للتفعيل المجاني). آمنة عند التكرار. */
export async function activatePremiumByEmailAddress(
  rawEmail: string,
): Promise<ActivateResult> {
  const email = rawEmail.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, status: 400, error: "Invalid email." };
  }
  const user = await prisma.user.findFirst({
    where: { OR: [{ email }, { realEmail: email }] },
    select: { id: true, name: true, isPremium: true },
  });
  if (!user) return { ok: false, status: 404, error: "User not found." };
  if (user.isPremium) {
    return { ok: true, alreadyPremium: true, email };
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { isPremium: true, premiumActivatedAt: new Date() },
  });
  await sendActivationEmail(email, user.name);
  return { ok: true, email };
}
