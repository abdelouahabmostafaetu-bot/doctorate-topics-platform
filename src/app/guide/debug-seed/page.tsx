import { prisma } from "@/lib/prisma";
import { STATIC_WORLD_TOPICS } from "@/lib/static-world-topics";
import { ensureStaticWorldTopics } from "@/lib/ensure-static-world-topics";

export const dynamic = "force-dynamic";

export default async function DebugSeedPage() {
  let message = "";
  try {
    await ensureStaticWorldTopics();
    const count = await prisma.topic.count({
      where: { slug: { in: STATIC_WORLD_TOPICS.map((t) => t.slug) } },
    });
    message = `seeded count=${count} total=${STATIC_WORLD_TOPICS.length}`;
  } catch (error) {
    message = `error: ${String(error)}`;
  }
  return <main><pre>{message}</pre></main>;
}
