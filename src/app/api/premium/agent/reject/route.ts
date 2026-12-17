import { NextResponse } from "next/server";
import {
  rejectPremiumRequestById,
  requirePremiumAgentKey,
} from "@/lib/premium-agent";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/premium/agent/reject  { "id": "<requestId>", "reason": "..." }
 * ترويسة: x-premium-key. يرفض الطلب ويشعر المستخدم ليعيد إرسال وصل صحيح.
 */
export async function POST(request: Request) {
  const denied = requirePremiumAgentKey(request);
  if (denied) return denied;

  const body = (await request.json().catch(() => null)) as {
    id?: unknown;
    reason?: unknown;
  } | null;
  const id = typeof body?.id === "string" ? body.id.trim() : "";
  const reason =
    typeof body?.reason === "string" ? body.reason.trim().slice(0, 300) : "";
  if (!id) {
    return NextResponse.json(
      { ok: false, error: "Missing request id." },
      { status: 400 },
    );
  }

  const result = await rejectPremiumRequestById(id, reason || undefined);
  if (!result.ok) {
    return NextResponse.json(
      { ok: false, error: result.error },
      { status: result.status },
    );
  }
  return NextResponse.json({
    ok: true,
    rejected: true,
    alreadyRejected: result.alreadyRejected ?? false,
    email: result.email,
  });
}
