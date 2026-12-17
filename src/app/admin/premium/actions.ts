"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { sendMail } from "@/lib/mail";

async function requireAdmin() {
  const session = await auth();
  const role = session?.user?.role;
  if (!session?.user?.id || (role !== "ADMIN" && role !== "SUPER_ADMIN")) {
    throw new Error("Admins only");
  }
  return session.user.id;
}

export async function approvePremiumRequest(formData: FormData) {
  const adminId = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const req = await prisma.premiumRequest.findUnique({ where: { id } });
  if (!req || req.status !== "pending") return;

  await prisma.$transaction([
    prisma.user.update({
      where: { id: req.userId },
      data: { isPremium: true, premiumActivatedAt: new Date() },
    }),
    prisma.premiumRequest.update({
      where: { id },
      data: { status: "approved", reviewedById: adminId, reviewedAt: new Date() },
    }),
  ]);

  await sendMail({
    to: req.email,
    subject: "تم تفعيل حسابك Premium 👑 — DocMath DZ",
    html: `<div dir="rtl" style="font-family:sans-serif;line-height:1.9">
<p>مرحبًا ${req.name ?? ""}،</p>
<p>تم تفعيل حسابك <b>Premium</b> في DocMath DZ مدى الحياة. كل الأقسام مفتوحة لك الآن دون حدود.</p>
<p><a href="https://docmathdz.dev">docmathdz.dev</a></p>
</div>`,
  }).catch(() => false);

  revalidatePath("/admin/premium");
}

export async function rejectPremiumRequest(formData: FormData) {
  const adminId = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  await prisma.premiumRequest.updateMany({
    where: { id, status: "pending" },
    data: { status: "rejected", reviewedById: adminId, reviewedAt: new Date() },
  });
  revalidatePath("/admin/premium");
}

/** تفعيل يدوي مباشر بالبريد (للتفعيل المجاني عبر support@docmathdz.dev) */
export async function activatePremiumByEmail(formData: FormData) {
  await requireAdmin();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!email) return;
  const user = await prisma.user.findFirst({
    where: {
      OR: [{ email }, { realEmail: email }],
    },
    select: { id: true, name: true },
  });
  if (!user) return;
  await prisma.user.update({
    where: { id: user.id },
    data: { isPremium: true, premiumActivatedAt: new Date() },
  });
  await sendMail({
    to: email,
    subject: "تم تفعيل حسابك Premium 👑 — DocMath DZ",
    html: `<div dir="rtl" style="font-family:sans-serif;line-height:1.9">
<p>مرحبًا ${user.name}،</p>
<p>تم تفعيل حسابك <b>Premium</b> في DocMath DZ مدى الحياة. كل الأقسام مفتوحة لك الآن دون حدود.</p>
<p><a href="https://docmathdz.dev">docmathdz.dev</a></p>
</div>`,
  }).catch(() => false);
  revalidatePath("/admin/premium");
}
