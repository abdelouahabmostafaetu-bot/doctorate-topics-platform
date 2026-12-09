// Automatic collection of Algerian mathematics-PhD announcements (GitHub Actions cron).
import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { runDzHarvest } from "@/lib/dz-news/harvest";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 60;

export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  const ok = secret ? request.headers.get("authorization") === `Bearer ${secret}` : process.env.NODE_ENV !== "production";
  if (!ok) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  if (request.nextUrl.searchParams.get("revalidate") === "1") {
    revalidatePath("/");
    revalidatePath("/dz-news");
    return NextResponse.json({ revalidated: true });
  }
  const report = await runDzHarvest(50_000);
  revalidatePath("/");
  revalidatePath("/dz-news");
  return NextResponse.json(report);
}
