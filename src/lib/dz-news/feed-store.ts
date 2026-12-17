// تخزين إعلانات الموجز في MongoDB (مجموعة feed_announcements)
// بنفس أسلوب harvest.ts: عميل mongodb مباشر، دون تغيير مخطط Prisma.
// الإعلانات تُضاف عبر POST /api/feed-announcements المحمي بـ FEED_INGEST_KEY،
// فلا حاجة لدفع كود جديد كل يوم.

import { createHash } from "crypto";
import { MongoClient, ObjectId } from "mongodb";
import type { FeedAnnouncement } from "./feed-announcements";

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
