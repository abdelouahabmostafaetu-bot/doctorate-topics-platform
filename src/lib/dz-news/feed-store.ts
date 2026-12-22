// تخزين إعلانات الموجز في MongoDB (مجموعة feed_announcements)
// بنفس أسلوب harvest.ts: عميل mongodb مباشر، دون تغيير مخطط Prisma.
// الإعلانات تُضاف عبر POST /api/feed-announcements المحمي بـ FEED_INGEST_KEY،
// فلا حاجة لدفع كود جديد كل يوم.

import { createHash } from "crypto";
import { MongoClient, ObjectId } from "mongodb";
import type { FeedAnnouncement } from "./feed-announcements";
import {
  CATEGORY_ORDER,
  feedCategoryFilter,
  type FeedCategoryKey,
} from "./feed-categories";

export type FeedAnnouncementDoc = FeedAnnouncement & {
  /** بصمة منع التكرار: sha256(sourceUrl + title) */
  dedupeKey: string;
  createdAt: Date;
  updatedAt: Date;
};

let client: MongoClient | undefined;

export async function feedCol() {
  const uri = process.env.DATABASE_URL;
  if (!uri) throw new Error("DATABASE_URL is required");
  client ??= new MongoClient(uri, {
    serverSelectionTimeoutMS: 5000,
    connectTimeoutMS: 5000,
  });
  const col = client.db().collection<FeedAnnouncementDoc>("feed_announcements");
  await col.createIndex({ dedupeKey: 1 }, { unique: true });
  await col.createIndex({ publishedAt: -1 });
  return col;
}

export function dedupeKeyFor(sourceUrl: string, title: string): string {
  return createHash("sha256")
    .update(`${sourceUrl.trim()}\n${title.trim()}`)
    .digest("hex");
}

/** إدخال أو تحديث إعلان واحد؛ يعيد true إن كان جديدًا */
export async function upsertFeedAnnouncement(
  item: FeedAnnouncement,
): Promise<boolean> {
  const col = await feedCol();
  const dedupeKey = dedupeKeyFor(item.sourceUrl, item.title);
  const now = new Date();
  // حذف الحقول الاختيارية الغائبة (مثل imageUrls/imageUrl) حتى لا تمحو
  // إعادة الإرسال دون صور صورًا محفوظة من قبل
  const fields = Object.fromEntries(
    Object.entries(item).filter(([, v]) => v !== undefined),
  );
  const res = await col.updateOne(
    { dedupeKey },
    {
      $set: { ...fields, dedupeKey, updatedAt: now },
      $setOnInsert: { createdAt: now },
    },
    { upsert: true },
  );
  return res.upsertedCount > 0;
}

/** أحدث إعلانات الموجز من قاعدة البيانات (الأحدث أولًا) */
export async function listFeedAnnouncements(
  limit = 60,
): Promise<FeedAnnouncement[]> {
  const col = await feedCol();
  const docs = await col
    .find({})
    .sort({ publishedAt: -1, createdAt: -1 })
    .limit(limit)
    .toArray();
  return docs.map(({ dedupeKey: _d, createdAt: _c, updatedAt: _u, _id, ...item }) => ({
    ...item,
    // توافق خلفي: وثائق قديمة بصورة واحدة فقط
    imageUrls:
      item.imageUrls?.length
        ? item.imageUrls.slice(0, 2)
        : item.imageUrl
          ? [item.imageUrl]
          : undefined,
    id: item.id || String(_id),
  }));
}

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function mapDoc({ dedupeKey: _d, createdAt: _c, updatedAt: _u, _id, ...item }: FeedAnnouncementDoc & { _id: unknown }): FeedAnnouncement {
  return {
    ...item,
    imageUrls: item.imageUrls?.length
      ? item.imageUrls.slice(0, 2)
      : item.imageUrl
        ? [item.imageUrl]
        : undefined,
    id: item.id || String(_id),
  };
}

/**
 * إعلانات الموجز بفرز الفئة والبحث داخل MongoDB قبل حدّ العرض،
 * مع العدد الحقيقي الكلي وعدّادات كل فئة (لا نافذة أحدث 60 فقط).
 */
export async function queryFeedAnnouncements(opts: {
  category?: FeedCategoryKey;
  q?: string;
  limit?: number;
}): Promise<{
  items: FeedAnnouncement[];
  total: number;
  counts: Map<FeedCategoryKey, number>;
}> {
  const col = await feedCol();
  const category = opts.category ?? "";
  const q = (opts.q ?? "").trim();
  const searchFilter: Record<string, unknown> = q
    ? {
        $or: ["title", "body", "kicker", "category", "sourceName"].map((f) => ({
          [f]: { $regex: escapeRegex(q), $options: "i" },
        })),
      }
    : {};
  const filter: Record<string, unknown> = {
    $and: [feedCategoryFilter(category), searchFilter].filter(
      (f) => Object.keys(f).length > 0,
    ),
  };
  const effectiveFilter = (filter.$and as unknown[]).length ? filter : {};

  const [docs, total, countEntries] = await Promise.all([
    col
      .find(effectiveFilter)
      .sort({ publishedAt: -1, createdAt: -1 })
      .limit(opts.limit ?? 30)
      .toArray(),
    col.countDocuments(effectiveFilter),
    Promise.all(
      CATEGORY_ORDER.map(async (key) => {
        const f = {
          $and: [feedCategoryFilter(key), searchFilter].filter(
            (x) => Object.keys(x).length > 0,
          ),
        };
        return [key, await col.countDocuments(f)] as const;
      }),
    ),
  ]);

  const counts = new Map<FeedCategoryKey, number>(countEntries);
  counts.set("", q ? await col.countDocuments(searchFilter) : await col.countDocuments({}));
  return { items: docs.map(mapDoc), total, counts };
}

/** حذف إعلان واحد بمعرّفه؛ يعيد true إن حُذف فعلًا */
export async function deleteFeedAnnouncement(id: string): Promise<boolean> {
  const col = await feedCol();
  const clean = id.trim();
  if (!clean) return false;
  const res = await col.deleteOne({ id: clean });
  if (res.deletedCount > 0) return true;
  // وثائق قديمة بلا id: المعرّف المعروض هو _id نفسه
  if (ObjectId.isValid(clean)) {
    const byOid = await col.deleteOne({ _id: new ObjectId(clean) } as never);
    return byOid.deletedCount > 0;
  }
  return false;
}
