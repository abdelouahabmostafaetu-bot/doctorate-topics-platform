import { prisma } from "@/lib/prisma";
import { STATIC_WORLD_TOPICS } from "@/lib/static-world-topics";
import { STATIC_FRANCE_PDF_TOPICS } from "@/lib/static-france-pdf-topics";
import { STATIC_WORLD_PDF_TOPICS } from "@/lib/static-world-pdf-topics";
import { STATIC_WORLD_UNIVERSITIES } from "@/lib/static-world-universities";
import { STATIC_WORLD_PDF_TOPICS_USA_1 } from "@/lib/static-world-pdf-topics-usa-1";
import { STATIC_WORLD_PDF_TOPICS_USA_2 } from "@/lib/static-world-pdf-topics-usa-2";
import { STATIC_WORLD_PDF_TOPICS_LARGE } from "@/lib/static-world-pdf-topics-large";
import { STATIC_WORLD_PDF_TOPICS_REST } from "@/lib/static-world-pdf-topics-rest";
import { STATIC_WORLD_PDF_TOPICS_EXPANSION_1 } from "@/lib/static-world-pdf-topics-expansion-1";
import { STATIC_WORLD_PDF_TOPICS_EXPANSION_2 } from "@/lib/static-world-pdf-topics-expansion-2";
import { STATIC_WORLD_PDF_TOPICS_EXPANSION_3 } from "@/lib/static-world-pdf-topics-expansion-3";
import { STATIC_WORLD_PDF_TOPICS_EXPANSION_4 } from "@/lib/static-world-pdf-topics-expansion-4";

// زرع جامعات ومواضيع الدول الأجنبية عند أول زيارة.
// كل المواضيع الأجنبية PDF فقط بقارئ مباشر (طلب المستخدم 2026-12-14):
// المواضيع المنسوخة سابقًا تُحوَّل إلى رابط PDF الرسمي دون تمارين.
let seeding: Promise<void> | null = null;

function pdfUrl(source: string): string {
  const match = source.match(/https?:\/\/[^\s)]+\.pdf(?:\?[^\s)]*)?/i);
  return match ? match[0].replace(/^http:/, "https:") : source;
}

