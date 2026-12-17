// استقبال إعلانات الموجز مباشرة من Muse (المهمة اليومية) دون دفع كود.
// الحماية: ترويسة x-feed-key تطابق متغير البيئة السري FEED_INGEST_KEY
// (مقارنة ثابتة الزمن، وإغلاق كامل إن لم يُضبط المفتاح).
// المسار مستثنى من بوابة الموقع في middleware مثل /api/cron/*،
// لكنه لا يقبل أي طلب دون المفتاح الصحيح.

import { createHash, timingSafeEqual } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import type { FeedAnnouncement } from "@/lib/dz-news/feed-announcements";
import {
  deleteFeedAnnouncement,
  listFeedAnnouncements,
  upsertFeedAnnouncement,
} from "@/lib/dz-news/feed-store";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function keyOk(req: NextRequest): boolean {
  const secret = process.env.FEED_INGEST_KEY;
  const given = req.headers.get("x-feed-key") ?? "";
  if (!secret || !given) return false; // fail closed
  const a = createHash("sha256").update(given).digest();
  const b = createHash("sha256").update(secret).digest();
  return timingSafeEqual(a, b);
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function cleanStr(v: unknown, max: number): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

function validate(raw: unknown): FeedAnnouncement | string {
  if (!raw || typeof raw !== "object") return "not an object";
  const r = raw as Record<string, unknown>;
  const item: FeedAnnouncement = {
    id: cleanStr(r.id, 120),
    kicker: cleanStr(r.kicker, 120),
    title: cleanStr(r.title, 300),
    category: cleanStr(r.category, 80),
    body: cleanStr(r.body, 3000),
    why: cleanStr(r.why, 400) || undefined,
    imageUrl: cleanStr(r.imageUrl, 1000) || undefined,
    imageUrls: Array.isArray(r.imageUrls)
      ? r.imageUrls.map((u) => cleanStr(u, 1000)).filter(Boolean)
      : undefined,
    publishedAt: cleanStr(r.publishedAt, 10),
    deadline: cleanStr(r.deadline, 10) || undefined,
    deadlineLabel: cleanStr(r.deadlineLabel, 80) || undefined,
    sourceName: cleanStr(r.sourceName, 160),
    sourceUrl: cleanStr(r.sourceUrl, 600),
  };
  if (!item.kicker || !item.title || !item.category || !item.body)
    return "missing kicker/title/category/body";
  if (!DATE_RE.test(item.publishedAt)) return "publishedAt must be YYYY-MM-DD";
  if (item.deadline && !DATE_RE.test(item.deadline))
    return "deadline must be YYYY-MM-DD";
  let url: URL;
  try {
    url = new URL(item.sourceUrl);
  } catch {
    return "sourceUrl is not a valid URL";
  }
  if (url.protocol !== "https:" && url.protocol !== "http:")
    return "sourceUrl must be http(s)";
  // دمج imageUrl القديم في imageUrls، إزالة التكرار، حد أقصى صورتان
  const imgs = [...(item.imageUrls ?? []), ...(item.imageUrl ? [item.imageUrl] : [])];
  item.imageUrls = [...new Set(imgs)].slice(0, 2);
  if (item.imageUrls.length === 0) item.imageUrls = undefined;
  else item.imageUrl = item.imageUrls[0]; // توافق خلفي
  for (const u of item.imageUrls ?? []) {
    let img: URL;
    try {
      img = new URL(u);
    } catch {
      return "imageUrls must be valid URLs";
    }
    if (img.protocol !== "https:") return "imageUrls must be https";
  }
  if (!item.sourceName) item.sourceName = url.hostname;
  if (!item.id)
    item.id = `${item.publishedAt}-${item.title.slice(0, 40)}`
      .replace(/\s+/g, "-")
      .toLowerCase();
  return item;
}

// POST { announcements: [...] } أو إعلان واحد مباشرة
export async function POST(req: NextRequest) {
  if (!keyOk(req))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let payload: unknown;
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const list: unknown[] = Array.isArray(
    (payload as { announcements?: unknown })?.announcements,
  )
    ? ((payload as { announcements: unknown[] }).announcements)
    : [payload];
  if (list.length === 0 || list.length > 20)
    return NextResponse.json(
      { error: "Send 1 to 20 announcements" },
      { status: 400 },
    );

  let inserted = 0;
  let updated = 0;
  const errors: string[] = [];
  for (const raw of list) {
    const item = validate(raw);
    if (typeof item === "string") {
      errors.push(item);
      continue;
    }
    try {
      (await upsertFeedAnnouncement(item)) ? inserted++ : updated++;
    } catch {
      errors.push(`store failed: ${item.title.slice(0, 60)}`);
    }
  }
  return NextResponse.json(
    { ok: errors.length === 0, inserted, updated, errors },
    { status: errors.length ? 207 : 200 },
  );
}

// GET: فحص سريع أن الربط يعمل + أحدث الإعلانات (بالمفتاح نفسه)
export async function GET(req: NextRequest) {
  if (!keyOk(req))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const items = await listFeedAnnouncements(20);
  return NextResponse.json({ ok: true, count: items.length, items });
}

// DELETE ?id=<id> أو ?ids=<id1>,<id2> : حذف إعلان/إعلانات (بالمفتاح نفسه)
export async function DELETE(req: NextRequest) {
  if (!keyOk(req))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const params = req.nextUrl.searchParams;
  const raw = params.get("ids") ?? params.get("id") ?? "";
  const ids = [...new Set(raw.split(",").map((s) => s.trim()).filter(Boolean))];
  if (ids.length === 0 || ids.length > 20 || ids.some((id) => id.length > 200))
    return NextResponse.json(
      { error: "Send ?id=<id> (1 to 20 ids via ?ids=)" },
      { status: 400 },
    );
  let deleted = 0;
  const notFound: string[] = [];
  for (const id of ids) {
    try {
      (await deleteFeedAnnouncement(id)) ? deleted++ : notFound.push(id);
    } catch {
      notFound.push(id);
    }
  }
  return NextResponse.json(
    { ok: notFound.length === 0, deleted, notFound },
    { status: notFound.length ? 207 : 200 },
  );
}
