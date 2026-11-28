import "server-only";
import { createHash, randomUUID } from "node:crypto";
import { MongoClient } from "mongodb";

// Explicit opt-in. These values are server-only and must never use NEXT_PUBLIC_.
type Config = { endpoint: string; project: string; bucket: string; fn: string; key: string; secret: string };
function config(): Config | null {
  if (process.env.TOPIC_PDF_CACHE_ENABLED !== "true") return null;
  const endpoint = process.env.TOPIC_PDF_APPWRITE_ENDPOINT;
  const project = process.env.TOPIC_PDF_APPWRITE_PROJECT;
  const bucket = process.env.TOPIC_PDF_APPWRITE_BUCKET;
  const fn = process.env.TOPIC_PDF_APPWRITE_FUNCTION;
  const key = process.env.TOPIC_PDF_APPWRITE_KEY;
  const secret = process.env.TOPIC_PDF_TRANSFER_SECRET;
  if (!endpoint || !project || !bucket || !fn || !key || !secret || secret.length < 32) return null;
  // Do not send credentials to an arbitrary endpoint, including through redirects.
  if (endpoint !== "https://fra.cloud.appwrite.io/v1") return null;
  if (![project, bucket, fn].every(x => /^[a-zA-Z0-9._-]{1,36}$/.test(x))) return null;
  return { endpoint, project, bucket, fn, key, secret };
}
export function topicPdfFileId(url: string): string {
  return `pdf-${createHash("sha256").update(url).digest("hex").slice(0, 32)}`;
}
const shared = globalThis as unknown as { topicPdfMongo?: MongoClient };
type Lock = { _id: string; owner: string; until: Date };
async function lockCollection() {
  const uri = process.env.DATABASE_URL;
  if (!uri) throw new Error("database unavailable");
  shared.topicPdfMongo ||= new MongoClient(uri, {serverSelectionTimeoutMS: 5000, connectTimeoutMS: 5000});
  return shared.topicPdfMongo.db().collection<Lock>("topic_pdf_transfer_locks");
}
// No lease may expire while an Appwrite execution can still run (maximum 900s).
const LEASE_MS = 16 * 60_000;
async function claim(fileId: string, owner: string): Promise<boolean> {
  const col = await lockCollection();
  const now = new Date();
  try {
    const lock = await col.findOneAndUpdate(
      { _id: fileId, until: { $lte: now } },
      { $set: { owner, until: new Date(now.getTime() + LEASE_MS) } },
      { upsert: true, returnDocument: "after" },
    );
    return lock?.owner === owner;
  } catch (error) {
    if ((error as {code?: number}).code === 11000) return false;
    throw error;
  }
}
async function release(fileId: string, owner: string) {
  await (await lockCollection()).deleteOne({ _id: fileId, owner });
}
function headers(c: Config): Record<string,string> {
  return { "X-Appwrite-Project": c.project, "X-Appwrite-Key": c.key };
}
type Dependencies = { fetch?: typeof fetch; claim?: typeof claim; release?: typeof release };
async function stored(c: Config, id: string, range: string | null, request: typeof fetch): Promise<Response> {
  return request(`${c.endpoint}/storage/buckets/${c.bucket}/files/${id}/view`, {
    headers: { ...headers(c), ...(range ? { Range: range } : {}) },
    redirect: "error", cache: "no-store", signal: AbortSignal.timeout(20_000),
  });
}
function isPdfResponse(response: Response): boolean {
  const type = response.headers.get("content-type") || "";
  return [200, 206].includes(response.status) && Boolean(response.body) &&
    /^(application\/pdf|application\/octet-stream)(\s*;|$)/i.test(type) &&
    (response.status !== 206 || Boolean(response.headers.get("content-range")));
}
/** Caller must authenticate/authorize the request and select a trusted DB source first. */
export async function cachedTopicPdf(officialUrl: string, range: string | null, deps: Dependencies = {}): Promise<Response | null> {
  const c = config();
  if (!c) return null;
  const id = topicPdfFileId(officialUrl);
  const request = deps.fetch || fetch;
  try {
    let response = await stored(c, id, range, request);
    if (isPdfResponse(response)) return response;
    if (response.status !== 404) { await response.body?.cancel(); return null; }
    await response.body?.cancel();
    const owner = randomUUID();
    if (!(await (deps.claim || claim)(id, owner))) return null;
    // Keep the lease on errors/timeouts: the remote worker may still be running.
    let complete = false;
    try {
      const execution = await request(`${c.endpoint}/functions/${c.fn}/executions`, {
        method: "POST", headers: { ...headers(c), "Content-Type": "application/json" },
        body: JSON.stringify({
          body: JSON.stringify({ url: officialUrl, fileId: id, name: `${id}.pdf` }),
          async: false, method: "POST", headers: { "x-transfer-secret": c.secret },
        }),
        redirect: "error", cache: "no-store", signal: AbortSignal.timeout(120_000),
      });
      if (!execution.ok) { await execution.body?.cancel(); return null; }
      const result = await execution.json() as { status?: string; responseStatusCode?: number; responseBody?: string };
      if (result.status !== "completed" || result.responseStatusCode !== 200) return null;
      const body = JSON.parse(result.responseBody || "{}") as {ok?: boolean; fileId?: string};
      if (!body.ok || body.fileId !== id) return null;
      complete = true;
      response = await stored(c, id, range, request);
      if (isPdfResponse(response)) return response;
      await response.body?.cancel();
      return null;
    } finally {
      if (complete) await (deps.release || release)(id, owner).catch(() => {});
    }
  } catch {
    // Never expose provider errors or credentials; retain the original reader path.
    return null;
  }
}
