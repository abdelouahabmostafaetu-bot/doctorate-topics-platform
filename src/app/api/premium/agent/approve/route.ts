import { NextResponse } from "next/server";
import {
  approvePremiumRequestById,
  requirePremiumAgentKey,
} from "@/lib/premium-agent";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/premium/agent/approve  { "id": "<requestId>" }
 * ترويسة: x-premium-key. يفعّل Premium مدى الحياة ويرسل بريدًا للمستخدم.
 */
export async function POST(request: Request) {
  const denied = requirePremiumAgentKey(request);
  if (denied) return denied;

  const body = (await request.json().catch(() => null)) as {
    id?: unknown;
  } | null;
  const id = typeof body?.id === "string" ? body.id.trim() : "";
  if (!id) {
    return NextResponse.json(
      { ok: false, error: "Missing request id." },
      { status: 400 },
    );
  }

  const result = await approvePremiumRequestById(id);
  if (!result.ok) {
    return NextResponse.json(
      { ok: false, error: result.error },
      { status: result.status },
    );
  }
  return NextResponse.json({
    ok: true,
    approved: true,
    alreadyApproved: result.alreadyApproved ?? false,
    email: result.email,
  });
}
