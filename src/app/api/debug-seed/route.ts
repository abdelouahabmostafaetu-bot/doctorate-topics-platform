import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { STATIC_WORLD_TOPICS } from "@/lib/static-world-topics";

export const dynamic = "force-dynamic";

export async function GET() {
  const topic = STATIC_WORLD_TOPICS[0];
  try {
    const existing = await prisma.topic.findUnique({ where: { slug: topic.slug }, select: { id: true } });
    const university = await prisma.university.upsert({
      where: { name: topic.university.name },
      update: {},
      create: { name: topic.university.name, nameAr: topic.university.nameAr, slug: topic.university.slug },
    });
    return NextResponse.json({ ok: true, existing: Boolean(existing), university: university.slug, total: STATIC_WORLD_TOPICS.length });
  } catch (error) {
    return NextResponse.json({ ok: false, error: String(error) }, { status: 500 });
  }
}
