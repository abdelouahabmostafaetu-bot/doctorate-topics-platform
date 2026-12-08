import dns from "node:dns";
import { MongoClient, type Collection } from "mongodb";
import type { InternationalThesis } from "./normalize";
let connection: Promise<MongoClient> | undefined;
export function internationalClient(): Promise<MongoClient> {
  if (!connection) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL is missing");
    if (url.startsWith("mongodb+srv://")) {
      try { dns.setServers((process.env.DNS_SERVERS || "1.1.1.1,8.8.8.8").split(",").map(s => s.trim()).filter(Boolean)); } catch { /* system DNS */ }
    }
    connection = new MongoClient(url, { maxPoolSize: 5, serverSelectionTimeoutMS: 10000 }).connect().catch(e => { connection = undefined; throw e; });
  }
  return connection;
}
export async function internationalCol(): Promise<Collection<InternationalThesis>> {
  return (await internationalClient()).db().collection<InternationalThesis>("international_bachelor_theses");
}
