import "server-only";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export const FREE_TOPIC_LIMIT = 20;

function isUniqueConflict(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  );
}

/** الحساب المجاني: 20 موضوعًا جزائريًا مختلفًا فقط، وإعادة فتح المحسوب مسموحة. */
export async function checkFreeTopicAccess(userId: string, topicSlug: string) {
  const existing = await prisma.freeTopicAccess.findUnique({
    where: { userId_topicSlug: { userId, topicSlug } },
    select: { slot: true },
  });
  if (existing) return { allowed: true, viewedTopics: existing.slot };

  for (let slot = 1; slot <= FREE_TOPIC_LIMIT; slot += 1) {
    try {
      await prisma.freeTopicAccess.create({ data: { userId, topicSlug, slot } });
      return { allowed: true, viewedTopics: slot };
    } catch (error) {
      if (!isUniqueConflict(error)) throw error;
      const concurrent = await prisma.freeTopicAccess.findUnique({
        where: { userId_topicSlug: { userId, topicSlug } },
        select: { slot: true },
      });
      if (concurrent) return { allowed: true, viewedTopics: concurrent.slot };
    }
  }
  return { allowed: false, viewedTopics: FREE_TOPIC_LIMIT };
}
