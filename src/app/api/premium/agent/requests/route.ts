import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  receiptByteSize,
  receiptSha256,
  requirePremiumAgentKey,
} from "@/lib/premium-agent";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/premium/agent/requests
 * ترويسة: x-premium-key (PREMIUM_AGENT_KEY)
 * - دون معطيات: طلبات pending ببيانات وصفية فقط (دون صورة الوصل).
 * - ?includeReceipt=1 : يضيف receiptData (base64) لكل طلب.
 * - ?id=<requestId> : طلب واحد كامل مع الوصل.
 * - ?status=approved|rejected : لمراجعة سابقة (بيانات وصفية).
 * كل عنصر يحمل receiptSha256 لكشف إعادة استعمال نفس الوصل.
 */
export async function GET(request: Request) {
  const denied = requirePremiumAgentKey(request);
  if (denied) return denied;

  const url = new URL(request.url);
  const id = url.searchParams.get("id")?.trim();
  const includeReceipt = url.searchParams.get("includeReceipt") === "1";
  const statusParam = url.searchParams.get("status")?.trim();
  const status =
    statusParam === "approved" || statusParam === "rejected"
      ? statusParam
      : "pending";

  const rows = id
    ? await prisma.premiumRequest.findMany({ where: { id }, take: 1 })
    : await prisma.premiumRequest.findMany({
        where: { status },
        orderBy: { createdAt: "asc" },
        take: 50,
      });

  const userIds = [...new Set(rows.map((r) => r.userId))];
  const users = userIds.length
    ? await prisma.user.findMany({
        where: { id: { in: userIds } },
        select: { id: true, email: true, realEmail: true, isPremium: true },
      })
    : [];
  const userById = new Map(users.map((u) => [u.id, u]));

  const items = rows.map((r) => {
    const user = userById.get(r.userId);
    return {
      id: r.id,
      status: r.status,
      email: r.email,
      name: r.name,
      userId: r.userId,
      accountEmail: user?.realEmail ?? user?.email ?? null,
      accountIsPremium: user?.isPremium ?? false,
      receiptName: r.receiptName,
      receiptType: r.receiptType,
      receiptBytes: receiptByteSize(r.receiptData),
      receiptSha256: receiptSha256(r.receiptData),
      createdAt: r.createdAt.toISOString(),
      reviewedAt: r.reviewedAt?.toISOString() ?? null,
      ...(includeReceipt || id ? { receiptData: r.receiptData } : {}),
    };
  });

  return NextResponse.json({ ok: true, count: items.length, items });
}