async function seed(): Promise<void> {
  // 1) الجامعات: إدخال الناقص فقط دفعة واحدة
  const existingUnis = await prisma.university.findMany({ select: { id: true, name: true, slug: true } });
  const uniByName = new Map(existingUnis.map((u) => [u.name, u.id]));
  const uniBySlug = new Map(existingUnis.map((u) => [u.slug, u.id]));
  const uniSlugs = new Set(existingUnis.map((u) => u.slug));
  const topicUnis = [...STATIC_FRANCE_PDF_TOPICS, ...[...STATIC_WORLD_PDF_TOPICS, ...STATIC_WORLD_PDF_TOPICS_USA_1, ...STATIC_WORLD_PDF_TOPICS_USA_2, ...STATIC_WORLD_PDF_TOPICS_LARGE, ...STATIC_WORLD_PDF_TOPICS_REST, ...STATIC_WORLD_PDF_TOPICS_EXPANSION_1, ...STATIC_WORLD_PDF_TOPICS_EXPANSION_2, ...STATIC_WORLD_PDF_TOPICS_EXPANSION_3, ...STATIC_WORLD_PDF_TOPICS_EXPANSION_4], ...STATIC_WORLD_TOPICS].map((t) => t.university);
  // إزالة التكرار بالاسم والـslug معًا: البيانات فيها صيغ أسماء مختلفة
  // لنفس الجامعة بنفس الـslug (Wrocław/Wroclaw، Hawaiʻi/Hawaii...).
  // بقاؤها يجعل createMany يفشل كاملًا بخرق قيد slug الفريد، فلا تُنشأ
  // أي جامعة في الدفعة — هكذا بقيت جامعات الدنمارك وفنلندا وCIMAT وغيرها
  // غير مزروعة ومواضيعها 404 رغم سلامة البيانات.
  const wanted = new Map<string, { name: string; nameAr: string; slug: string }>();
  const wantedSlugs = new Set<string>();
  for (const u of [...STATIC_WORLD_UNIVERSITIES, ...topicUnis]) {
    if (wanted.has(u.name) || wantedSlugs.has(u.slug)) continue;
    wanted.set(u.name, u);
    wantedSlugs.add(u.slug);
  }
  const missing = [...wanted.values()].filter((u) => !uniByName.has(u.name) && !uniSlugs.has(u.slug));
  for (let i = 0; i < missing.length; i += 500) {
    const chunk = missing.slice(i, i + 500);
    try { await prisma.university.createMany({ data: chunk }); }
    catch (e) {
      // سجل واحد متصادم لا يجوز أن يمنع زرع بقية الدفعة: أعد المحاولة فرديًا.
      console.error("world universities seed chunk failed, retrying individually", e);
      for (const u of chunk) {
        await prisma.university.create({ data: u })
          .catch((err) => console.error("world university create failed", u.slug, err));
      }
    }
  }
  if (missing.length) {
    const refreshed = await prisma.university.findMany({ select: { id: true, name: true, slug: true } });
    for (const u of refreshed) { uniByName.set(u.name, u.id); uniBySlug.set(u.slug, u.id); }
  }

  const specialty = await prisma.specialty.upsert({
    where: { name: "Mathematics" }, update: {},
    create: { name: "Mathematics", nameAr: "الرياضيات", slug: "mathematics" },
  });

  // 2) المواضيع: PDF فقط. الجديد يُنشأ، والمنسوخ سابقًا يُحوَّل.
  const all = [
    ...STATIC_FRANCE_PDF_TOPICS,
    ...[...STATIC_WORLD_PDF_TOPICS, ...STATIC_WORLD_PDF_TOPICS_USA_1, ...STATIC_WORLD_PDF_TOPICS_USA_2, ...STATIC_WORLD_PDF_TOPICS_LARGE, ...STATIC_WORLD_PDF_TOPICS_REST, ...STATIC_WORLD_PDF_TOPICS_EXPANSION_1, ...STATIC_WORLD_PDF_TOPICS_EXPANSION_2, ...STATIC_WORLD_PDF_TOPICS_EXPANSION_3, ...STATIC_WORLD_PDF_TOPICS_EXPANSION_4],
    ...STATIC_WORLD_TOPICS.filter((t) =>
      !STATIC_FRANCE_PDF_TOPICS.some((f) => f.slug === t.slug) &&
      ![...STATIC_WORLD_PDF_TOPICS, ...STATIC_WORLD_PDF_TOPICS_USA_1, ...STATIC_WORLD_PDF_TOPICS_USA_2, ...STATIC_WORLD_PDF_TOPICS_LARGE, ...STATIC_WORLD_PDF_TOPICS_REST, ...STATIC_WORLD_PDF_TOPICS_EXPANSION_1, ...STATIC_WORLD_PDF_TOPICS_EXPANSION_2, ...STATIC_WORLD_PDF_TOPICS_EXPANSION_3, ...STATIC_WORLD_PDF_TOPICS_EXPANSION_4].some((f) => f.slug === t.slug)),
  ];
  const existingTopics = await prisma.topic.findMany({
    where: { slug: { in: all.map((t) => t.slug) } },
    select: { slug: true, source: true },
  });
  const existingBySlug = new Map(existingTopics.map((t) => [t.slug, t.source]));
  const toCreate: Array<Record<string, unknown>> = [];
  const toUpdate: Array<{ slug: string; data: Record<string, unknown> }> = [];
  for (const topic of all) {
    // الاسم قد يختلف قليلًا عن المسجل (Wrocław/Wroclaw، Hawaiʻi/Hawaii):
    // عندها نطابق بالـslug حتى لا تُتخطى مواضيع الجامعة نهائيًا.
    const universityId = uniByName.get(topic.university.name) ?? uniBySlug.get(topic.university.slug);
    if (!universityId) continue;
    // سجلات بلا سنة صحيحة لا يقبلها مخطط قاعدة البيانات؛ تخطّيها حتى لا
    // تُفشل دفعة createMany كاملة وتمنع زرع بقية المواضيع الجديدة.
    if (!Number.isInteger(topic.year)) {
      console.error("world pdf topic skipped, invalid year", topic.slug, topic.year);
      continue;
    }
    const source = pdfUrl(topic.source);
    const data = {
      title: topic.title, examType: topic.examType, year: topic.year,
      universityId, specialtyId: specialty.id, source,
      examNumber: topic.examNumber, coefficient: topic.coefficient,
      durationMinutes: topic.durationMinutes, problems: [], status: "published" as const,
    };
    if (!existingBySlug.has(topic.slug)) toCreate.push({ slug: topic.slug, legacyId: topic.legacyId, files: [], ...data });
    else if (existingBySlug.get(topic.slug) !== source) toUpdate.push({ slug: topic.slug, data });
  }
  // دفعات متوازية: الزرع المتسلسل لألف موضوع يتجاوز مهلة الطلب فينقطع
  // قبل بلوغ آخر القائمة (CIMAT وغيرها) وتظهر الصفحات 404.
  const chunks: Array<Array<Record<string, unknown>>> = [];
  for (let i = 0; i < toCreate.length; i += 100) chunks.push(toCreate.slice(i, i + 100));
  for (let i = 0; i < chunks.length; i += 5) {
    await Promise.all(chunks.slice(i, i + 5).map(async (chunk) => {
      try { await prisma.topic.createMany({ data: chunk as never }); }
      catch (e) {
        // سجل واحد فاسد لا يجوز أن يمنع زرع بقية الدفعة: أعد المحاولة فرديًا.
        console.error("world pdf topics createMany failed, retrying individually", e);
        for (const record of chunk) {
          await prisma.topic.create({ data: record as never })
            .catch((err) => console.error("world pdf topic create failed", record.slug, err));
        }
      }
    }));
  }
  for (let i = 0; i < toUpdate.length; i += 20) {
    await Promise.all(toUpdate.slice(i, i + 20).map(({ slug, data }) =>
      prisma.topic.update({ where: { slug }, data: data as never }).catch((e) => console.error("world pdf topic update failed", slug, e))));
  }
}

export function ensureStaticWorldTopics(): Promise<void> {
  if (!seeding) {
    seeding = seed().catch((error) => {
      console.error("ensureStaticWorldTopics failed", error);
      seeding = null;
    });
  }
  return seeding;
}

export function isStaticWorldTopicSlug(slug: string): boolean {
  return STATIC_WORLD_TOPICS.some((t) => t.slug === slug) ||
    STATIC_FRANCE_PDF_TOPICS.some((t) => t.slug === slug) ||
    [...STATIC_WORLD_PDF_TOPICS, ...STATIC_WORLD_PDF_TOPICS_USA_1, ...STATIC_WORLD_PDF_TOPICS_USA_2, ...STATIC_WORLD_PDF_TOPICS_LARGE, ...STATIC_WORLD_PDF_TOPICS_REST, ...STATIC_WORLD_PDF_TOPICS_EXPANSION_1, ...STATIC_WORLD_PDF_TOPICS_EXPANSION_2, ...STATIC_WORLD_PDF_TOPICS_EXPANSION_3, ...STATIC_WORLD_PDF_TOPICS_EXPANSION_4].some((t) => t.slug === slug);
}
