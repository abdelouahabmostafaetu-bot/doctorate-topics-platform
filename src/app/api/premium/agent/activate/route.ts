import { NextResponse } from "next/server";
import {
  activatePremiumByEmailAddress,
  requirePremiumAgentKey,
} from "@/lib/premium-agent";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/premium/agent/activate  { "email": "user@example.com" }
 * ترويسة: x-premium-key. تفعيل مباشر بالبريد (مجاني) + بريد للمستخدم.
 */
export async function POST(request: Request) {
  const denied = requirePremiumAgentKey(request);
  if (denied) return denied;

  const body = (await request.json().catch(() => null)) as {
    email?: unknown;
  } | null;
  const email = typeof body?.email === "string" ? body.email : "";
  if (!email.trim()) {
    return NextResponse.json(
      { ok: false, error: "Missing email." },
      { status: 400 },
    );
  }

  const result = await activatePremiumByEmailAddress(email);
  if (!result.ok) {
    return NextResponse.json(
      { ok: false, error: result.error },
      { status: result.status },
    );
  }
  return NextResponse.json({
    ok: true,
    activated: true,
    alreadyPremium: result.alreadyPremium ?? false,
    email: result.email,
  });
}
