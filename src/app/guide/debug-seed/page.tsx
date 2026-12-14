import { prisma } from "@/lib/prisma";
import { STATIC_WORLD_TOPICS } from "@/lib/static-world-topics";

export const dynamic = "force-dynamic";

export default async function DebugSeedPage() {
  const topic = STATIC_WORLD_TOPICS[0];
  let message = "";
  try {
    const university = await prisma.university.upsert({
      where: { name: topic.university.name },
      update: {},
      create: { name: topic.university.name, nameAr: topic.university.nameAr, slug: topic.university.slug },
    });
    const specialty = await prisma.specialty.upsert({
      where: { name: topic.specialty.name },
      update: {},
      create: { name: topic.specialty.name, nameAr: topic.specialty.nameAr, slug: topic.specialty.slug },
    });
    const created = await prisma.topic.create({
      data: {
        slug: topic.slug, title: topic.title, examType: topic.examType, year: topic.year,
        universityId: university.id, specialtyId: specialty.id, source: topic.source,
        examNumber: topic.examNumber, coefficient: topic.coefficient,
        durationMinutes: topic.durationMinutes, problems: topic.problems, files: [], status: "published",
      },
    });
    message = `created ${created.slug}`;
  } catch (error) {
    message = `error: ${error instanceof Error ? error.message : String(error)}`;
  }
  return <main><pre>{message}</pre></main>;
}
