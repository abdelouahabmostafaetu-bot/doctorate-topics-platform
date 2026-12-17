import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { sendMail } from "@/lib/mail";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BYTES = 3 * 1024 * 1024;
const ALLOWED = ["image/png", "image/jpeg", "image/webp", "application/pdf"];

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "سجّل الدخول أولًا." }, { status: 401 });
  }
  if (session.user.isPremium) {
    return NextResponse.json({ error: "حسابك Premium مفعّل أصلًا." }, { status: 400 });
  }

  const form = await request.formData().catch(() => null);
  const receipt = form?.get("receipt");
  const email = String(form?.get("email") ?? "").trim();
  const name = String(form?.get("name") ?? "").trim();
  if (!(receipt instanceof File) || receipt.size === 0) {
    return NextResponse.json({ error: "ارفع صورة وصل الدفع." }, { status: 400 });
  }
  if (receipt.size > MAX_BYTES) {
    return NextResponse.json({ error: "حجم الوصل أكبر من 3MB." }, { status: 400 });
  }
  if (!ALLOWED.includes(receipt.type)) {
    return NextResponse.json({ error: "الوصل يجب أن يكون صورة أو PDF." }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "بريد إلكتروني غير صالح." }, { status: 400 });
  }

  const pending = await prisma.premiumRequest.count({
    where: { userId: session.user.id, status: "pending" },
  });
  if (pending >= 3) {
    return NextResponse.json(
      { error: "لديك طلبات قيد المراجعة، انتظر التفعيل أو راسل support@docmathdz.dev" },
      { status: 429 },
    );
  }

  const receiptData = Buffer.from(await receipt.arrayBuffer()).toString("base64");
  const created = await prisma.premiumRequest.create({
    data: {
      userId: session.user.id,
      email,
      name: name || session.user.name || null,
      receiptName: receipt.name.slice(0, 200),
      receiptType: receipt.type,
      receiptData,
    },
    select: { id: true },
  });

  // إشعار الدعم (لا يُفشل الطلب إن تعذّر البريد)
  await sendMail({
    to: "support@docmathdz.dev",
    subject: "طلب تفعيل Premium جديد — DocMath DZ",
    html: `<p>وصل دفع جديد بانتظار المراجعة في لوحة الإدارة /admin/premium</p>
<p>الحساب: ${name || session.user.name || ""} — ${email}</p>
<p>رقم الطلب: ${created.id}</p>`,
  }).catch(() => false);

  return NextResponse.json({ ok: true, id: created.id });
}
