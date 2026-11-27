// Daily automatic collection of mathematics PhD opportunities (GitHub Actions Cron).
import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { runHarvest, lastHarvestRun } from "@/lib/opportunities/harvest";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 60;

function isAuthorized(request: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return process.env.NODE_ENV !== "production";
  return request.headers.get("authorization") === `Bearer ${secret}`;
}

export async function GET(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const last = await lastHarvestRun();
  if (last && Date.now() - new Date(last.startedAt).getTime() < 30 * 60_000) {
    return NextResponse.json({ skipped: "cooldown", last });
  }
  const report = await runHarvest({ maxDetails: 6, deadlineMs: 50_000 });
  revalidatePath("/opportunities");
  return NextResponse.json(report);
}
