import { prisma } from "@/lib/prisma";
import { STATIC_WORLD_TOPICS } from "@/lib/static-world-topics";
import { STATIC_FRANCE_PDF_TOPICS } from "@/lib/static-france-pdf-topics";

// زرع مواضيع الدول الأجنبية الجديدة في قاعدة البيانات عند أول زيارة،
// بنفس نمط القصص الثابتة (static-success-stories): البيانات في الكود،
// والإدخال آمن لإعادة التشغيل — الموجود مسبقًا لا يُلمس أبدًا.
let seeding: Promise<void> | null = null;

async function seed(): Promise<void> {
  // فرنسا PDF فقط: إنشاء الجديد وتحويل الموجود (2023/2024) من نسخ LaTeX
  // إلى رابط PDF رسمي مباشر دون تمارين منسوخة.
  for (const topic of STATIC_FRANCE_PDF_TOPICS) {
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
    const data = {
      title: topic.title, examType: topic.examType, year: topic.year,
      universityId: university.id, specialtyId: specialty.id,
      source: topic.source, examNumber: topic.examNumber,
      coefficient: topic.coefficient, durationMinutes: topic.durationMinutes,
      problems: [], status: "published" as const,
    };
    await prisma.topic.upsert({
      where: { slug: topic.slug },
      update: data,
      create: { slug: topic.slug, legacyId: topic.legacyId, files: [], ...data },
    });
   } catch (error) {
     console.error("france pdf topic seed failed", topic.slug, error);
   }
  }
  for (const topic of STATIC_WORLD_TOPICS) {
    if (STATIC_FRANCE_PDF_TOPICS.some((fr) => fr.slug === topic.slug)) continue;
   try {
    const existing = await prisma.topic.findUnique({
      where: { slug: topic.slug },
      select: { id: true },
    });
    if (existing) continue;

    const university = await prisma.university.upsert({
      where: { name: topic.university.name },
      update: {},
      create: {
        name: topic.university.name,
        nameAr: topic.university.nameAr,
        slug: topic.university.slug,
      },
    });
    const specialty = await prisma.specialty.upsert({
      where: { name: topic.specialty.name },
      update: {},
      create: {
        name: topic.specialty.name,
        nameAr: topic.specialty.nameAr,
        slug: topic.specialty.slug,
      },
    });

    await prisma.topic.create({
      data: {
        slug: topic.slug,
        legacyId: topic.legacyId,
        title: topic.title,
        examType: topic.examType,
        year: topic.year,
        universityId: university.id,
        specialtyId: specialty.id,
        source: topic.source,
        examNumber: topic.examNumber,
        coefficient: topic.coefficient,
        durationMinutes: topic.durationMinutes,
        problems: topic.problems,
        files: [],
        status: "published",
      },
    });
   } catch (error) {
     console.error("static world topic seed failed", topic.slug, error);
   }
  }
}

export function ensureStaticWorldTopics(): Promise<void> {
  if (!seeding) {
    seeding = seed().catch((error) => {
      // لا نُسقط الصفحة إن فشل الزرع؛ نعيد المحاولة في الطلب التالي
      console.error("ensureStaticWorldTopics failed", error);
      seeding = null;
    });
  }
  return seeding;
}

export function isStaticWorldTopicSlug(slug: string): boolean {
  return STATIC_WORLD_TOPICS.some((topic) => topic.slug === slug) || STATIC_FRANCE_PDF_TOPICS.some((topic) => topic.slug === slug);
}
