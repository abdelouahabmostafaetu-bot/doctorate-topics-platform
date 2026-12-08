import "server-only";
import { createHash } from "node:crypto";
import { MongoClient, type Db } from "mongodb";
import { changesForHeartbeat, algeriaDay } from "./calculations";

type VisitorDay = { _id: string; lastSeen: Date; expiresAt: Date; sessions: string[] };
type Daily = { _id: string; unique: number; visits: number; activeMs: number; startedAt: Date };
const shared = globalThis as unknown as { analyticsMongo?: MongoClient; analyticsIndex?: Promise<string> };

async function database(): Promise<{client: MongoClient; db: Db}> {
  const uri = process.env.DATABASE_URL;
  if (!uri) throw new Error("Analytics database unavailable");
  const client = shared.analyticsMongo ??= new MongoClient(uri, { maxPoolSize: 5, serverSelectionTimeoutMS: 5000 });
  const db = client.db();
  // Required: do not collect identifiable daily records if automatic expiry is unavailable.
  if (!shared.analyticsIndex) {
    shared.analyticsIndex = db.collection<VisitorDay>("site_analytics_visitors")
      .createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 })
      .catch((error) => { shared.analyticsIndex = undefined; throw error; });
  }
  await shared.analyticsIndex;
  return { client, db };
}

export async function recordAnalytics(token: string, visit: string, continuous: boolean): Promise<void> {
  const { client, db } = await database();
  const now = new Date();
  const day = algeriaDay(now);
  // The random browser token itself is never stored in MongoDB; daily IDs cannot be linked directly.
  const id = createHash("sha256").update(`${day}:${token}`).digest("hex");
  const sessionId = createHash("sha256").update(`${day}:${visit}`).digest("hex");
  const visitors = db.collection<VisitorDay>("site_analytics_visitors");
  const days = db.collection<Daily>("site_analytics_daily");
  const session = client.startSession();
  try {
    // Competing first visits can race on a unique _id; retry a duplicate key as well.
    for (let attempt = 0; ; attempt++) {
      try {
        await session.withTransaction(async () => {
          const old = await visitors.findOne({ _id: id }, { session });
          const changes = changesForHeartbeat(old, sessionId, now, continuous);
          await visitors.updateOne({ _id: id }, {
            $max: { lastSeen: now },
            $set: { expiresAt: new Date(now.getTime() + 48 * 60 * 60_000) },
            ...(changes.visits ? { $addToSet: { sessions: sessionId } } : {}),
          }, { upsert: true, session });
          await days.updateOne({ _id: day }, {
            $setOnInsert: { startedAt: now },
            $inc: changes,
          }, { upsert: true, session });
        });
        break;
      } catch (error) {
        if ((error as { code?: number }).code !== 11000 || attempt >= 2) throw error;
      }
    }
  } finally { await session.endSession(); }
}

export async function getAnalytics() {
  const { db } = await database();
  const rows = await db.collection<Daily>("site_analytics_daily").find({}, {
    projection: { unique: 1, visits: 1, activeMs: 1, startedAt: 1 },
  }).sort({ _id: 1 }).toArray();
  const today = rows.find((row) => row._id === algeriaDay(new Date()));
  return {
    todayUnique: today?.unique ?? 0,
    todayVisits: today?.visits ?? 0,
    visits: rows.reduce((n, row) => n + row.visits, 0),
    activeMs: rows.reduce((n, row) => n + row.activeMs, 0),
    startedAt: rows[0]?.startedAt ?? null,
  };
}
