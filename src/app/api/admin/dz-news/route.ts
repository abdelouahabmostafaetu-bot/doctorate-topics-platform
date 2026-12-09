import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { newsCol } from "@/lib/dz-news/harvest";

export async function PATCH(request: NextRequest) {
  const session = await auth();
  const role = session?.user?.role;
  if (!session?.user?.id || (role !== "ADMIN" && role !== "SUPER_ADMIN")) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  const body = (await request.json().catch(() => null)) as { sourceUrl?: string; action?: string } | null;
  const sourceUrl = body?.sourceUrl?.trim();
  const action = body?.action;
  if (!sourceUrl || (action !== "delete" && action !== "toggleClosed")) {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }

  const col = await newsCol();
  if (action === "delete") {
    await col.updateOne({ sourceUrl }, { $set: { hidden: true, manualHidden: true } });
  } else {
    const doc = await col.findOne({ sourceUrl }, { projection: { closed: 1 } });
    await col.updateOne({ sourceUrl }, { $set: { closed: !doc?.closed } });
  }

  revalidatePath("/");
  revalidatePath("/dz-news");
  return NextResponse.json({ ok: true });
}
